import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { BURGER_EXIT_TRACKS, BURGER_MOTION_MS, BURGER_OUT_MS, BURGER_TRACKS, campaignPose, campaignOffsetX, type BurgerLayer, type MotionTrack } from '@koma-b2c/domain/prototype-home-campaign-motion';

export function CampaignMotionLayer({ name, reveal, dwell, enabled, style, children, editorialTrack, direction = 1, qaExit = false }: {
  name: BurgerLayer; reveal: SharedValue<number>; dwell: SharedValue<number>; enabled: boolean;
  style?: StyleProp<ViewStyle>; children?: ReactNode; editorialTrack?: MotionTrack; direction?: number; qaExit?: boolean;
}) {
  const track = editorialTrack ?? BURGER_TRACKS[name];
  const exit = !qaExit || editorialTrack ? null : name === 'food' ? BURGER_EXIT_TRACKS.food : name === 'arc' ? BURGER_EXIT_TRACKS.arc : null;
  const motion = useAnimatedStyle(() => {
    if (!enabled) return { opacity: name === 'accent' && !editorialTrack ? 0 : 1 };
    const out = dwell.value - (BURGER_MOTION_MS - BURGER_OUT_MS);
    const pose = exit && out > 0
      ? campaignPose(exit, out)
      : campaignPose(track, name === 'progress' ? dwell.value : reveal.value);
    const [x, y, scale, rotation, opacity] = pose;
    return {
      opacity, transformOrigin: track.anchor,
      transform: name === 'progress' ? [{ scaleX: scale }]
        : [{ translateX: campaignOffsetX(name, x, direction) }, { translateY: y }, { rotate: `${rotation}deg` }, { scale }],
    };
  }, [enabled, name, track, exit, editorialTrack, direction]);
  return <Animated.View style={[style, motion]}>{children}</Animated.View>;
}
