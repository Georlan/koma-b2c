import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo, AppState, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, type SharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { KOMI_SYMBOLS, symbolPose, type KomiSymbol, type SymbolLayer, type SymbolPose, type SymbolPreset } from '@koma-b2c/design-tokens/komi-symbols';

type Signal = string | boolean | number;

// Reanimated's initial snapshot is a useful fallback; one shared RN listener
// follows OS changes without adding a native listener per glyph in the list.
const motionSubscribers = new Set<() => void>();
let currentSystemMotion: boolean | undefined;
let motionListener: { remove: () => void } | null = null;
let motionRevision = 0;
function publishSystemMotion(reduced: boolean) {
  if (reduced === currentSystemMotion) return;
  currentSystemMotion = reduced;
  for (const listener of motionSubscribers) listener();
}
function subscribeToSystemMotion(listener: () => void) {
  motionSubscribers.add(listener);
  if (!motionListener) {
    const revision = ++motionRevision;
    motionListener = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      motionRevision++;
      publishSystemMotion(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (motionRevision === revision) publishSystemMotion(value);
    }, () => {});
  }
  return () => {
    motionSubscribers.delete(listener);
    if (motionSubscribers.size) return;
    motionListener?.remove();
    motionListener = null;
    currentSystemMotion = undefined;
    motionRevision++;
  };
}
function getSystemMotion() { return currentSystemMotion; }


export function NativeKomiSymbol({ name, color, detail = color, size = 28, signal, enter = false, visible = true }: {
  name: KomiSymbol;
  color: string;
  detail?: string;
  size?: number;
  signal?: Signal;
  enter?: boolean;
  visible?: boolean;
}) {
  const preset: SymbolPreset = KOMI_SYMBOLS[name];
  const initialReduction = useReducedMotion();
  const reduced = useSyncExternalStore(subscribeToSystemMotion, getSystemMotion, getSystemMotion) ?? initialReduction;
  const seen = useRef<Signal | undefined>(enter ? undefined : signal);
  const time = useSharedValue(1);

  useEffect(() => {
    if (!visible || reduced) {
      if (signal !== undefined) seen.current = signal; // a hidden event is not queued for re-entry
      cancelAnimation(time);
      time.value = 1;
      return;
    }
    if (signal === undefined || Object.is(signal, seen.current)) return;
    seen.current = signal;
    if (AppState.currentState !== 'active') return;
    const stop = () => { cancelAnimation(time); time.value = 1; };
    stop();
    time.value = 0;
    time.value = withTiming(1, { duration: preset.duration, easing: Easing.linear });
    let subscription: { remove: () => void } | undefined = AppState.addEventListener('change', next => { if (next !== 'active') stop(); });
    // Subscribe to interruptions only while this short single run can be active.
    const release = () => { subscription?.remove(); subscription = undefined; };
    const done = setTimeout(release, preset.duration);
    return () => {
      clearTimeout(done);
      release();
      stop();
    };
  }, [signal, visible, reduced, preset.duration, time]);

  return <View testID={`native-komi-symbol-${name}`} accessible={false} pointerEvents="none"
    accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
    {preset.layers.map(layer => <Piece key={layer.key} layer={layer} track={preset.tracks[layer.key]} time={time} size={size}
      reduced={reduced} ink={layer.ink === 'primary' ? color : detail} />)}
  </View>;
}

function Piece({ layer, track, time, size, reduced, ink }: {
  layer: SymbolLayer;
  track?: readonly SymbolPose[];
  time: SharedValue<number>;
  size: number;
  reduced: boolean;
  ink: string;
}) {
  const motion = useAnimatedStyle(() => {
    if (reduced || !track) return { opacity: layer.opacity };
    const [, x, y, scaleX, scaleY, angle, opacity] = symbolPose(track, time.value);
    const scale = size / 34;
    return {
      opacity, transformOrigin: layer.origin,
      transform: [{ translateX: x * scale }, { translateY: y * scale }, { rotate: `${angle}deg` }, { scaleX }, { scaleY }],
    };
  }, [layer, track, reduced, size, time]);
  return <Animated.View testID={`native-symbol-layer-${layer.key}`} style={[StyleSheet.absoluteFill, motion]}>
    <Svg width={size} height={size} viewBox="0 0 34 34" accessible={false}>
      <Path d={layer.path} fill={layer.mode === 'fill' ? ink : 'none'} stroke={layer.mode === 'stroke' ? ink : 'none'}
        strokeWidth={layer.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  </Animated.View>;
}


export function useConfirmedSymbolFeedback(commit: () => boolean | void) {
  const [signal, setSignal] = useState<number>();
  return { signal, trigger: () => { if (commit() === true) setSignal(previous => (previous ?? 0) + 1); } };
}

/** ScrollView content coordinates; use a majority threshold to avoid edge flicker. */
export function isKomiSymbolInView(top: number, bottom: number, y: number, height: number) {
  return height > 0 && bottom > top && Math.min(y + height, bottom) - Math.max(y, top) >= height * .55;
}
