import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { BURGER_EXIT_TRACKS, BURGER_MOTION_MS, BURGER_OUT_MS, BURGER_TRACKS, campaignPose, type BurgerLayer } from '@koma-b2c/domain/prototype-home-campaign-motion';

export function CampaignMotionLayer({ name, reveal, dwell, enabled, style, children }: {
  name: BurgerLayer; reveal: SharedValue<number>; dwell: SharedValue<number>; enabled: boolean;
  style?: StyleProp<ViewStyle>; children?: ReactNode;
}) {
  const track = BURGER_TRACKS[name];
  const exit = name === 'food' ? BURGER_EXIT_TRACKS.food : name === 'arc' ? BURGER_EXIT_TRACKS.arc : null;
  const motion = useAnimatedStyle(() => {
    if (!enabled) return { opacity: name === 'accent' ? 0 : 1 };
    const out = dwell.value - (BURGER_MOTION_MS - BURGER_OUT_MS);
    const pose = exit && out > 0
      ? campaignPose(exit, out)
      : campaignPose(track, name === 'progress' ? dwell.value : reveal.value);
    const [x, y, scale, rotation, opacity] = pose;
    return {
      opacity, transformOrigin: track.anchor,
      transform: name === 'progress' ? [{ scaleX: scale }]
        : [{ translateX: x }, { translateY: y }, { rotate: `${rotation}deg` }, { scale }],
    };
  }, [enabled, name]);
  return <Animated.View style={[style, motion]}>{children}</Animated.View>;
}
