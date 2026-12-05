import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, AppState, BackHandler, Image, StyleSheet, View, useColorScheme, useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  cancelAnimation, Easing, runOnJS, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useReducedMotion,
  useSharedValue, withTiming, type DerivedValue,
} from 'react-native-reanimated';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import {
  ENTRY_V2_ART, ENTRY_V2_BG, ENTRY_V2_DURATION_MS, ENTRY_V2_LAYERS, entryV2At, type EntryV2Layer,
} from '@koma-b2c/domain/entry-v2';
import { measureNativeEntryBrand, type NativeEntryBox, type NativeEntryV2Handoff } from '../nativeEntryV2Handoff';

// Static Metro paths are necessary; these are channels of one logo, never successive frames.
const SOURCES: Record<EntryV2Layer, ImageSourcePropType> = {
  spark: require('../../../web/public/brand/entry-v2/spark.png'),
  smoke: require('../../../web/public/brand/entry-v2/smoke.png'),
  face: require('../../../web/public/brand/entry-v2/face.png'),
  left: require('../../../web/public/brand/entry-v2/left.png'),
  right: require('../../../web/public/brand/entry-v2/right.png'),
  accents: require('../../../web/public/brand/entry-v2/accents.png'),
};
const LIGHT_WORDMARK = require('../../assets/brand/komi-wordmark-light.png');
const DARK_WORDMARK = require('../../assets/brand/komi-wordmark-dark.png');
// Only explicit QA waits for the first local artwork. Real entry routes never mount this layer.
const PREPARE_MS = 1080;
const MEASURE_WHILE_REVEALING_MS = 1140;
const STATIC_HOLD_MS = 140;
const STATIC_EXIT_MS = 160;

type EntryScene = ReturnType<typeof entryV2At>;
type Mode = 'prepare' | 'motion' | 'fallback';

