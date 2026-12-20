import { useEffect, useReducer, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import { TABLE_PRINT } from '@koma-b2c/design-tokens/table-print';
import { startRound, tableMenu, tableRound, tableView, type Plate } from '@koma-b2c/domain/table-for-two';
import { formatMoney } from '@/components/ds/formatMoney';
import { useKomi } from './context';
import { LinkRow, Sheet } from './common';
import { LunchPrint } from './Prints';
import './table.css';

export function TablePrint(){
  return <svg className="kr-duet" viewBox="0 0 180 112" aria-hidden>
    {TABLE_PRINT.map(([color,d],i)=><path key={i} d={d} fill={color==='ink'?'currentColor':
      color==='accent'?'var(--koma-r-orange)':'var(--koma-r-bg)'}/>)}
  </svg>;
}

export function platePrice(plate:Plate){
  return (plate.adjustable?'A partir de ':'')+formatMoney(plate.priceCents);
}

export function TableInvite(){
  const {catalog,city,go}=useKomi();
  const [choosing,setChoosing]=useState(false);
  const quickDishes=tableMenu(catalog,city);
  if(!quickDishes.length)return null;
  return <>
    <button className="kr-table-invite" onClick={()=>setChoosing(true)}>
      <TablePrint/><strong>O que comer?</strong><small>{quickDishes.length>1?'Só eu ou a dois':'Prato de hoje'}</small><ArrowRight size={18}/>
    </button>
    {choosing && <Sheet title="O que comer?" close={()=>setChoosing(false)}>
      {quickDishes.map(plate=><LinkRow key={plate.key}
        detail={plate.store.name+' · '+platePrice(plate)}
        onClick={()=>{setChoosing(false);go('dish',plate.store.id,plate.dish.id);}}>{plate.dish.name}</LinkRow>)}
      {quickDishes.length>1 && <button className="kr-pair" onClick={()=>{setChoosing(false);go('mesa')}}>
        <TablePrint/>Escolher a dois <ArrowRight size={19}/>
      </button>}
    </Sheet>}
  </>;
}

export function Table(){
  const {city,catalog,go}=useKomi();
  const menu=tableMenu(catalog,city);
  const [round,move]=useReducer(tableRound,startRound);
  const {plates,picks,pass,result,second,title,caption,action}=tableView(round,menu);
  const heading=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    heading.current?.focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  },[round.step]);
  if(menu.length<2) return <div className="kr-page kr-stack">
    <h1 className="kr-title">Mesa a dois</h1>
    <p>Faltam opções em {city}. A rodada precisa de dois pratos disponíveis.</p>
    <button className="kr-btn" onClick={()=>go('home')}>Ver restaurantes</button>
  </div>;

  return <div className="kr-table kr-page" data-step={round.step}>
    <div className="kr-table-intro">
      <div>
        <span className="kr-label">Mesa a dois{!result&&!pass && ' · Pessoa '+(second?2:1)}</span>
        <h1 className="kr-title" ref={heading} tabIndex={-1}>{title}</h1>
        <p className="kr-muted">{caption}</p>
      </div>
      <TablePrint/>
    </div>
    {plates.length>0 && <div className="kr-plates" key={round.step}>
      {plates.map(plate=>{
        const {key,store,dish}=plate;
        const selected=picks.includes(key);
        return <button className="kr-plate" key={key}
          aria-pressed={result?undefined:selected}
          onClick={()=>result?go('dish',store.id,dish.id):move({type:'pick',key})}>
          <span className="kr-plate-art">
            {dish.imageUrl?<img src={dish.imageUrl} alt=""/>:<LunchPrint/>}
            {!result && <span>{selected&&<Check size={19} strokeWidth={3}/>}</span>}
          </span>
          <span className="kr-plate-info">
            {result && <small>{store.name}</small>}
            <strong>{dish.name}</strong>
            <span>{platePrice(plate)}</span>
          </span>
          {result && <ArrowRight size={19}/>}
        </button>;
      })}
    </div>}
    <div className="kr-table-foot">
      <button className={'kr-btn'+(result&&plates.length?' secondary':'')}
        disabled={!pass&&!result&&!picks.length} onClick={()=>move({type:result?'restart':'next'})}>
        {result&&<RotateCcw size={17}/>}{action}
        {!pass&&!result&&!!picks.length && <b>{picks.length}</b>}
        {!result&&<ArrowRight size={18}/>}
      </button>
    </div>
  </div>;
}
