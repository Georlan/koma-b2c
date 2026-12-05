import { useEffect, useRef, type ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { KOMI_FOLD, KOMI_MOTIONS, KOMI_STEAM, type KomiCue, type Pose } from '@koma-b2c/design-tokens/komi-motion';

type Signal = string | boolean | number | undefined;
function values(track: readonly Pose[]) {
  return {
    times: track.map(p => p[0]), x: track.map(p => p[1]), y: track.map(p => p[2]),
    sx: track.map(p => p[3]), sy: track.map(p => p[4]), angle: track.map(p => p[5]), opacity: track.map(p => p[6] ?? 1),
  };
}
const tracks = Object.fromEntries(Object.entries(KOMI_MOTIONS).map(([key, cue]) => [
  key, { body: values(cue.body), detail: 'detail' in cue ? values(cue.detail) : undefined },
])) as Record<KomiCue, { body: ReturnType<typeof values>; detail?: ReturnType<typeof values> }>;

export function NativeMotionGlyph({ cue, signal, children, enter = false, loop = false, visible = true }: { cue: KomiCue; signal: Signal; children: ReactNode; enter?: boolean; loop?: boolean; visible?: boolean }) {
  const progress = useSharedValue(1);
  const prior = useRef(enter ? undefined : signal);
  const reduced = useReducedMotion();
  const track = tracks[cue].body;
  useEffect(() => {
    if (loop || prior.current === signal) return;
    prior.current = signal;
    if (reduced || signal === undefined || AppState.currentState !== 'active') return;
    cancelAnimation(progress);
    progress.value = 0;
    progress.value = withTiming(1, { duration: KOMI_MOTIONS[cue].duration, easing: Easing.out(Easing.cubic) });
  }, [cue, loop, progress, reduced, signal]);
  useEffect(() => {
    if (loop) return;
    const sub = AppState.addEventListener('change', state => {
      if (state !== 'active') { cancelAnimation(progress); progress.value = 1; }
    });
    return () => { sub.remove(); if (!reduced) cancelAnimation(progress); };
  }, [loop, progress, reduced]);
  useEffect(() => {
    if (!loop || !visible || reduced) return;
    function sync(state: AppStateStatus) {
      cancelAnimation(progress);
      progress.value = 1;
      if (state !== 'active') return;
      progress.value = 0;
      progress.value = withRepeat(withTiming(1, { duration: KOMI_MOTIONS[cue].duration, easing: Easing.linear }), -1);
    }
    sync(AppState.currentState);
    const sub = AppState.addEventListener('change', sync);
    return () => {
      sub.remove();
      cancelAnimation(progress);
      progress.value = 1;
    };
  }, [cue, loop, progress, reduced, visible]);
  const motion = useAnimatedStyle(() => {
    const at = progress.value;
    return { opacity: interpolate(at, track.times, track.opacity), transform: [
      { translateX: interpolate(at, track.times, track.x) }, { translateY: interpolate(at, track.times, track.y) },
      { rotate: `${interpolate(at, track.times, track.angle)}deg` },
      { scaleX: interpolate(at, track.times, track.sx) }, { scaleY: interpolate(at, track.times, track.sy) },
    ] };
  }, [track]);
  return <Animated.View accessible={false} style={reduced ? undefined : motion}>{children}</Animated.View>;
}

export function NativeFoldMark({ color }: { color: string }) {
  return <Svg accessible={false} width={25} height={25} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Path d={KOMI_FOLD} /><Path d={KOMI_STEAM} />
  </Svg>;
}
