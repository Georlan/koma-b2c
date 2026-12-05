'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { KOMI_SYMBOLS, type KomiSymbol, type SymbolPose, type SymbolPreset } from '@koma-b2c/design-tokens/komi-symbols';

const easing = 'cubic-bezier(.42,0,.58,1)';

export function KomiSymbolMark({ name, size = 28, detail = 'currentColor', target }: {
  name: KomiSymbol;
  size?: number;
  detail?: string;
  target?: RefObject<SVGSVGElement | null>;
}) {
  const preset: SymbolPreset = KOMI_SYMBOLS[name];
  return <svg ref={target} data-komi-symbol={name} width={size} height={size}
    viewBox="0 0 34 34" aria-hidden="true" focusable="false">
    {preset.layers.map(layer => {
      const ink = layer.ink === 'primary' ? 'currentColor' : detail;
      return <g key={layer.key} data-symbol-layer={layer.key} opacity={layer.opacity}
        style={{ transformBox: 'view-box', transformOrigin: layer.origin }}>
        <path d={layer.path} fill={layer.mode === 'fill' ? ink : 'none'} stroke={layer.mode === 'stroke' ? ink : 'none'}
          strokeWidth={layer.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      </g>;
    })}
  </svg>;
}

function keyframes(track: readonly SymbolPose[]): Keyframe[] {
  return track.map(([offset, x, y, sx, sy, degrees, opacity]) => ({
    offset, transform: `translate(${x}px,${y}px) rotate(${degrees}deg) scale(${sx},${sy})`, opacity, easing,
  }));
}

export function useKomiSymbolMotion(target: RefObject<SVGSVGElement | null>) {
  const active = useRef<Animation[]>([]);
  const dispose = useRef<(() => void) | null>(null);
  const stop = useCallback(() => {
    const stale = active.current;
    active.current = [];
    dispose.current?.();
    dispose.current = null;
    for (const animation of stale) animation.cancel();
  }, []);

  const play = useCallback((name: KomiSymbol, options?: { speed?: number; reduced?: boolean }) => {
    const node = target.current;
    stop();
    if (!node || !node.isConnected || document.hidden || options?.reduced || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = node.getBoundingClientRect();
    if (!box.width || !box.height || box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth) return;
    const preset = KOMI_SYMBOLS[name];
    const tracks: Readonly<Record<string, readonly SymbolPose[]>> = preset.tracks;
    const duration = preset.duration / (options?.speed ?? 1);
    const pieces = Array.from(node.querySelectorAll<SVGGElement>('[data-symbol-layer]')).flatMap(layer => {
      const track = tracks[layer.dataset.symbolLayer ?? ''];
      return track && typeof layer.animate === 'function' ? [layer.animate(keyframes(track), { duration, fill: 'none' })] : [];
    });
    if (!pieces.length) return;
    active.current = pieces;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const stopWhenHidden = () => { if (document.hidden || media.matches) stop(); };
    media.addEventListener('change', stopWhenHidden);
    document.addEventListener('visibilitychange', stopWhenHidden);
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }) : null;
    observer?.observe(node);
    dispose.current = () => {
      observer?.disconnect();
      media.removeEventListener('change', stopWhenHidden);
      document.removeEventListener('visibilitychange', stopWhenHidden);
    };
    void Promise.allSettled(pieces.map(animation => animation.finished)).then(() => {
      if (active.current !== pieces) return;
      active.current = [];
      dispose.current?.();
      dispose.current = null;
    });
  }, [stop, target]);

  useEffect(() => stop, [stop]);

  return { play, stop };
}


/** Stable glyph frame; start only on an explicit confirmed signal or eligible sighting. */
export function KomiSymbolGlyph({ name, signal, enter = false, onSight = false, size, detail, className, onPlayed }: {
  name: KomiSymbol;
  signal?: string | number | boolean;
  enter?: boolean;
  onSight?: boolean;
  size?: number;
  detail?: string;
  className?: string;
  onPlayed?: () => void;
}) {
  const target = useRef<SVGSVGElement>(null);
  const seen = useRef<typeof signal>(enter ? undefined : signal);
  const notify = useRef(onPlayed);
  notify.current = onPlayed;
  const { play, stop } = useKomiSymbolMotion(target);

  useEffect(() => {
    const node = target.current;
    if (signal === undefined) { stop(); return; }
    if (!node || Object.is(seen.current, signal)) return;
    const playOnce = () => {
      if (Object.is(seen.current, signal) || document.hidden) return;
      seen.current = signal;
      play(name);
      notify.current?.();
    };
    if (!onSight) { playOnce(); return; }
    if (typeof IntersectionObserver === 'undefined') return;
    let visible = false;
    const update = () => visible ? playOnce() : stop();
    const observer = new IntersectionObserver(([entry]) => {
      visible = (entry?.intersectionRatio ?? 0) >= .55;
      update();
    }, { threshold: .55 });
    observer.observe(node);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      stop();
    };
  }, [name, signal, onSight, play, stop]);

  return <span className={className} aria-hidden="true" style={{ display: 'inline-flex', flexShrink: 0 }}>
    <KomiSymbolMark target={target} name={name} size={size} detail={detail} />
  </span>;
}


export function useConfirmedSymbolFeedback(commit: () => boolean | void) {
  const [signal, setSignal] = useState<number>();
  return { signal, trigger: () => { if (commit() === true) setSignal(previous => (previous ?? 0) + 1); } };
}
