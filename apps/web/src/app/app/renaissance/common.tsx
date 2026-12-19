import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Bookmark, ChevronRight, X, ArrowLeft } from 'lucide-react';
import { useKomi, type Screen } from './context';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { Facade } from './Prints';

export function Heading({children, eyebrow, tools}: {children: ReactNode; eyebrow?: string; tools?: ReactNode}) {
  const {back} = useKomi();
  return <div className="kr-row kr-heading">
    <button className="kr-icon" aria-label="Voltar" onClick={back}><ArrowLeft/></button>
    <div>{eyebrow && <span className="kr-label">{eyebrow}</span>}<h1 className="kr-title">{children}</h1></div>
    {tools}
  </div>;
}
export function LinkRow({icon,children,to,onClick,detail}: {icon?: ReactNode;children:ReactNode;to?:Screen;onClick?:()=>void;detail?:string}) {
  const {go} = useKomi();
  return <button className="kr-row kr-linkrow" onClick={onClick ?? (()=>to && go(to))}>
    {icon}<span>{children}{detail && <small className="kr-muted">{detail}</small>}</span><ChevronRight size={18}/>
  </button>;
}
export function Save({store,stamp,visibleLabel}: {store: PrototypeRestaurant;stamp?:boolean;visibleLabel?:boolean}) {
  const {toggleSaved, saved} = useKomi();
  const selected = saved.includes(store.id);
  const [imprint,setImprint]=useState(0);
  function toggle(){
    const savedOK=toggleSaved(store.id);
    if(stamp && savedOK && !selected)setImprint(n=>n+1);
  }
  return <button className={visibleLabel ? "kr-btn secondary kr-save kr-ficha-save" : "kr-icon kr-save"} aria-pressed={selected} aria-label={(selected?'Remover ':'Salvar ')+store.name+' em Quero Provar'}
    data-stamp={stamp ? selected && imprint ? 'play':'idle':undefined} onClick={toggle}>
    <Bookmark key={selected ? 'saved-'+imprint:'unsaved'} size={21} fill={selected?'currentColor':'none'}/>
    {visibleLabel && (selected ? 'Salvo' : 'Quero Provar')}
  </button>;
}
export function StoreArt({store}: {store: PrototypeRestaurant}) {
  return <span className="kr-storeart" data-venue={store.id}>
    <Facade id={store.id}/>
  </span>;
}
export function Status({store}: {store: PrototypeRestaurant}) {
  const status = getStoreStatus(store);
  return <span className="kr-status" data-state={status}>{status==='pedidos'?'Aceita pedidos':status==='guia'?'Só no Guia':store.marketplace?.onlineOrdersPaused?'Pedidos pausados':'Fechado'}</span>;
}
export const SHEET_CHANGE = 'komi:qa-sheet-change';
export function Sheet({title, close, children, variant}: {title:string;close:()=>void;children:ReactNode;variant?:'above-dock'|'side'|'product'}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    const node = ref.current!;
    const changed = () => document.dispatchEvent(new Event(SHEET_CHANGE));
    node.showModal();
    changed();
    return ()=>{node.close();changed()};
  },[]);
  return <dialog ref={ref} className="kr-sheet" data-variant={variant} aria-label={title} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===e.currentTarget)close()}}>
    <div className="kr-page kr-stack">
      <div className="kr-row kr-spread"><h2>{title}</h2><button className="kr-icon" aria-label="Fechar" onClick={close}><X/></button></div>
      {children}
    </div>
  </dialog>;
}
