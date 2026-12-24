import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, findNodeHandle, Keyboard, Pressable, ScrollView, StyleSheet, useWindowDimensions, View,
} from 'react-native';
import Animated, { cancelAnimation, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaCatalogArt } from '../components/KomaNativeEditorialArt';
import { KomaIcon } from '../components/KomaIcon';
import { useStudio, type DishMorphOrigin, type Panel } from './context';
import { Detail } from './store';
import { Copy, design } from './ui';
import { dishMorphGeometry, type DishMorphGeometry, type MorphRect } from './dish-morph-geometry';

type DishScreen = Extract<Panel, { type: 'dish' }> & { origin: DishMorphOrigin };
type Phase = 'measuring' | 'opening' | 'ready' | 'closing-measure' | 'closing';
const OPEN_MS = 275;
const CLOSE_MS = 205;

function measure(view: View | null): Promise<MorphRect | null> {
  return new Promise(resolve => {
    if (!view) { resolve(null); return; }
    let settled = false;
    const finish = (rect: MorphRect | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(rect);
    };
    const timer = setTimeout(() => finish(null), 65);
    try { view.measureInWindow((x, y, width, height) => finish({ x, y, width, height })); }
    catch { finish(null); }
  });
}

function focusNative(view: View | null) {
  try {
    view?.focus?.();
    const handle = findNodeHandle(view);
    if (handle != null) void AccessibilityInfo.isScreenReaderEnabled().then(enabled => {
      try { if (enabled && findNodeHandle(view) === handle) AccessibilityInfo.setAccessibilityFocus(handle); }
      catch { /* A previously filtered or unmounted row no longer owns focus. */ }
    });
  } catch { /* View may have been removed by a concurrent navigation. */ }
}