function LogoLayer({ id, scene, width, height, onLoad, onAssetError }: {
  id: EntryV2Layer; scene: DerivedValue<EntryScene>; width: number; height: number; onLoad: (id: EntryV2Layer) => void; onAssetError: () => void;
}) {
  const style = useAnimatedStyle(() => {
    const pose = scene.value.layers[id];
    return {
      opacity: pose.opacity,
      transform: [
        { translateX: pose.x * width }, { translateY: pose.y * height },
        { rotate: `${pose.rotate}deg` }, { scale: pose.scale },
      ],
    };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Image testID={`entry-v2-layer-${id}`} source={SOURCES[id]} resizeMode="contain" fadeDuration={0}
        style={styles.artwork} onError={onAssetError} onLoad={() => onLoad(id)} />
    </Animated.View>
  );
}

/** A reversible layer over the real navigator, with no account redirects or faux loading state. */
export default function LocalEntryV2({ onDone, onShow, handoff }: {
  onDone: () => void; onShow: () => void; handoff: NativeEntryV2Handoff;
}) {
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const viewport = useWindowDimensions();
  const light = useColorScheme() === 'light';
  const bounds = useRef<View>(null);
  const finished = useRef(false);
  const phase = useRef<Mode>('prepare');
  const decoded = useRef(new Set<EntryV2Layer>());
  const startTime = useRef<number | null>(null);
  const measured = useRef<NativeEntryBox | null>(null);
  const [mode, setMode] = useState<Mode>('prepare');
  const [anchor, setAnchor] = useState<NativeEntryBox | null>(null);
  const { brand, headerOpacity } = handoff;
  const clock = useSharedValue(0);
  const fallback = useSharedValue(1);
  const themedLogoReady = useSharedValue(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    headerOpacity.value = 1;
    onDone();
  }, [headerOpacity, onDone]);

  const begin = useCallback(() => {
    if (finished.current || phase.current !== 'prepare' || !decoded.current.has('spark')) return;
    startTime.current = Date.now();
    phase.current = 'motion';
    setMode('motion');
  }, []);

  const markLayerReady = useCallback((id: EntryV2Layer) => {
    decoded.current.add(id);
    begin();
  }, [begin]);
  const markThemedLogoReady = useCallback(() => {
    themedLogoReady.value = true;
  }, [themedLogoReady]);

  const fallbackOnce = useCallback(() => {
    if (finished.current || phase.current === 'fallback') return;
    // Don't obscure a Home that's already being revealed if a very late error arrives.
    if (startTime.current != null && Date.now() - startTime.current > MEASURE_WHILE_REVEALING_MS) {
      finish();
      return;
    }
    phase.current = 'fallback';
    setMode('fallback');
  }, [finish]);

  useLayoutEffect(() => {
    if (reduced || (AppState.currentState && AppState.currentState !== 'active')) { finish(); return; }
    onShow();
    // Strictly limited to setting focus for this QA cover. The real header fades back during docking.
    headerOpacity.value = 0;
    return () => { headerOpacity.value = 1; };
  }, [finish, headerOpacity, onShow, reduced]);

  useEffect(() => {
    if (reduced || finished.current) return;
    let frame = 0;
    let active = true;
    const canMeasure = () => active && !finished.current && phase.current !== 'fallback'
      && (startTime.current == null || Date.now() - startTime.current < MEASURE_WHILE_REVEALING_MS);
    function poll() {
      if (!canMeasure() || measured.current) return;
      measureNativeEntryBrand(bounds.current, brand.current, box => {
        if (!canMeasure() || !box || measured.current) return;
        measured.current = box;
        setAnchor(box);
      });
      // Recheck only during the actual load window, not while the animation runs.
      if (canMeasure() && !measured.current) frame = requestAnimationFrame(poll);
    }

    poll();
    const deadline = setTimeout(() => {
      if (phase.current === 'prepare') fallbackOnce();
    }, PREPARE_MS);
    const foreground = AppState.addEventListener('change', value => { if (value !== 'active') finish(); });
    const back = BackHandler.addEventListener('hardwareBackPress', () => { finish(); return true; });
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', value => { if (value) finish(); });
    return () => {
      active = false;
      clearTimeout(deadline);
      cancelAnimationFrame(frame);
      foreground.remove(); back.remove(); motion.remove();
    };
  }, [brand, fallbackOnce, finish, reduced]);

  useEffect(() => {
    if (mode === 'prepare' || finished.current) return;
    if (mode === 'motion') {
      clock.value = withTiming(ENTRY_V2_DURATION_MS, { duration: ENTRY_V2_DURATION_MS, easing: Easing.linear },
        completed => { if (completed) runOnJS(finish)(); });
      const watchdog = setTimeout(finish, ENTRY_V2_DURATION_MS + 100);
      return () => { clearTimeout(watchdog); cancelAnimation(clock); };
    }
    headerOpacity.value = 1;
    const exit = setTimeout(() => {
      fallback.value = withTiming(0, { duration: STATIC_EXIT_MS, easing: Easing.out(Easing.quad) },
        completed => { if (completed) runOnJS(finish)(); });
    }, STATIC_HOLD_MS);
    const watchdog = setTimeout(finish, STATIC_HOLD_MS + STATIC_EXIT_MS + 100);
    return () => { clearTimeout(exit); clearTimeout(watchdog); cancelAnimation(fallback); };
  }, [clock, fallback, finish, headerOpacity, mode]);

  const scene = useDerivedValue(() => entryV2At(clock.value));
  useAnimatedReaction(
    () => mode === 'motion' ? scene.value.handoff : null,
    opacity => { if (opacity != null) headerOpacity.value = opacity; },
    [mode],
  );

  const contentWidth = Math.max(1, viewport.width - insets.left - insets.right);
  const contentHeight = Math.max(1, viewport.height - insets.top - insets.bottom);
  const width = Math.round(Math.min(contentWidth * .72, contentHeight * 1.15, 420));
  const height = width * ENTRY_V2_ART.height / ENTRY_V2_ART.width;
  const centerX = insets.left + contentWidth / 2;
  const centerY = insets.top + contentHeight * .44;
  const targetX = anchor ? anchor.x + anchor.width * .5 : centerX;
  const targetY = anchor ? anchor.y + anchor.height * .5 : centerY;
  const targetScale = anchor ? Math.min(anchor.width / width, anchor.height / height) : 1;

  const background = useAnimatedStyle(() => ({ opacity: mode === 'motion'
    ? 1 - scene.value.reveal : mode === 'fallback' ? fallback.value : 1 }), [mode]);
  const landing = useAnimatedStyle(() => {
    const dock = scene.value.dock;
    return {
      transform: [
        { translateX: (targetX - centerX) * dock }, { translateY: (targetY - centerY) * dock },
        { scale: 1 + (targetScale - 1) * dock },
      ],
    };
  }, [centerX, centerY, targetScale, targetX, targetY]);
  const atmosphere = useAnimatedStyle(() => ({
    opacity: mode === 'motion' ? .34 * scene.value.glow * (1 - scene.value.reveal) : 0,
    transform: [{ scale: 1 + .32 * scene.value.glow }],
  }), [mode]);
  // Merge into the actual themed Header asset, then crossfade that duplicate into its real node.
  const darkArt = useAnimatedStyle(() => {
    const swap = themedLogoReady.value ? Math.max(0, Math.min(1, (scene.value.reveal - .30) / .34)) : 0;
    return { opacity: mode === 'motion' ? (1 - swap) * (1 - scene.value.handoff) : 0 };
  }, [mode]);
  const realCopy = useAnimatedStyle(() => {
    const swap = themedLogoReady.value ? Math.max(0, Math.min(1, (scene.value.reveal - .30) / .34)) : 0;
    return { opacity: mode === 'motion' ? swap * (1 - scene.value.handoff) : 0 };
  }, [mode]);
  const fallbackStyle = useAnimatedStyle(() => ({ opacity: mode === 'fallback' ? fallback.value : 0 }), [mode]);

  if (reduced) return null;
  return (
    <View ref={bounds} collapsable={false} pointerEvents="auto" testID={`local-entry-v2-${mode}`}
      accessibilityViewIsModal onAccessibilityEscape={finish} style={styles.cover}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: ENTRY_V2_BG }, background]} />
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
        style={{ position: 'absolute', width, height, left: centerX - width / 2, top: centerY - height / 2 }}>
        <Animated.View style={[StyleSheet.absoluteFill, atmosphere]}>
          <Svg width="100%" height="100%" viewBox="0 0 320 146">
            <Defs>
              <RadialGradient id="entry-v2-soft-glow" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0" stopColor={KOMI_TOKENS.dark.accentText} stopOpacity=".22" />
                <Stop offset="1" stopColor={KOMI_TOKENS.dark.accentText} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="320" height="146" fill="url(#entry-v2-soft-glow)" />
          </Svg>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, landing]}>
          <Animated.View style={[StyleSheet.absoluteFill, darkArt]}>
            {ENTRY_V2_LAYERS.map(id => <LogoLayer key={id} id={id} scene={scene} width={width} height={height} onLoad={markLayerReady} onAssetError={fallbackOnce} />)}
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, realCopy]}>
            <Image testID="entry-v2-themed-lockup" source={light ? LIGHT_WORDMARK : DARK_WORDMARK}
              style={styles.artwork} resizeMode="contain" fadeDuration={0} onLoad={markThemedLogoReady} />
          </Animated.View>
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, fallbackStyle]}>
          <Image testID="entry-v2-fallback-lockup" source={DARK_WORDMARK} style={styles.artwork} resizeMode="contain" fadeDuration={0} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFillObject, zIndex: 100, overflow: 'hidden' },
  artwork: { width: '100%', height: '100%' },
});
