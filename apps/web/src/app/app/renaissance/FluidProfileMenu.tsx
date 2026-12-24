import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { X, ChevronRight } from 'lucide-react';
import { SHEET_CHANGE } from './common';
import './fluid-profile-menu.css';

export interface FluidProfileItem {
  id: string;
  label: string;
  icon: ReactNode;
  action: () => void;
}

/** The dialog is in the browser top layer, while its geometry follows the
 * original avatar. The home grid, scrolling and shortcuts never reflow. */
export function FluidProfileMenu({ anchor, items, onClose }: {
  anchor: RefObject<HTMLButtonElement|null>;
  items: readonly FluidProfileItem[];
  onClose: () => void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [position,setPosition]=useState({top:8,left:8});
  const [phase,setPhase]=useState<'opening'|'open'|'closing'>('opening');
  const closing=useRef(false);
  const timer=useRef<number|undefined>(undefined);
  const reduce=useRef(false);
  useLayoutEffect(()=>{
    const node=dialog.current!;
    const place=()=>{
      const rect=anchor.current?.getBoundingClientRect();
      if(rect) setPosition({top:Math.max(0,rect.top),left:Math.min(rect.left,Math.max(0,innerWidth-252))});
    };
    place();
    reduce.current=matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.showModal();
    document.dispatchEvent(new Event(SHEET_CHANGE));
    let second=0;
    const first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>{if(!closing.current)setPhase('open')})});
    if(reduce.current)setPhase('open');
    window.addEventListener('resize',place);
    return ()=>{
      cancelAnimationFrame(first);cancelAnimationFrame(second);
      if(timer.current!==undefined)clearTimeout(timer.current);
      window.removeEventListener('resize',place);
      if(node.open)node.close();
      document.dispatchEvent(new Event(SHEET_CHANGE));
    };
  },[anchor]);

  function finish(action?:()=>void) {
    if(closing.current)return;
    closing.current=true;
    setPhase('closing');
    const complete=()=>{
      if(dialog.current?.open)dialog.current.close();
      document.dispatchEvent(new Event(SHEET_CHANGE));
      onClose();
      if(action)action();
      else requestAnimationFrame(()=>anchor.current?.focus({preventScroll:true}));
    };
    if(reduce.current||phase==='opening')complete();
    else timer.current=window.setTimeout(complete,210);
  }

  return <dialog ref={dialog} className="ki-fluid-profile" aria-label="Menu do perfil"
    style={{top:position.top,left:position.left}}
    onCancel={event=>{event.preventDefault();finish();}}
    onClick={event=>{if(event.target===event.currentTarget)finish();}}
    onKeyDown={event=>{
      if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key)||closing.current)return;
      const options=Array.from(dialog.current?.querySelectorAll<HTMLButtonElement>('[data-profile-menu-item]')??[]);
      if(!options.length)return;
      const index=options.indexOf(document.activeElement as HTMLButtonElement);
      const next=event.key==='Home'?0:event.key==='End'?options.length-1:
        event.key==='ArrowDown'?(index+1)%options.length:index<=0?options.length-1:index-1;
      event.preventDefault();options[next]?.focus({preventScroll:true});
    }}>
    <div className="ki-fluid-capsule" data-phase={phase}>
      <div className="ki-fluid-head">
        <button type="button" className="ki-fluid-close" aria-label="Fechar menu do perfil" onClick={()=>finish()} autoFocus><X size={21}/></button>
        <span>Minha conta</span>
      </div>
      <div className="ki-fluid-items">
        {items.map((item,index)=><button key={item.id} type="button" data-profile-menu-item
          style={{'--ki-fluid-i':index} as CSSProperties} className="ki-fluid-item"
          tabIndex={phase==='closing'?-1:0} onClick={()=>finish(item.action)}>
          <span className="ki-fluid-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span><ChevronRight className="ki-fluid-chevron" size={15} aria-hidden="true"/>
        </button>)}
      </div>
    </div>
  </dialog>;
}
