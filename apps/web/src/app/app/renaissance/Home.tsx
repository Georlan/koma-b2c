import { useState, useEffect, useRef } from 'react';
import { ArrowUpRight, ArrowRight, Search, Map, Play, Bookmark, Star, BookOpen, ChevronRight, ReceiptText, ShoppingBag } from 'lucide-react';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { getStoreStatus, hasVerifiedCatalogRating } from '@koma-b2c/domain/prototype-explore';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { campaignSwipeDirection, campaignIndex } from '@koma-b2c/domain/prototype-home-carousel';
import { homeDiscover } from '@koma-b2c/domain/prototype-home-discovery';
import { discoveryFeed } from '@koma-b2c/domain/discovery-feed';
import { useKomi, useSession } from './context';
import { LinkRow, Save, Sheet, Status, StoreArt } from './common';
import { formatMoney } from '@/components/ds/formatMoney';
import { Horizon, PosterType } from './Prints';
import { titles } from './storage';
import { tableMenu } from '@koma-b2c/domain/table-for-two';
import { platePrice, TablePrint } from './Table';
import './home.css';

function Cover({minute}:{minute:number|null}){
  const {go,catalog,city,discovery,saved} = useKomi();
  const {data} = useSession();
  const picks=homeDiscover(catalog,{city,minute,preferences:data.preferences,exclude:[],saved});
  const reels=discoveryFeed(catalog,city,discovery.blocked);
  const focus = picks?.items[0]?.store;
  const [selected,setSelected]=useState<string|undefined>(()=>history.state?.krPoster);
  const drag=useRef<{x:number;y:number} | null>(null);
  const swiped=useRef(false);
  const first=reels.find(r=>r.restaurantId===focus?.id);
  const sequence=first?[first,...reels.filter(r=>r!==first)]:reels;
  const index=Math.max(0,sequence.findIndex(r=>r.id===selected));
  const feature=sequence[index];
  function turn(delta:number){
    if(sequence.length<2)return;
    const id=sequence[campaignIndex(index,delta,sequence.length)].id;
    history.replaceState({...history.state,krPoster:id},'');
    setSelected(id);
  }
  const regional=feature?.id==='raiz';
  const lime=feature?.id==='lima';
  const word = regional || !feature?'TERRA':lime?'LIMÃO':'CHAPA';
  const prep = regional || !feature?'Da':lime?'Com':'Na';
  return <div className="kr-poster" role="region" aria-label="Cartazes da cozinha" onKeyDown={e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
  }}>
    <button className="kr-cover" data-theme={word}
    onPointerDown={e=>{
      if(!e.isPrimary||e.button!==0)return;
      swiped.current=false;drag.current={x:e.clientX,y:e.clientY};
      e.currentTarget.setPointerCapture(e.pointerId);
    }}
    onPointerCancel={()=>{drag.current=null}}
    onPointerUp={e=>{
      if(!drag.current||!e.isPrimary)return;
      const dx=e.clientX-drag.current.x, dy=e.clientY-drag.current.y;
      drag.current=null;
      const direction=campaignSwipeDirection(dx,dy);
      if(direction){
        swiped.current=true;
        turn(direction);
      }
    }}
    onClick={e=>{
      if(swiped.current&&e.detail){swiped.current=false;return}
      if(feature)go('explore',feature.id);else go('collections');
    }}>
    <Horizon/>
    <img key={word} draggable={false} alt="" fetchPriority="high" src={!feature||regional?'/images/sabores-da-terra-recorte.webp':lime?'/images/drink-combo.jpg':'/images/koma-campanha-burger.webp'}/>
    <span key={prep} className="kr-cover-text">
      <i>{prep}<b className="kr-read"> {word.toLocaleLowerCase("pt-BR")}</b></i>
      <PosterType word={word}/>
      <span>{feature?<Play size={14} fill="currentColor"/>:<ArrowRight size={16}/>}{feature?'Ver vídeo':'Coleções'}</span>
    </span>
    </button>
    {sequence.length>1&&<button className="kr-next-print" onClick={()=>turn(1)}
      aria-label={'Próximo cartaz, '+(index+1)+' / '+sequence.length}>
      <span aria-live="polite"><b className="kr-read">{feature.title} </b>{index+1} / {sequence.length}<ChevronRight size={15}/></span>
    </button>}
  </div>;
}

function Venue({store}:{store:PrototypeRestaurant}){
  const {go} = useKomi();
  return <div className="kr-venue">
    <button onClick={()=>go('store',store.id)}>
      <StoreArt store={store}/>
      <span className="kr-venue-details">
        <strong>{store.name}</strong>
        <span>{store.category} · {store.neighborhood}</span>
        <span><Status store={store}/>{hasVerifiedCatalogRating(store)&& <span className="kr-rating"><Star fill="currentColor" size={13}/>{store.verifiedRating.toFixed(1).replace('.',',')} <span>({store.verifiedCount})</span></span>}</span>
      </span>
    </button>
    <Save store={store}/>
  </div>;
}

