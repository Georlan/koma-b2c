import { useLayoutEffect, useRef, type ReactNode, type MutableRefObject } from 'react';
import { X } from 'lucide-react';
import { SHEET_CHANGE } from './common';
import './dish-morph.css';

export const DISH_MORPH_HISTORY = 'krDishMorph';
type Dismiss = () => void;
const duration = 300;
const easing = 'cubic-bezier(.16,.72,.3,1)';

type Stage = { node:HTMLElement; from:Keyframe; to:Keyframe; fade?:boolean; middle?:Keyframe };

function transform(source:DOMRect,target:DOMRect,uniform=false) {
  const scaleX=source.width/Math.max(target.width,1);
  const scaleY=source.height/Math.max(target.height,1);
  return `translate(${source.left-target.left}px,${source.top-target.top}px) scale(${uniform?scaleY:scaleX},${scaleY})`;
}

/** The restaurant remains mounted. Native dialog owns modality, and only its
 * isolated surface/photo/title move from their real menu coordinates. */
export function DishMorphDialog({title,anchor,photo,children,onClose,dismissRef}:{
  title:string;anchor:HTMLButtonElement;photo:ReactNode;children:ReactNode;
  onClose:Dismiss;dismissRef:MutableRefObject<Dismiss|undefined>;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const closeRef=useRef(onClose);
  closeRef.current=onClose;

  useLayoutEffect(()=>{
    const node=dialog.current!;
    const surface=node.querySelector<HTMLElement>('.kr-dish-morph-surface')!;
    const destinationPhoto=node.querySelector<HTMLElement>('.kr-dish-morph-photo')!;
    const destinationTitle=node.querySelector<HTMLElement>('.kr-dish-morph-title')!;
    const sourceRow=anchor.closest<HTMLElement>('.kr-menu-row')??anchor;
    const sourcePhoto=sourceRow.querySelector<HTMLElement>('.kr-menuitem-art')??sourceRow;
    const sourceTitle=sourceRow.querySelector<HTMLElement>('.kr-menuitem-copy strong')??anchor;
    const fades=Array.from(node.querySelectorAll<HTMLElement>('[data-morph-fade]'));
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const initialUrl=location.href;
    const initialScroll=window.scrollY;
    const marker=title;
    const changed=()=>document.dispatchEvent(new Event(SHEET_CHANGE));
    let running:Animation[]=[];
    let closing=false,dead=false,finished=false,needsPop=false;

    // A same-address history entry lets browser Back dismiss the modal first.
    // The underlying store keeps its exact scroll and filter state.
    if(history.state?.[DISH_MORPH_HISTORY]!==marker) {
      const previous={...history.state,krScroll:initialScroll};
      history.replaceState(previous,'');
      history.pushState({...previous,krDepth:(previous.krDepth??0)+1,[DISH_MORPH_HISTORY]:marker},'');
    }

    node.dataset.phase='opening';
    node.showModal();
    closeButton.current?.focus({preventScroll:true});
    changed();

    function stages():Stage[]{
      const final={transform:'none'};
      const thumb=sourcePhoto.getBoundingClientRect(), photoRect=destinationPhoto.getBoundingClientRect();
      const fromTitle=sourceTitle.getBoundingClientRect(), titleRect=destinationTitle.getBoundingClientRect();
      // Once the miniature grows across the title's old horizontal column,
      // steer headline below its moving lower edge instead of through the food.
      const midTitleTop=Math.max(titleRect.top,(thumb.bottom+photoRect.bottom)/2+6);
      const midTitleScale=(1+fromTitle.height/Math.max(titleRect.height,1))/2;
      const midTitle={transform:`translate(${(fromTitle.left-titleRect.left)/2}px,${midTitleTop-titleRect.top}px) scale(${midTitleScale})`,offset:.5};
      return [
        {node:surface,from:{transform:transform(sourceRow.getBoundingClientRect(),surface.getBoundingClientRect()),borderRadius:'10px'},to:{...final,borderRadius:'20px'}},
        {node:destinationPhoto,from:{transform:transform(sourcePhoto.getBoundingClientRect(),destinationPhoto.getBoundingClientRect()),borderRadius:'10px'},to:{...final,borderRadius:'19px 19px 0 0'}},
        {node:destinationTitle,from:{transform:transform(fromTitle,titleRect,true)},to:final,middle:midTitle},
        ...fades.map(element=>({node:element,from:{opacity:0},to:{opacity:1},fade:true})),
      ];
    }
    function completeOpen(){
      if(!dead&&!closing){node.dataset.phase='open';running=[];}
    }
    function returnFocus(){
      requestAnimationFrame(()=>{
        const target=anchor.isConnected?anchor:sourceRow.querySelector<HTMLButtonElement>('.kr-menuitem');
        target?.focus({preventScroll:true});
      });
    }
    function finish(){
      if(dead||finished)return;
      finished=true;
      if(node.open)node.close();
      changed();
      if(needsPop&&location.href===initialUrl&&history.state?.[DISH_MORPH_HISTORY]===marker){
        // Wait for popstate so the owner cannot re-open a second history entry
        // while the first one is still being removed.
        history.back();
        return;
      }
      closeRef.current();
      returnFocus();
    }
    function dismiss(fromHistory=false){
      if(closing)return;
      closing=true;
      needsPop=!fromHistory;
      node.dataset.phase='closing';
      if(media.matches||typeof surface.animate!=='function'){finish();return;}
      const current=running.length?new Map(stages().map(({node:element})=>{
        const styles=getComputedStyle(element);
        return [element,{transform:styles.transform,opacity:styles.opacity,borderRadius:styles.borderRadius}];
      })):undefined;
      running.forEach(animation=>animation.cancel());running=[];
      for(const stage of stages()){
        const start=current?.get(stage.node)??stage.to;
        const keys=stage.fade?[start,{...stage.from,offset:.28},stage.from]:stage.middle&&!current?[start,stage.middle,stage.from]:[start,stage.from];
        running.push(stage.node.animate(keys,{
          duration:240,easing:stage.fade?'ease-out':'cubic-bezier(.4,0,.2,1)',fill:'both',
        }));
      }
      void Promise.allSettled(running.map(animation=>animation.finished)).then(finish);
    }
    dismissRef.current=()=>dismiss();
    function pop(){
      if(location.href!==initialUrl)return;
      if(finished){closeRef.current();returnFocus();return;}
      if(history.state?.[DISH_MORPH_HISTORY]!==marker)dismiss(true);
    }
    window.addEventListener('popstate',pop);

    if(media.matches||typeof surface.animate!=='function')completeOpen();
    else{
      for(const stage of stages()){
        running.push(stage.node.animate(stage.fade?[stage.from,{...stage.from,offset:.65},stage.to]:stage.middle?[stage.from,stage.middle,stage.to]:[stage.from,stage.to],{
          duration,easing:stage.fade?'ease-out':easing,
        }));
      }
      void Promise.allSettled(running.map(animation=>animation.finished)).then(completeOpen);
    }
    return ()=>{
      dead=true;
      dismissRef.current=undefined;
      window.removeEventListener('popstate',pop);
      running.forEach(animation=>animation.cancel());
      if(node.open)node.close();
      changed();
    };
  },[anchor,dismissRef,title]);

  return <dialog ref={dialog} className="kr-dish-morph" aria-label={title}
    onClickCapture={event=>{if(event.currentTarget.dataset.phase==='closing'){event.preventDefault();event.stopPropagation();}}}
    onCancel={event=>{event.preventDefault();dismissRef.current?.()}}
    onClick={event=>{if(event.target===event.currentTarget)dismissRef.current?.()}}>
    <div className="kr-dish-morph-surface" aria-hidden="true"/>
    <div className="kr-dish-morph-panel">
      <header className="kr-dish-morph-header">
        <div className="kr-dish-morph-photo" aria-hidden="true">{photo}</div>
        <h2 className="kr-dish-morph-title">{title}</h2>
        <button ref={closeButton} type="button" className="kr-icon kr-dish-morph-close" aria-label="Fechar" data-morph-fade onClick={()=>dismissRef.current?.()}><X size={22}/></button>
      </header>
      <div className="kr-dish-morph-body" data-morph-fade>{children}</div>
    </div>
  </dialog>;
}
