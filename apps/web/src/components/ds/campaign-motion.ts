import { campaignOffsetX, campaignStaticPose, type MotionPose, type MotionCurve, type MotionTrack } from '@koma-b2c/domain/prototype-home-campaign-motion';

const EASING: Record<MotionCurve, string> = {
  out: 'cubic-bezier(.33333,1,.66667,1)',
  soft: 'cubic-bezier(.33333,0,.66667,1)',
  linear: 'linear',
};

function transformFor(name: string, track: MotionTrack, [x, y, scale, rotation]: MotionPose, direction: number) {
  if (name === 'progress') return `scaleX(${scale})`;
  const scaleFn = track.scaleAxis === 'x' ? 'scaleX' : track.scaleAxis === 'y' ? 'scaleY' : 'scale';
  return `translate3d(${campaignOffsetX(name, x, direction)}px,${y}px,0) rotate(${rotation}deg) ${scaleFn}(${scale})`;
}

export function showStaticCampaignTracks(root: HTMLElement, tracks: Readonly<Record<string, MotionTrack>>) {
  const reset: (() => void)[] = [];
  for (const [name, track] of Object.entries(tracks)) {
    if (name === 'progress') continue;
    const node = root.querySelector<HTMLElement | SVGElement>(`[data-motion-layer="${name}"]`);
    if (!node) continue;
    const before = [node.style.opacity, node.style.transform, node.style.transformOrigin] as const;
    const pose = campaignStaticPose(track);
    node.style.opacity = String(pose[4]);
    node.style.transform = transformFor(name, track, pose, 1);
    node.style.transformOrigin = track.anchor;
    reset.push(() => { [node.style.opacity, node.style.transform, node.style.transformOrigin] = before; });
  }
  return () => reset.forEach(fn => fn());
}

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
    const frames = track.beats.map(([ms, pose, ease]) => ({
      offset: ms / duration, opacity: pose[4], easing: EASING[ease ?? 'linear'],
      transform: transformFor(name, track, pose, direction),
      transformOrigin: track.anchor,
    }));
    const last = frames[frames.length - 1];
    if (last && last.offset < 1) frames.push({ ...last, offset: 1 });
    const animation = node.animate(frames, { duration, delay, fill: 'forwards' });
    animation.id = 'komi-campaign:' + name;
    return [animation];
  });
}
