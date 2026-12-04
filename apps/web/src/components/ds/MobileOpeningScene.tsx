import { useId } from 'react';
import { coverV2, getOpeningV2, MOBILE_PIXELS } from '@koma-b2c/domain/prototype-local-opening-v2';
import { KOMA_OPENING_V2 } from '@koma-b2c/design-tokens/local-opening-v2';

type Theme = 'light' | 'dark';

export function MobileOpeningScene({ ms, width, height, theme, anchorX, anchorY, anchorWidth, isolated = false }:
{ ms: number; width: number; height: number; theme: Theme; anchorX?: number; anchorY?: number; anchorWidth?: number; isolated?: boolean }) {
  const key = useId().replace(/[^a-z0-9]/gi, '');
  const p = KOMA_OPENING_V2[theme];
  const f = getOpeningV2(ms,width,height,anchorX,anchorY,anchorWidth);
  const u = Math.min(Math.min(width,482)/360,height/650,1.20);
  const wordmark = theme === 'dark' ? '/brand/koma-wordmark-on-dark.svg' : '/brand/koma-wordmark-on-light.svg';
  const w = f.markW;
  const phase = 1-f.fold;
  const label = Math.max(0, 1-(ms-1970)/345);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false" style={{ display:'block' }}>
      <defs>
        <clipPath id={key+'opening'}><path d={coverV2(width,height,f.coverY,f.coverCurl)} /></clipPath>
        <clipPath id={key+'type'}><rect x={-w/2-1} y={-w*.22} width={w*f.markReveal+2} height={w*.54} /></clipPath>
      </defs>
      <g clipPath={isolated ? undefined : `url(#${key}opening)`}>
        <rect width={width} height={height} fill={p.bg} />
        <g transform={`translate(${f.ticketX} ${f.ticketY-19*phase*u}) scale(${u} ${u*(1-phase*.46)})`} opacity={f.foldOpacity}>
          <path d="M0 0H149L174 22V81L167 84L160 81L153 84L146 81L139 84L132 81L125 84L118 81L111 84L104 81L97 84L90 81L83 84L76 81L69 84L62 81L55 84L48 81L41 84L34 81L27 84L20 81L13 84L6 81L0 84Z" fill={p.fold} />
          <path d="M149 0L174 22H149Z" fill={p.mint} />
          <path d="M12 11H41" stroke={p.mint} strokeWidth="2" />
          <path d="M12 75H162" stroke={p.mint} strokeWidth="1" strokeDasharray="2 4" />
        </g>
        {ms < 2250 && <image className="mobile-opening__sprite" style={{imageRendering:"pixelated"}} data-sprite={MOBILE_PIXELS[f.frame]}
          href={`/brand/abertura/${MOBILE_PIXELS[f.frame]}.png`}
          x={Math.round(f.x-54*f.s)} y={Math.round(f.y-56*f.s)} width={108*f.s} height={112*f.s} />}
      </g>
      <g transform={`translate(${f.markX} ${f.markY})`} opacity={f.markOpacity} clipPath={`url(#${key}type)`}>
        <image data-wordmark href={wordmark} x={-w/2} y={-w*.1496} width={w} height={w*.2993} />
        {label > 0 && <text y={w*.23} textAnchor="middle" fill={theme === 'dark' ? p.mint : p.ink}
          fontFamily="Inter, system-ui, sans-serif" fontWeight={650} fontSize={10*u} letterSpacing={3*u} opacity={label}>LOCAL</text>}
      </g>
    </svg>
  );
}
