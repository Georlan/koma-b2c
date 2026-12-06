import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { BURGER_EXIT_TRACKS, BURGER_MOTION_MS, BURGER_OUT_MS, BURGER_TRACKS, campaignPose, campaignOffsetX, campaignStaticPose, type BurgerLayer, type CampaignMotionLayerName, type MotionTrack } from '@koma-b2c/domain/prototype-home-campaign-motion';

export function CampaignMotionLayer({ name, reveal, dwell, enabled, style, children, editorialTrack, authored = false, direction = 1, qaExit = false }: {
  name: CampaignMotionLayerName; reveal: SharedValue<number>; dwell: SharedValue<number>; enabled: boolean;
  style?: StyleProp<ViewStyle>; children?: ReactNode; editorialTrack?: MotionTrack; authored?: boolean; direction?: number; qaExit?: boolean;
}) {
  const track: MotionTrack | undefined = editorialTrack ?? BURGER_TRACKS[name as BurgerLayer];
  const exit = !qaExit || editorialTrack ? null : name === 'food' ? BURGER_EXIT_TRACKS.food : name === 'arc' ? BURGER_EXIT_TRACKS.arc : null;
  const motion = useAnimatedStyle(() => {
    if (!track) return {};
    if (!enabled && !authored) return { opacity: name === 'accent' && !editorialTrack ? 0 : 1 };
    const out = dwell.value - (BURGER_MOTION_MS - BURGER_OUT_MS);
    const pose = !enabled ? campaignStaticPose(track) : exit && out > 0
      ? campaignPose(exit, out)
      : campaignPose(track, name === 'progress' ? dwell.value : reveal.value);
    const [x, y, scale, rotation, opacity] = pose;
    const sizing = track.scaleAxis === 'x' ? { scaleX: scale } : track.scaleAxis === 'y' ? { scaleY: scale } : { scale };
    return {
      opacity, transformOrigin: track.anchor,
      transform: name === 'progress' ? [{ scaleX: scale }]
        : [{ translateX: campaignOffsetX(name, x, direction) }, { translateY: y }, { rotate: `${rotation}deg` }, sizing],
    };
  }, [enabled, authored, name, track, exit, editorialTrack, direction]);
  return <Animated.View style={[style, motion]}>{children}</Animated.View>;
}
