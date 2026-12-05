import { campaignOffsetX, type MotionCurve, type MotionTrack } from '@koma-b2c/domain/prototype-home-campaign-motion';

const EASING: Record<MotionCurve, string> = {
  out: 'cubic-bezier(.33333,1,.66667,1)',
  soft: 'cubic-bezier(.33333,0,.66667,1)',
  linear: 'linear',
};

export function playCampaignTracks(
  root: HTMLElement,
  tracks: Readonly<Record<string, MotionTrack>>,
  duration: number,
  delay = 0,
  direction = 1,
): Animation[] {
  return Object.entries(tracks).flatMap(([name, track]) => {
    const node = root.querySelector<HTMLElement>(`[data-motion-layer="${name}"]`);
    if (!node?.animate) return [];
    const frames = track.beats.map(([ms, [x, y, scale, rotation, opacity], ease]) => ({
      offset: ms / duration, opacity, easing: EASING[ease ?? 'linear'],
      transform: name === 'progress' ? `scaleX(${scale})` : `translate3d(${campaignOffsetX(name, x, direction)}px,${y}px,0) rotate(${rotation}deg) scale(${scale})`,
      transformOrigin: track.anchor,
    }));
    const last = frames[frames.length - 1];
    if (last && last.offset < 1) frames.push({ ...last, offset: 1 });
    const animation = node.animate(frames, { duration, delay, fill: 'forwards' });
    animation.id = 'komi-campaign:' + name;
    return [animation];
  });
}
