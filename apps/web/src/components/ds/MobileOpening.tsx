'use client';
import { useEffect, useState, type CSSProperties } from 'react';
import { OPENING_V2_MS, MOBILE_PIXELS, OPENING_V2_QUICK_MS, OPENING_V2_SEEN, openingV2Clock } from '@koma-b2c/domain/prototype-local-opening-v2';
import { KOMA_OPENING_V2 } from '@koma-b2c/design-tokens/local-opening-v2';
import { MobileOpeningScene } from './MobileOpeningScene';
import './mobile-opening.css';

function viewport() {
  const anchor = document.querySelector<HTMLImageElement>('.local-header .local-brand img')?.getBoundingClientRect();
  return {
    width: window.innerWidth, height: window.innerHeight,
    anchorX: anchor ? anchor.left+anchor.width/2 : 56,
    anchorY: anchor ? anchor.top+anchor.height/2 : 42,
    anchorWidth: anchor?.width || 74,
  };
}

export function MobileOpening({ theme, onDone }: { theme:'light'|'dark'; onDone:()=>void }) {
  const [frame,setFrame] = useState<{ms:number; size:ReturnType<typeof viewport>; quick:boolean} | null>(null);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if(reduced.matches || document.hidden) { onDone(); return; }
    let quick=false;
    try { quick=localStorage.getItem(OPENING_V2_SEEN)==='1'; localStorage.setItem(OPENING_V2_SEEN,'1'); } catch { /* Private browsing still supports the preview. */ }
    if (!quick) for (const name of MOBILE_PIXELS) { const img = new window.Image(); img.src = `/brand/abertura/${name}.png`; }
    const duration = quick ? OPENING_V2_QUICK_MS : OPENING_V2_MS;
    let size=viewport();
    let raf=0, dead=false;
    const related=document.querySelectorAll<HTMLElement>('.local-app > :not(script):not(.mobile-opening)');
    const previous=Array.from(related, (el)=>[el,el.inert] as const);
    previous.forEach(([el])=>{ el.inert=true; });
    document.documentElement.setAttribute('data-koma-opening-v2','');
    document.documentElement.removeAttribute('data-koma-opening-pending');
    const start=performance.now();
    setFrame({ms:openingV2Clock(0,quick),size,quick});
    function finish(){ if(!dead){dead=true;cancelAnimationFrame(raf);onDone();} }
    const timer=window.setTimeout(finish,duration+65);
    function tick(now:number){
      if(dead) return;
      if(now-start>=duration){finish();return;}
      setFrame({ms:openingV2Clock(now-start,quick),size,quick});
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
  const p=KOMA_OPENING_V2[theme];
  return (
    <div className="mobile-opening" role="dialog" aria-modal="true" aria-label="Abertura do KÔMA Local"
      data-testid="mobile-opening" data-opening-mode={frame?.quick ? 'quick' : 'full'}
      style={{'--koma-opening-button':p.skip,'--koma-opening-button-text':p.skipInk} as CSSProperties}>
      {frame && <MobileOpeningScene ms={frame.ms} {...frame.size} theme={theme} />}
      <button type="button" className="mobile-opening__skip" onClick={onDone}>Pular abertura</button>
    </div>
  );
}
