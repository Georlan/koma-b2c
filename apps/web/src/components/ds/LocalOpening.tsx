import { useEffect, useId, useLayoutEffect, useState, type CSSProperties } from 'react';
import { LOCAL_OPENING_FRAMES, LOCAL_OPENING_MS, openingFrame, ticketShape } from '@koma-b2c/domain/prototype-local-opening';
import { KOMA_LOCAL_OPENING } from '@koma-b2c/design-tokens/local-opening';
import './local-opening.css';

const sprite = (name: string) => `/brand/abertura/${name}.png`;
const wordmark = '/brand/koma-wordmark-on-light.svg';

export function LocalOpening({ theme, onDone }: { theme: 'light' | 'dark'; onDone: () => void }) {
  const [ms, setMs] = useState<number | null>(null);
  const key = useId().replace(/[^a-z0-9]/gi, '');
  const p = KOMA_LOCAL_OPENING[theme];

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || document.hidden) { onDone(); return; }
    let stopped = false;
    let raf = 0;
    const timeout = window.setTimeout(finish, 490);
    let hardStop = 0;
    function finish() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
      window.clearTimeout(hardStop);
      onDone();
    }
    const preload = [...LOCAL_OPENING_FRAMES.map(sprite), wordmark].map((url) => {
      const img = new window.Image();
      img.src = url;
      return img.decode();
    });
    Promise.all(preload).then(() => {
      if (stopped) return;
      window.clearTimeout(timeout);
      const start = performance.now();
      hardStop = window.setTimeout(finish, LOCAL_OPENING_MS + 75);
      const now = (time: number) => {
        if (stopped) return;
        const elapsed = Math.max(0, time - start);
        if (elapsed >= LOCAL_OPENING_MS) { finish(); return; }
        setMs(elapsed);
        raf = requestAnimationFrame(now);
      };
      raf = requestAnimationFrame(now);
    }, finish);
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Tab') finish(); };
    const hide = () => { if (document.hidden) finish(); };
    const preference = () => { if (motion.matches) finish(); };
    document.addEventListener('keydown', escape);
    document.addEventListener('visibilitychange', hide);
    motion.addEventListener('change', preference);
    return () => {
      stopped = true;
      clearTimeout(timeout);
      clearTimeout(hardStop);
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', escape);
      document.removeEventListener('visibilitychange', hide);
      motion.removeEventListener('change', preference);
    };
  }, [onDone]);

  const started = ms !== null;
  useLayoutEffect(() => {
    if (started) document.documentElement.removeAttribute('data-koma-opening-pending');
  }, [started]);
  if (ms === null) return null;
  const frame = openingFrame(ms);
  return (
    <div className="local-opening-cover" data-testid="local-opening" data-frame={frame.frame} onClick={onDone}
      style={{ '--opening-bg': p.bg, '--opening-cover': `${100 * (1 - frame.curtain)}%`,
        '--opening-ink': KOMA_LOCAL_OPENING.skip.foreground, '--opening-skip': p.ink,
        '--opening-border': KOMA_LOCAL_OPENING.skip.border,
      } as CSSProperties}>
      <div className="local-opening-scene" aria-hidden="true">
        <svg className="local-opening-stage" viewBox="0 0 360 800" focusable="false">
          <defs>
            <clipPath id={key+'paper'}><rect x="130" y="355" width="195" height={167*frame.paper+1} /></clipPath>
            <clipPath id={key+'print'}><rect x="151" y="378" width={153*frame.print} height="115" /></clipPath>
          </defs>
          <path d="M149 334h148l23 23v168h-20V365l-14-15H149Z" fill={p.pale} />
          <path d="M133 495h13m-13 14h12" stroke={p.edge} strokeOpacity=".57" strokeWidth="1" />
          <rect x={122+4*frame.press} y="502" width={15-4*frame.press} height="9" rx="3" fill={p.slot} />
          <rect x={123+4*frame.press} y="503" width={10-3*frame.press} height="4.5" rx="2.25" fill={p.mint} opacity={.45+.55*frame.press} />
          <path d="M144 349h160" stroke={p.mint} strokeOpacity=".6" strokeWidth="1" />
          <g clipPath={`url(#${key}paper)`}>
            <path d={ticketShape(frame.paper)} fill={p.ink} opacity=".12" transform="translate(4 4)" />
            <path d={ticketShape(frame.paper)} fill={p.paper} />
            <g clipPath={`url(#${key}print)`}>
              <image href={wordmark} x="154" y="394" width="146" height="43" preserveAspectRatio="xMidYMid meet" />
              <text x="227" y="452" textAnchor="middle" fill={p.ink} fontFamily="Inter, sans-serif" fontSize="11" fontWeight="750" letterSpacing="4">LOCAL</text>
              <path d="M158 478h137" stroke={p.edge} strokeWidth="1" strokeDasharray="3 4" />
            </g>
          </g>
          <rect x="132" y="351" width="189" height="7" rx="3.5" fill={p.slot} />
          <path d="M142 354.5h25" stroke={p.mint} opacity={.31+.69*frame.press} strokeWidth="2" strokeLinecap="round" />
          <image className="local-opening-sprite" href={sprite(LOCAL_OPENING_FRAMES[frame.frame]!)}
            x={frame.x} y={frame.y} width={frame.w} height={frame.w*112/108} />
        </svg>
      </div>
      {frame.curtain === 0 && <button type="button" className="local-opening-skip" onClick={(event) => { event.stopPropagation(); onDone(); }}>Pular abertura</button>}
    </div>
  );
}
