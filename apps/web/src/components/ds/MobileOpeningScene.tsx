import { useId } from 'react';
import { signatureFrame, signatureMouth, SIGNATURE_ART as a } from '@koma-b2c/domain/prototype-local-opening-signature';
import { KOMA_SIGNATURE } from '@koma-b2c/design-tokens/local-opening-signature';

export function MobileOpeningScene({ ms, width, height, theme, anchorX, anchorY, anchorWidth, revision = 10, isolated = false }:
{ ms:number; width:number; height:number; theme:'light'|'dark'; anchorX?:number; anchorY?:number; anchorWidth?:number; revision?:number; isolated?:boolean }) {
  const key=useId().replace(/[^a-z0-9]/gi,'');
  const p=KOMA_SIGNATURE[theme];
  const f=signatureFrame(ms,width,height,anchorX,anchorY,anchorWidth,revision);
  const spriteW=f.lockW;
  const wordmark=theme==='dark'?'/brand/koma-wordmark-on-dark.svg':'/brand/koma-wordmark-on-light.svg';
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false" style={{display:'block'}}>
      <defs>
        <clipPath id={key+'tuck'}><rect width={width} height={f.mascotClip}/></clipPath>
        <clipPath id={key+'brand'}><rect x={-spriteW/2-1} y={-spriteW*.24} width={spriteW*f.lockMask+2} height={spriteW*.54}/></clipPath>
      </defs>
      <rect data-opening-underlay width={width} height={height} opacity={isolated?1:f.cover} fill={p.bg}/>
      <g clipPath={`url(#${key}tuck)`}>
      <g opacity={f.mascot} transform={`translate(${f.x} ${f.y}) rotate(${f.tilt}) scale(${f.s})`}
        stroke={p.ink} strokeWidth={4.85} strokeLinejoin="round" strokeLinecap="round" fill="none" data-character="komandinha-mobile-signature">
        <g transform={`rotate(${f.lift} -45 21)`}>
          <path d={a.leftArm}/>
          <path d={a.leftHand} fill={p.paper}/>
        </g>
        <path d={a.body} fill={p.paper}/>
        <path d={a.fold} fill={p.mint} stroke="none"/>
        <path d={a.seam}/>
        {revision>=7 && <g fill={p.coral} stroke="none" opacity=".92"><ellipse cx="-27" cy="12" rx="6.8" ry="3.6"/><ellipse cx="32" cy="11" rx="6.3" ry="3.5"/></g>}
        <g transform={`translate(${f.eyeX} -8) scale(1 ${f.blink}) translate(0 8)`}>
          <path d={a.wink} strokeWidth="5.4"/>
          <path d="M20 -14V-4" strokeWidth="6.2"/>
        </g>
        <path d={signatureMouth(f.smile)} strokeWidth="5.6"/>
        <path d={a.lines} stroke={p.mint} strokeWidth="4.9"/>
        <g transform={`rotate(${f.arm} 49 18)`}>
          <path d={a.rightArm}/>
          <path d={a.rightHand} fill={p.paper}/>
        </g>
      </g>
      </g>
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
