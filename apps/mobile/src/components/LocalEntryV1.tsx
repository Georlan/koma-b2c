import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, BackHandler, Image, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ENTRY_V1_DEFAULTS, entryV1FrameAt, entryV1Timeline } from '@koma-b2c/domain/entry-v1';

// Metro needs statically discoverable paths. These are the same lossless composites as the Web Lab.
const FRAMES = [
  require('../../../web/public/brand/entry-v1/frame-0.webp'),
  require('../../../web/public/brand/entry-v1/frame-1.webp'),
  require('../../../web/public/brand/entry-v1/frame-2.webp'),
  require('../../../web/public/brand/entry-v1/frame-3.webp'),
  require('../../../web/public/brand/entry-v1/frame-4.webp'),
  require('../../../web/public/brand/entry-v1/frame-5.webp'),
] as const;
const FINAL = FRAMES.length - 1;
const PRELOAD_BUDGET_MS = 250;
const STATIC_FALLBACK_MS = 180;
const SETTINGS = ENTRY_V1_DEFAULTS;
const TIMELINE = entryV1Timeline(SETTINGS);
const FADE_AT = TIMELINE.totalMs - TIMELINE.exitMs;
const FRAME_CHANGES = FRAMES.slice(1).map((_, offset) => {
  const ms = Math.ceil((offset + 1) * TIMELINE.frameMs);
  return { ms, index: entryV1FrameAt(ms, SETTINGS).index };
});

/** Explicit QA only. The navigator and session remain live beneath this temporary sibling. */
export default function LocalEntryV1({ onDone, onShow }: { onDone: () => void; onShow: () => void }) {
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const opacity = useSharedValue(1);
  const [phase, setPhase] = useState<'loading' | 'playing' | 'static'>('loading');
  const [index, setIndex] = useState(0);
  const loaded = useRef(new Set<number>());
  const started = useRef(false);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  }, [onDone]);

  const start = useCallback((mode: 'playing' | 'static') => {
    if (started.current || finished.current) return;
    started.current = true;
    setIndex(mode === 'static' ? FINAL : 0);
    setPhase(mode);
    onShow();
  }, [onShow]);

  useEffect(() => {
    if (reduced || (AppState.currentState && AppState.currentState !== 'active')) {
      finish();
      return;
    }
    const deadline = setTimeout(() => {
      if (started.current) return;
      if (loaded.current.has(FINAL)) start('static');
      else finish();
    }, PRELOAD_BUDGET_MS);
    const state = AppState.addEventListener('change', (value) => { if (value !== 'active') finish(); });
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => { if (value) finish(); });
    return () => { clearTimeout(deadline); state.remove(); motion.remove(); };
  }, [finish, reduced, start]);

  useEffect(() => {
    if (phase === 'loading') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => { finish(); return true; });
    const timers = phase === 'static'
      ? [setTimeout(finish, STATIC_FALLBACK_MS)]
      : [
          ...FRAME_CHANGES.map(({ ms, index: next }) => setTimeout(() => setIndex(next), ms)),
          setTimeout(() => {
            opacity.value = withTiming(0, { duration: TIMELINE.exitMs, easing: Easing.out(Easing.quad) });
          }, FADE_AT),
          setTimeout(finish, TIMELINE.totalMs),
        ];
    return () => { timers.forEach(clearTimeout); back.remove(); };
  }, [finish, opacity, phase]);

  const visible = phase !== 'loading';
  const fade = useAnimatedStyle(() => ({ opacity: visible ? opacity.value : 0 }), [visible]);
  if (reduced) return null;
  return (
    <Animated.View
      testID={visible ? 'local-entry-v1' : 'local-entry-v1-preload'}
      accessible={false}
      accessibilityElementsHidden={!visible}
      accessibilityViewIsModal={visible}
      onAccessibilityEscape={finish}
      pointerEvents={visible ? 'auto' : 'none'}
      style={[styles.cover, { backgroundColor: SETTINGS.background }, fade]}
    >
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden
        style={[styles.pictureArea, { marginTop: insets.top, marginBottom: insets.bottom, marginLeft: insets.left, marginRight: insets.right }]}>
        {FRAMES.map((source, frame) => (
          <Image key={frame} testID={`local-entry-v1-frame-${frame}`} source={source} resizeMode="contain" fadeDuration={0}
            onLoad={() => {
              loaded.current.add(frame);
              if (loaded.current.size === FRAMES.length) start('playing');
            }}
            onError={frame === FINAL && !visible ? finish : undefined}
            style={[styles.frame, { opacity: index === frame ? 1 : 0 }]}
          />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFillObject, zIndex: 100, overflow: 'hidden' },
  pictureArea: { flex: 1 },
  frame: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
});