/** Only the transition belongs here. Detail owns the actual dish and cart rules. */
export function DishMorphDialog({ screen, active, onDismiss, registerBack }: {
  screen: DishScreen; active: boolean; onDismiss: () => void;
  registerBack: (handler: () => void) => () => void;
}) {
  const { p, theme } = useStudio();
  const reduceMotion = useReducedMotion();
  const { height } = useWindowDimensions();
  const [laidOutHeight, setLaidOutHeight] = useState(0);
  const [targetReady, setTargetReady] = useState(false);
  const lastLayoutHeight = useRef(0);
  const availableHeight = Math.max(140, (laidOutHeight || height - 100) - 24);
  const item = screen.store.menu.find(candidate => candidate.id === screen.itemId);
  const root = useRef<View>(null), surface = useRef<View>(null), hero = useRef<View>(null);
  const closeButton = useRef<View>(null);
  const [phase, setPhase] = useState<Phase>(reduceMotion ? 'ready' : 'measuring');
  const [geometry, setGeometry] = useState<DishMorphGeometry | null>(null);
  const [closeFocused, setCloseFocused] = useState(false);
  const progress = useSharedValue(reduceMotion ? 1 : 0);
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;
  const epoch = useRef(0);
  const closing = useRef(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  const requestCloseRef = useRef<() => void>(() => {});
  const reduceRef = useRef(reduceMotion);
  reduceRef.current = reduceMotion;

  const panelMotion = useAnimatedStyle(() => {
    const inverse = geometry?.surface;
    const remaining = 1 - progress.value;
    return {
      opacity: inverse ? .22 + .78 * progress.value : progress.value,
      borderRadius: 8 + 6 * progress.value,
      transform: inverse ? [
        { translateX: inverse.translateX * remaining },
        { translateY: inverse.translateY * remaining },
        { scaleX: 1 + (inverse.scaleX - 1) * remaining },
        { scaleY: 1 + (inverse.scaleY - 1) * remaining },
      ] : [],
    };
  });
  const backdropMotion = useAnimatedStyle(() => ({ opacity: .24 * progress.value }));
  const bodyMotion = useAnimatedStyle(() => ({
    opacity: geometry ? Math.max(0, Math.min(1, (progress.value - .52) / .43)) : progress.value,
  }));
  const photoMotion = useAnimatedStyle(() => {
    const photo = geometry?.photo;
    if (!photo) return { opacity: 0 };
    const remaining = 1 - progress.value;
    return {
      borderRadius: 8 + 6 * progress.value,
      transform: [
        { translateX: photo.inverse.translateX * remaining },
        { translateY: photo.inverse.translateY * remaining },
        { scaleX: 1 + (photo.inverse.scaleX - 1) * remaining },
        { scaleY: 1 + (photo.inverse.scaleY - 1) * remaining },
      ],
    };
  });

  // The mask changes aspect ratio, not the food photograph. Counter-scale
  // its inner content to keep circular dishes circular throughout the flight.
  const photoContentMotion = useAnimatedStyle(() => {
    const photo = geometry?.photo;
    if (!photo) return { transform: [] };
    const remaining = 1 - progress.value;
    const scaleX = 1 + (photo.inverse.scaleX - 1) * remaining;
    const scaleY = 1 + (photo.inverse.scaleY - 1) * remaining;
    const uniform = Math.max(scaleX, scaleY);
    return { transform: [{ scaleX: uniform / scaleX }, { scaleY: uniform / scaleY }] };
  });

  async function readGeometry() {
    const canFlyPhoto = !!item?.imageUrl;
    const [viewport, origin, destination, fromPhoto, toPhoto] = await Promise.all([
      measure(root.current), measure(screen.origin.source), measure(surface.current),
      measure(canFlyPhoto ? screen.origin.thumbnail : null), measure(canFlyPhoto ? hero.current : null),
    ]);
    return dishMorphGeometry(viewport, origin, destination, fromPhoto, toPhoto);
  }

  function completeOpen(token: number) {
    if (epoch.current !== token || closing.current) return;
    clearTimeout(timeout.current);
    progress.value = 1;
    setPhase('ready');
  }

  function completeClose(token: number) {
    if (epoch.current !== token || !closing.current) return;
    ++epoch.current;
    clearTimeout(timeout.current);
    progress.value = 0;
    dismissRef.current();
    const source = screen.origin.source;
    requestAnimationFrame(() => focusNative(source));
  }

  // Measure the untransformed layout after mount. A lost view or a test host
  // without real native coordinates falls back to a normal fade.
  useEffect(() => {
    if (phase !== 'measuring') return;
    if (reduceMotion) {
      ++epoch.current;
      progress.value = 1;
      setPhase('ready');
      return;
    }
    const token = ++epoch.current;
    const frame = requestAnimationFrame(() => {
      void readGeometry().then(measured => {
        if (token !== epoch.current || closing.current) return;
        setGeometry(measured);
        setPhase('opening');
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      if (phaseRef.current === 'measuring' && epoch.current === token) ++epoch.current;
    };
  }, [laidOutHeight, targetReady, phase, reduceMotion, progress]); // a new native layout supersedes a pending measurement

  useEffect(() => {
    if (phase !== 'opening' && phase !== 'closing') return;
    clearTimeout(timeout.current);
    const token = epoch.current;
    const opening = phase === 'opening';
    if (reduceMotion) {
      progress.value = opening ? 1 : 0;
      if (opening) completeOpen(token); else completeClose(token);
      return;
    }
    const duration = opening ? OPEN_MS : CLOSE_MS;
    progress.value = withTiming(opening ? 1 : 0, { duration }, finished => {
      if (finished) {
        if (opening) runOnJS(completeOpen)(token);
        else runOnJS(completeClose)(token);
      }
    });
    // Bounded safeguard for interrupted native callbacks / Jest without a UI runtime.
    timeout.current = setTimeout(() => opening ? completeOpen(token) : completeClose(token), duration + 90);
    return () => clearTimeout(timeout.current);
  }, [phase, reduceMotion, progress]);

  useEffect(() => {
    if (phase === 'ready' && active) focusNative(closeButton.current);
  }, [phase, active]);

  useEffect(() => () => {
    ++epoch.current;
    clearTimeout(timeout.current);
    cancelAnimation(progress);
  }, [progress]);

  function requestClose() {
    if (closing.current || !active) return;
    closing.current = true;
    Keyboard.dismiss();
    const token = ++epoch.current;
    clearTimeout(timeout.current);
    cancelAnimation(progress);
    if (reduceRef.current || phaseRef.current === 'measuring') {
      completeClose(token);
      return;
    }
    if (phaseRef.current === 'opening') {
      setPhase('closing');
      return;
    }
    // The underlying menu stays mounted, but rotation/keyboard/scroll can
    // change coordinates; remeasure before the reverse or fall back to fade.
    setPhase('closing-measure');
    void readGeometry().then(measured => {
      if (epoch.current !== token) return;
      setGeometry(measured);
      setPhase('closing');
    });
  }
  requestCloseRef.current = requestClose;
  useEffect(() => {
    if (!active) return;
    return registerBack(() => requestCloseRef.current());
  }, [active, registerBack]);

  function onOverlayLayout(nextHeight: number) {
    const prior = lastLayoutHeight.current;
    lastLayoutHeight.current = nextHeight;
    setLaidOutHeight(nextHeight);
    // A keyboard/rotation that moves the final layout mid-flight must not
    // leave a stale shared rect on screen. Snap to the actual detail.
    if (prior > 0 && Math.abs(prior - nextHeight) > 2 && phaseRef.current === 'opening') {
      ++epoch.current;
      clearTimeout(timeout.current);
      cancelAnimation(progress);
      progress.value = 1;
      setGeometry(null);
      setPhase('ready');
    }
  }

  const flyingPhoto = !!geometry?.photo && (phase === 'opening' || phase === 'closing');
  const ready = phase === 'ready' && active && !closing.current;
  return <View ref={root} collapsable={false} testID="dish-morph-overlay" pointerEvents={active ? 'auto' : 'none'}
    accessibilityElementsHidden={!active} importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
    onAccessibilityEscape={requestClose} style={styles.overlay}
    onLayout={event => onOverlayLayout(event.nativeEvent.layout.height)}>
    <Animated.View style={[StyleSheet.absoluteFill, backdropMotion]}>
      <Pressable testID="dish-morph-backdrop" accessible={false} importantForAccessibility="no"
        onPress={requestClose} style={[StyleSheet.absoluteFill, { backgroundColor: KOMI_TOKENS.dark.canvas }]}/>
    </Animated.View>
    <View ref={surface} collapsable={false} onLayout={() => setTargetReady(true)}
      style={[styles.target, { maxHeight: availableHeight }]}>
      <Animated.View testID="dish-morph-dialog" accessibilityViewIsModal
        style={[styles.surface, { backgroundColor: p.panel, borderColor: p.border, maxHeight: availableHeight }, panelMotion]}>
        <Animated.View accessibilityElementsHidden={!ready} importantForAccessibility={ready ? 'auto' : 'no-hide-descendants'}
          style={[styles.heading, { borderColor: p.border }, bodyMotion]}>
          <Copy kind="kicker" style={styles.headingCopy}>Detalhes do prato</Copy>
          <Pressable ref={closeButton} accessibilityRole="button" accessibilityLabel="Fechar detalhes do prato"
            onPress={requestClose} onFocus={() => setCloseFocused(true)} onBlur={() => setCloseFocused(false)}
            disabled={closing.current} style={({ pressed }) => [design.touch, styles.close, {
              backgroundColor: pressed ? p.accentSoft : p.panel, outlineWidth: closeFocused ? 2 : 0, outlineColor: p.accentText,
            }]}>
            <KomaIcon name="close" size={21} color={p.textPrimary}/>
          </Pressable>
        </Animated.View>
        <Animated.View pointerEvents={ready ? 'auto' : 'none'} accessibilityElementsHidden={!ready}
          importantForAccessibility={ready ? 'auto' : 'no-hide-descendants'} style={[styles.body, bodyMotion]}>
          <ScrollView testID="dish-morph-scroll" keyboardShouldPersistTaps="handled"
            style={[styles.scroll, { maxHeight: Math.max(80, availableHeight - 49) }]} contentContainerStyle={styles.content}>
            <Detail store={screen.store} itemId={screen.itemId} heroRef={hero} heroHidden={flyingPhoto}/>
          </ScrollView>
        </Animated.View>
      </Animated.View>
    </View>
    {flyingPhoto && item && geometry?.photo && <Animated.View testID="dish-morph-photo"
      accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none"
      style={[styles.photo, { left: geometry.photo.frame.x, top: geometry.photo.frame.y, width: geometry.photo.frame.width,
        height: geometry.photo.frame.height, backgroundColor: p.raised }, photoMotion]}>
      <Animated.View style={[StyleSheet.absoluteFill, photoContentMotion]}>
        <KomaCatalogArt theme={theme} category={item.category} imageUrl={item.imageUrl}/>
      </Animated.View>
    </Animated.View>}
  </View>;
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', padding: 12 },
  target: { width: '100%', maxWidth: 520, flexShrink: 1 },
  surface: { flexShrink: 1, borderWidth: 1, overflow: 'hidden' },
  heading: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingLeft: 14, paddingRight: 5,
    borderBottomWidth: StyleSheet.hairlineWidth },
  headingCopy: { flex: 1, fontSize: 11, letterSpacing: .5 },
  close: { borderRadius: 10 },
  body: { flexShrink: 1, minHeight: 0 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { padding: 14, paddingBottom: 20, gap: 12 },
  photo: { position: 'absolute', overflow: 'hidden', zIndex: 2 },
});
