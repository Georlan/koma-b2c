'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { SIGNATURE_MS, SIGNATURE_QUICK_MS, signatureClock, signatureFrame } from '@koma-b2c/domain/prototype-local-opening-signature';
import { PIXEL_SIGNATURE_FRAMES, PIXEL_SIGNATURE_SEEN } from '@koma-b2c/domain/prototype-local-opening-pixel-signature';
import { MobileOpeningScene } from './MobileOpeningScene';
import './mobile-opening.css';

function viewport() {
  const anchor = document.querySelector('.local-header .komi-wordmark')?.getBoundingClientRect();
  return {
    width: window.innerWidth, height: window.innerHeight,
    anchorX: anchor ? anchor.left+anchor.width/2 : 56,
    anchorY: anchor ? anchor.top+anchor.height/2 : 42,
    anchorWidth: anchor?.width || 74,
  };
}

export function MobileOpening({ theme, onDone }: { theme:'light'|'dark'; onDone:()=>void }) {
  const [frame,setFrame] = useState<{ms:number; size:ReturnType<typeof viewport>; quick:boolean} | null>(null);
  // Effect replay must keep the opening selected for this visit after storage is updated.
  const openingMode = useRef<boolean | null>(null);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if(reduced.matches || document.hidden) { onDone(); return; }
    if (openingMode.current === null) {
      openingMode.current = false;
      try {
        openingMode.current = localStorage.getItem(PIXEL_SIGNATURE_SEEN) === '1';
        localStorage.setItem(PIXEL_SIGNATURE_SEEN, '1');
      } catch { /* Private browsing still supports the preview. */ }
    }
    const quick = openingMode.current;
    if(!quick) for(const name of PIXEL_SIGNATURE_FRAMES) { const frame = new window.Image(); frame.src = `/brand/abertura/${name}.png`; }
    const duration = quick ? SIGNATURE_QUICK_MS : SIGNATURE_MS;
    let size=viewport();
    let raf=0, dead=false;
    const related=document.querySelectorAll<HTMLElement>('.local-app > :not(script):not(.mobile-opening)');
    const previous=Array.from(related, (el)=>[el,el.inert] as const);
    previous.forEach(([el])=>{ el.inert=true; });
    document.documentElement.setAttribute('data-koma-opening-v2','');
    document.documentElement.removeAttribute('data-koma-opening-pending');
    const start=performance.now();
    setFrame({ms:signatureClock(0,quick),size,quick});
    function finish(){ if(!dead){dead=true;cancelAnimationFrame(raf);onDone();} }
    const timer=window.setTimeout(finish,duration+65);
    function tick(now:number){
      if(dead) return;
      if(now-start>=duration){finish();return;}
      setFrame({ms:signatureClock(now-start,quick),size,quick});
      raf=requestAnimationFrame(tick);
    }
    const resize=()=>{size=viewport();};
    const key=(e:KeyboardEvent)=>{ if(e.key==='Escape') finish(); };
    const hidden=()=>{ if(document.hidden) finish(); };
    const changed=()=>{ if(reduced.matches) finish(); };
    raf=requestAnimationFrame(tick);
    window.addEventListener('keydown',key);
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',hidden);
    reduced.addEventListener('change',changed);
    return ()=>{
      dead=true;
      clearTimeout(timer); cancelAnimationFrame(raf);
      previous.forEach(([el,inert])=>{el.inert=inert;});
      document.documentElement.removeAttribute('data-koma-opening-v2');
      window.removeEventListener('keydown',key);
      window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',hidden);
      reduced.removeEventListener('change',changed);
    };
  },[onDone]);
  const canSkip = !frame || signatureFrame(frame.ms, frame.size.width, frame.size.height).skip === 1;
  return (
    <div className="mobile-opening" role="dialog" aria-modal="true" aria-label="Abertura do KÔMI"
      data-testid="mobile-opening" data-opening-mode={frame?.quick ? 'quick' : 'full'}
      onPointerDown={frame?.quick ? onDone : undefined}
      style={{'--koma-opening-button':'var(--koma-action-bg)','--koma-opening-button-text':'var(--koma-action-text)'} as CSSProperties}>
      {frame && <MobileOpeningScene ms={frame.ms} {...frame.size} theme={theme} />}
      {canSkip && <button type="button" className="mobile-opening__skip" onClick={onDone}>Pular abertura</button>}
    </div>
  );
}
