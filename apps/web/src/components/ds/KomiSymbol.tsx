'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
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
  const stop = useCallback(() => {
    const stale = active.current;
    active.current = [];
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
    void Promise.allSettled(pieces.map(animation => animation.finished)).then(() => {
      if (active.current === pieces) active.current = [];
    });
  }, [stop, target]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const stopWhenHidden = () => { if (document.hidden || media.matches) stop(); };
    media.addEventListener('change', stopWhenHidden);
    document.addEventListener('visibilitychange', stopWhenHidden);
    // This component may remain mounted when scrolled off-screen.
    const observer = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }) : null;
    if (target.current) observer?.observe(target.current);
    return () => {
      observer?.disconnect();
      media.removeEventListener('change', stopWhenHidden);
      document.removeEventListener('visibilitychange', stopWhenHidden);
      stop();
    };
  }, [stop, target]);

  return { play, stop };
}
