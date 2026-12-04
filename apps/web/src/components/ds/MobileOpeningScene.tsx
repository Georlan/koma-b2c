import { useId } from 'react';
import { SIGNATURE_ART as a } from '@koma-b2c/domain/prototype-local-opening-signature';
import { pixelSignatureFrame, PIXEL_SIGNATURE_FRAMES } from '@koma-b2c/domain/prototype-local-opening-pixel-signature';
import { KOMA_SIGNATURE } from '@koma-b2c/design-tokens/local-opening-signature';

export function MobileOpeningScene({ ms, width, height, theme, anchorX, anchorY, anchorWidth, revision = 4, isolated = false }:
{ ms:number; width:number; height:number; theme:'light'|'dark'; anchorX?:number; anchorY?:number; anchorWidth?:number; revision?:number; isolated?:boolean }) {
  const key=useId().replace(/[^a-z0-9]/gi,'');
  const p=KOMA_SIGNATURE[theme];
  const f=pixelSignatureFrame(ms,width,height,anchorX,anchorY,anchorWidth,revision);
  const spriteW=f.lockW;
  const wordmark=theme==='dark'?'/brand/koma-wordmark-on-dark.svg':'/brand/koma-wordmark-on-light.svg';
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false" style={{display:'block'}}>
      <defs>
        <clipPath id={key+'tuck'}><rect width={width} height={f.mascotClip}/></clipPath>
        <clipPath id={key+'brand'}><rect x={-spriteW/2-1} y={-spriteW*.24} width={spriteW*f.lockMask+2} height={spriteW*.54}/></clipPath>
      </defs>
      <rect data-opening-underlay width={width} height={height} opacity={isolated?1:f.cover} fill={p.bg}/>
      {f.mascot > 0 && <g clipPath={`url(#${key}tuck)`}>
        <image data-character="komandinha-pixel-original" href={`/brand/abertura/${PIXEL_SIGNATURE_FRAMES[f.frame]}.png`}
          x={Math.round(f.x-54*f.s)} y={Math.round(f.y-56*f.s)} width={f.s*108} height={f.s*112}
          style={{imageRendering:'pixelated'}} />
      </g>}
      <g transform={`translate(${f.paperX} ${f.paperY}) scale(${f.paperScale})`} opacity={f.paper}>
        <path d={a.ticket} fill={p.stock}/>
        <path d={a.ticketFold} fill={p.mint}/>
        <path d={a.ticketLine} stroke={p.edge} strokeWidth="1" strokeDasharray="2 4"/>
      </g>
      <g transform={`translate(${f.lockX} ${f.lockY})`} opacity={f.lockAlpha}>
        <g clipPath={`url(#${key}brand)`}>
          <image data-wordmark href={wordmark} x={-spriteW/2} y={-spriteW*.1496} width={spriteW} height={spriteW*.2993}/>
        </g>
        <text y={spriteW*.218} textAnchor="middle" fill={theme==='dark'?p.mint:p.ink}
          fontFamily="Inter, system-ui, sans-serif" fontWeight="750" fontSize="11" letterSpacing="3.7" opacity={f.localAlpha}>LOCAL</text>
      </g>
    </svg>
  );
}
