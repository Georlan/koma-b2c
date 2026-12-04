import { useId } from 'react';
import { coverV2, getOpeningV2, MOBILE_MASCOT as art } from '@koma-b2c/domain/prototype-local-opening-v2';
import { KOMA_OPENING_V2 } from '@koma-b2c/design-tokens/local-opening-v2';

type Theme = 'light' | 'dark';

export function MobileOpeningScene({ ms, width, height, theme, anchorX, anchorY, anchorWidth, revision = 5, isolated = false }:
{ ms: number; width: number; height: number; theme: Theme; anchorX?: number; anchorY?: number; anchorWidth?: number; revision?: number; isolated?: boolean }) {
  const key = useId().replace(/[^a-z0-9]/gi, '');
  const p = KOMA_OPENING_V2[theme];
  const f = getOpeningV2(ms,width,height,anchorX,anchorY,anchorWidth,revision);
  const u = Math.min(width/360,height/680,1.18);
  const wordmark = theme === 'dark' ? '/brand/koma-wordmark-on-dark.svg' : '/brand/koma-wordmark-on-light.svg';
  const w = f.markW;
  const fw = (126+111*f.fold)*u;
  const fx = width/2-fw/2;
  const fy = height*.478+66*u;
  const phase = revision >= 4 ? 1-f.fold : 0;
  const facetTransform = `translate(${fx + phase*40*u} ${fy - phase*45*u}) rotate(${-phase*24} ${fw*.8} 0) scale(1 ${1-phase*.71})`;
  const label = Math.max(0, 1-(ms-2030)/460);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false" style={{ display:'block' }}>
      <defs>
        <clipPath id={key+'opening'}><path d={coverV2(width,height,f.coverY,f.coverCurl,revision)} /></clipPath>
        <clipPath id={key+'type'}><rect x={-w/2-1} y={-w*.22} width={w*f.markReveal+2} height={w*.54} /></clipPath>
      </defs>
      <g clipPath={isolated ? undefined : `url(#${key}opening)`}>
        <rect width={width} height={height} fill={p.bg} />
        <g transform={facetTransform} opacity={f.foldOpacity}>
          {revision === 1
            ? <rect width={fw} height={82*u} fill={p.fold} rx={14*u} />
            : <>
                <path d={`M0 ${8*u} Q0 0 ${9*u} 0 H${fw-34*u} L${fw} ${25*u} V${75*u} Q${fw} ${82*u} ${fw-8*u} ${82*u} H${9*u} Q0 ${82*u} 0 ${74*u} Z`} fill={p.fold} />
                <path d={`M${fw-34*u} 0 L${fw} ${25*u} H${fw-28*u} Q${fw-34*u} ${25*u} ${fw-34*u} ${19*u}Z`} fill={p.mint} />
              </>}
        </g>
        <g transform={`translate(${f.x} ${f.y}) rotate(${f.tilt}) scale(${f.s} ${f.s*f.bodySquash})`}
          fill="none" stroke={p.ink} strokeLinecap="round" strokeLinejoin="round">
          <path d={art.leftArm} strokeWidth={5} />
          <path d={art.body} fill={p.paper} strokeWidth={4.75} paintOrder="fill stroke" />
          <path d={art.fold} fill={p.mint} stroke="none" />
          <path d={art.foldSeam} strokeWidth={4.1} />
          <path d={art.mouth} strokeWidth={3.55} />
          <path d={art.lines} stroke={p.mint} strokeWidth={4} />
          <ellipse cx={-18} cy={-7} rx={4.3} ry={Math.max(.65,(revision >= 4 ? 5.15 : 6)*f.blink)} fill={p.ink} stroke="none" />
          <ellipse cx={22} cy={-7} rx={4.3} ry={Math.max(.65,6*f.blink)} fill={p.ink} stroke="none" />
          <path d={art.leftHand} fill={p.paper} strokeWidth={4.4} />
          <g transform={`rotate(${f.wave} 48 19)`}>
            <path d={art.rightArm} strokeWidth={5} />
            <path d={art.rightHand} fill={p.paper} strokeWidth={4.4} />
          </g>
        </g>
      </g>
      <g transform={`translate(${f.markX} ${f.markY})`} opacity={f.markOpacity} clipPath={`url(#${key}type)`}>
        <image href={wordmark} x={-w/2} y={-w*.1496} width={w} height={w*.2993} />
        {label > 0 && <text y={w*.235} textAnchor="middle" fill={theme === 'dark' ? p.mint : p.ink}
          fontFamily="Inter, system-ui, sans-serif" fontWeight={650} fontSize={11*u} letterSpacing={3.3*u} opacity={label}>LOCAL</text>}
      </g>
    </svg>
  );
}
