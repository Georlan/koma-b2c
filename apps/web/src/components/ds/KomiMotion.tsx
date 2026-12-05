'use client';

import { useCallback, useEffect, useRef } from 'react';
import { KOMI_FOLD, KOMI_STEAM, KOMI_MOTIONS, type KomiCue, type Pose } from '@koma-b2c/design-tokens/komi-motion';

function frames(track: readonly Pose[]): Keyframe[] {
  return track.map(([offset,x,y,sx,sy,angle,opacity = 1]) => ({
    offset, transform: `translate(${x}px,${y}px) rotate(${angle}deg) scale(${sx},${sy})`,
    opacity, easing: 'cubic-bezier(.23,.7,.3,1)',
  }));
}
export function useKomiMotion() {
  const active = useRef<Animation[]>([]);
  const stop = useCallback(() => { active.current.forEach(a => a.cancel()); active.current = []; }, []);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const visibility = () => { if (document.hidden || reduced.matches) stop(); };
    document.addEventListener('visibilitychange', visibility);
    reduced.addEventListener('change', visibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', visibility);
      reduced.removeEventListener('change', visibility);
    };
  }, [stop]);
  const play = useCallback((node: HTMLElement | null, cue: KomiCue, options?: { speed?: number; reduced?: boolean }) => {
    stop();
    if (!node || !node.animate || document.hidden || options?.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const preset = KOMI_MOTIONS[cue];
    const box = node.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const timings = { duration: preset.duration / (options?.speed ?? 1), fill: 'none' } as const;
    const pieces = [node.animate(frames(preset.body), timings)];
    const detail = node.querySelector<HTMLElement>('[data-motion-detail]');
    if (detail && 'detail' in preset) pieces.push(detail.animate(frames(preset.detail), timings));
    active.current = pieces;
    void Promise.allSettled(pieces.map(a => a.finished)).then(() => {
      if (active.current === pieces) active.current = [];
    });
  }, [stop]);
  return { play, stop };
}
export function FoldMark({ size = 25 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={KOMI_FOLD} />
    <path data-motion-detail d={KOMI_STEAM} style={{ transformOrigin: 'center', transformBox: 'fill-box' }} />
  </svg>;
}