export function Home(){
  const {city,go,catalog,saved,identity}=useKomi();
  const {data,cart} = useSession();
  const [minute,setMinute] = useState(()=>localEditorialMinute(new Date()));
  useEffect(()=>{const timer=setInterval(()=>setMinute(localEditorialMinute(new Date())),60000);return ()=>clearInterval(timer)},[]);
  const [choosing,setChoosing]=useState(false);
  const local=catalog.filter(s=>s.city===city);
  const active=data.tickets.find(t=>!['cancelled','complete'].includes(t.state));
  const canOrder=local.some(s=>getStoreStatus(s)==='pedidos');
  const latest=data.personal ? identity.entries[0] : undefined;
  const dishes = local.flatMap(s=>s.menu.filter(d=>d.imageUrl && d.available!==false).map(d=>({dish:d,store:s})));
  const quickDishes = tableMenu(catalog,city);
  return <div className={cart.totalCount?"kr-bagged":undefined}><div className="kr-page kr-home" data-scroll-page={cart.totalCount>0?true:undefined}>
    <div className="kr-row kr-home-search">
      <button onClick={()=>go('search')}><Search size={20}/>Prato ou restaurante</button>
      <button className="kr-icon" onClick={()=>go('map')} aria-label="Abrir mapa"><Map size={21}/></button>
    </div>
    {active && <button className="kr-active" onClick={()=>go('orders',active.order.order_id)}><ReceiptText size={18}/><span>{titles[active.state]} · Simulação</span><ChevronRight size={16}/></button>}
    <Cover key={city} minute={minute}/>
    {quickDishes.length > 0 && <button className="kr-table-invite" onClick={()=>setChoosing(true)}>
      <TablePrint/><strong>O que comer?</strong><small>{quickDishes.length>1?'Só eu ou a dois':'Prato de hoje'}</small><ArrowRight size={18}/>
    </button>}
    {choosing && <Sheet title="O que comer?" close={()=>setChoosing(false)}>
      {quickDishes.map(plate=><LinkRow key={plate.key}
        detail={plate.store.name+' · '+platePrice(plate)}
        onClick={()=>{setChoosing(false);go('dish',plate.store.id,plate.dish.id);}}>{plate.dish.name}</LinkRow>)}
      {quickDishes.length>1 && <button className="kr-pair" onClick={()=>{setChoosing(false);go('mesa')}}>
        <TablePrint/>Escolher a dois <ArrowRight size={19}/>
      </button>}
    </Sheet>}
    {local.length>0 ? <section className="kr-places">
      <div className="kr-row kr-spread">
        <h1>{canOrder?'Por aqui':'Guia da cidade'}</h1>
        <button className="kr-textlink" onClick={()=>go('guide')}>Ver Guia <ArrowUpRight size={16}/></button>
      </div>
      {local.map(store=><Venue key={store.id} store={store}/>)}
    </section> : <section className="kr-stack kr-nocity">
      <div className="kr-row"><img src="/brand/abertura/wave-01@4x.png" alt="Komandinha"/><h1>{city}</h1></div>
      <p>Ainda não temos restaurantes aqui. Que tal indicar o primeiro?</p>
      <button className="kr-btn" onClick={()=>go('collections')}>Explorar a região <ArrowRight size={18}/></button>
      <button className="kr-textlink" onClick={()=>go('claim')}>Indicar um restaurante <ArrowUpRight size={16}/></button>
    </section>}
    {latest ? <button className="kr-resume" onClick={()=>go('journal')}>
      <BookOpen size={24}/><span><small>No seu Diário</small>{latest.dishName || latest.restaurantName || 'Sua última visita'}</span><ArrowRight size={19}/>
    </button>:dishes.length>0 && <section className="kr-dishes">
      <h2>No cardápio</h2>
      <div>{dishes.map(({dish:d,store:s})=><button key={d.id} onClick={()=>go('dish',s.id,d.id)}>
        <img src={d.imageUrl} loading="lazy" alt=""/><strong>{d.name}</strong>
        <span>{d.sizes?.length?'A partir de ':''}{formatMoney(d.priceCents)}</span>
      </button>)}</div>
    </section>}
    {saved.length>0 ? <button className="kr-resume" onClick={()=>go('saved')}><Bookmark size={22}/><span>Quero Provar · {saved.length}</span><ArrowRight size={19}/></button> : local.length>0 && <button className="kr-resume" onClick={()=>go('collections')}>
      <BookOpen size={23}/><span>Roteiros e coleções</span><ArrowRight size={19}/>
    </button>}
  </div>
  {!!cart.totalCount && <button className="kr-floating-cart" onClick={()=>go('cart')}>
    <ShoppingBag size={20}/>Sacola · {cart.totalCount}<b>{formatMoney(cart.totalCents)}</b>
  </button>}
  </div>;
}
