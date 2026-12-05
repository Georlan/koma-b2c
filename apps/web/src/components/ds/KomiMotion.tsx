'use client';

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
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
  const play = useCallback((node: HTMLElement | null, cue: KomiCue, options?: { speed?: number; reduced?: boolean; loop?: boolean }) => {
    stop();
    if (!node || !node.animate || document.hidden || options?.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const preset = KOMI_MOTIONS[cue];
    const box = node.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const timings = { duration: preset.duration / (options?.speed ?? 1), fill: 'none', iterations: options?.loop ? Infinity : 1 } as const;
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

export function MotionGlyph({ cue, signal, children, enter = false, loop = false, className }: {
  cue: KomiCue; signal: string | boolean | undefined; children: ReactNode; enter?: boolean; loop?: boolean; className?: string;
}) {
  const target = useRef<HTMLSpanElement>(null);
  const previous = useRef(enter ? undefined : signal);
  const { play, stop } = useKomiMotion();
  useEffect(() => {
    if (loop || previous.current === signal) return;
    previous.current = signal;
    if (signal !== undefined) play(target.current, cue);
    else stop();
  }, [cue, loop, play, signal, stop]);
  useEffect(() => {
    const node = target.current;
    if (!loop || !node || typeof IntersectionObserver === 'undefined') return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let running = false;
    const update = () => {
      const next = visible && !document.hidden && !reduced.matches;
      if (next === running) return;
      running = next;
      if (running) play(node, cue, { loop: true });
      else stop();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = (entry?.intersectionRatio ?? 0) >= .55;
      update();
    }, { threshold: .55 });
    observer.observe(node.parentElement ?? node);
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      reduced.removeEventListener('change', update);
      stop();
    };
  }, [cue, loop, play, stop]);
  return <span ref={target} aria-hidden="true" data-km-glyph={cue} className={className} style={{ display: 'inline-flex', transformOrigin: '50% 55%' }}>{children}</span>;
}
