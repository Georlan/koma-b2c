import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { LOCAL_OPENING_MS, LOCAL_OPENING_TRACKS } from '@koma-b2c/domain/prototype-local-opening';
import { KOMA_LOCAL_OPENING } from '@koma-b2c/design-tokens/local-opening';
import { KomandinhaLocal } from './KomandinhaLocal';
import { playCampaignTracks } from './campaign-motion';
import './local-opening.css';

export function LocalOpening({ theme, onDone }: { theme: 'light' | 'dark'; onDone: () => void }) {
  const scene = useRef<HTMLDivElement>(null);
  const palette = KOMA_LOCAL_OPENING[theme];
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !scene.current?.animate) {
      onDone();
      return;
    }
    if (!scene.current) return;
    const players = playCampaignTracks(scene.current, LOCAL_OPENING_TRACKS, LOCAL_OPENING_MS);
    return () => players.forEach((player) => player.cancel());
  }, [onDone]);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finishIfReduced = () => { if (motion.matches) onDone(); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape' || event.key === 'Tab') onDone(); };
    const hide = () => { if (document.hidden) onDone(); };
    const timer = window.setTimeout(onDone, LOCAL_OPENING_MS);
    motion.addEventListener('change', finishIfReduced);
    document.addEventListener('keydown', key);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener('change', finishIfReduced);
      document.removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [onDone]);

  return (
    <div ref={scene} className="local-opening-cover" data-testid="local-opening"
      onClick={(event) => { if (event.target === event.currentTarget) onDone(); }}
      style={{
        '--koma-opening-canvas': palette.canvas, '--koma-opening-field': palette.field,
        '--koma-opening-lip': palette.lip, '--koma-opening-ink': palette.text,
        '--koma-opening-accent': palette.accent, '--koma-opening-skip-ink': KOMA_LOCAL_OPENING.skip.foreground,
        '--koma-opening-skip-border': KOMA_LOCAL_OPENING.skip.border,
      } as CSSProperties}>
      <div data-motion-layer="scene" className="local-opening-scene" aria-hidden="true">
        <div data-motion-layer="field" className="local-opening-field" />
        <div data-motion-layer="wordmark" className="local-opening-brand">
          <img src={`/brand/koma-wordmark-on-${theme}.svg`} alt="" />
          <span>Local</span>
        </div>
        <div data-motion-layer="accent" className="local-opening-accent">
          <svg width="176" height="100" viewBox="0 0 176 100" fill="none" focusable="false">
            <path d="M19 36h10m-5-5v10M143 21h12m-6-6v12M155 64h6m-3-3v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
        <div data-motion-layer="mascot" className="local-opening-mascot">
          <KomandinhaLocal />
        </div>
      </div>
      <button type="button" className="local-opening-skip" onClick={onDone}>Pular abertura</button>
    </div>
  );
}
