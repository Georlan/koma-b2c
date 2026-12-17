import { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowRight, Search, Map, Play, Bookmark, Star, BookOpen, Utensils, ChevronRight, ReceiptText } from 'lucide-react';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { getStoreStatus, hasVerifiedCatalogRating } from '@koma-b2c/domain/prototype-explore';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { homeDiscover } from '@koma-b2c/domain/prototype-home-discovery';
import { discoveryFeed } from '@koma-b2c/domain/discovery-feed';
import { useKomi, useSession } from './context';
import { Save, Status, StoreArt } from './common';
import { formatMoney } from '@/components/ds/formatMoney';
import './home.css';

export function Sunprint() {
  return <svg viewBox="0 0 220 220" className="kr-sun" aria-hidden>
    <g fill="currentColor">
      {Array.from({length:32},(_,i)=><path key={i} d="M105 101 104 2 117 2 114 101Z" transform={'rotate('+i*11.25+' 110 110)'}/>)}
    </g>
  </svg>;
}

function Cover({minute}:{minute:number|null}){
  const {go,catalog,city,discovery,saved} = useKomi();
  const {data} = useSession();
  const picks=homeDiscover(catalog,{city,minute,preferences:data.preferences,exclude:[],saved});
  const reels=discoveryFeed(catalog,city,discovery.blocked);
  const focus = picks?.items[0]?.store;
  const feature=reels.find(r=>r.restaurantId===focus?.id) ?? reels[0];
  const regional=feature?.id==='raiz';
  const lime=feature?.id==='lima';
  const local=feature && catalog.some(s=>s.city===city && s.id===feature.restaurantId);
  const eyebrow = !feature?'Guia gastronômico':!local?'Do Vale do Jaguaribe':focus && feature.restaurantId===focus.id?picks?.title:'Cozinha em cena';
  return <button className="kr-cover" data-theme={regional?'regional':lime?'lime':'brasa'} onClick={()=>feature?go('explore',feature.id):go('collections')}>
    <Sunprint/>
    <span className="kr-cover-text">
      <small>{eyebrow}</small>
      <strong>{!feature?'Sabores':regional?'Da nossa':lime?'Toque':'Duplo'}<br/><i>{!feature?'da terra':regional?'terra':lime?'cítrico':'na chapa'}</i></strong>
      <span>{feature?<Play size={13} fill="currentColor"/>:<ArrowRight size={16}/>}{feature?'Ver vídeo':'Coleções'}</span>
    </span>
    <img alt="" fetchPriority="high" src={!feature||regional?'/images/sabores-da-terra-recorte.webp':lime?'/images/drink-combo.jpg':'/images/koma-campanha-burger.webp'}/>
    <svg className="kr-spark" viewBox="0 0 58 45" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden>
      <path d="M5 26Q18 28 23 34M16 8L31 27M39 4L41 19" strokeWidth="4"/>
    </svg>
  </button>;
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
  const {data} = useSession();
  const [minute,setMinute] = useState(()=>localEditorialMinute(new Date()));
  useEffect(()=>{const timer=setInterval(()=>setMinute(localEditorialMinute(new Date())),60000);return ()=>clearInterval(timer)},[]);
  const local=catalog.filter(s=>s.city===city);
  const active=data.tickets.find(t=>!['cancelled','complete'].includes(t.state));
  const canOrder=local.some(s=>getStoreStatus(s)==='pedidos');
  const latest=data.personal ? identity.entries[0] : undefined;
  const dishes = local.flatMap(s=>s.menu.filter(d=>d.imageUrl && d.available!==false).map(d=>({dish:d,store:s})));
  return <div className="kr-page kr-home">
    <div className="kr-row kr-home-search">
      <button onClick={()=>go('search')}><Search size={20}/>Buscar prato ou restaurante</button>
      <button className="kr-icon" onClick={()=>go('map')} aria-label="Abrir mapa"><Map size={21}/></button>
    </div>
    {active && <button className="kr-active" onClick={()=>go('orders',active.order.order_id)}><ReceiptText size={18}/>Pedido em andamento · Simulação<ChevronRight size={16}/></button>}
    <Cover minute={minute}/>
    <div className="kr-actions">
      <button onClick={()=>canOrder?go('guide','pedidos'):go('register')}>{canOrder?<Utensils size={18}/>:<BookOpen size={18}/>}{canOrder?'Pedir agora':'Registrar'}</button>
      <button onClick={()=>go('saved')}><Bookmark size={18}/>Quero Provar{saved.length>0 && ' · '+saved.length}</button>
    </div>
    {local.length>0 ? <section className="kr-places">
      <div className="kr-row kr-spread">
        <h1>{canOrder?'Na sua cidade':'Guia da cidade'}</h1>
        <button className="kr-textlink" onClick={()=>go('guide')}>Ver Guia <ArrowUpRight size={16}/></button>
      </div>
      <div className="kr-categories">
        {[...new Set(local.map(s=>s.category))].map(category=><button key={category} onClick={()=>go('guide',category)}>{category}</button>)}
      </div>
      {local.map(store=><Venue key={store.id} store={store}/>)}
    </section> : <section className="kr-stack kr-nocity">
      <div className="kr-row"><img src="/brand/abertura/wave-01@4x.png" alt="Komandinha"/><h1>{city}</h1></div>
      <p>Ainda não temos restaurantes cadastrados aqui. Seu Diário funciona em qualquer lugar.</p>
      <button className="kr-btn" onClick={()=>go('collections')}>Explorar coleções <ArrowRight size={18}/></button>
      <button className="kr-textlink" onClick={()=>go('claim')}>Indicar um restaurante <ArrowUpRight size={16}/></button>
    </section>}
    {latest ? <button className="kr-resume" onClick={()=>go('journal')}>
      <BookOpen size={24}/><span><small>No seu Diário</small>{latest.dishName || latest.restaurantName || 'Sua última visita'}</span><ArrowRight size={19}/>
    </button>:dishes.length>0 && <section className="kr-dishes">
      <h2>De dar água na boca</h2>
      <div>{dishes.map(({dish:d,store:s})=><button key={d.id} onClick={()=>go('dish',s.id,d.id)}>
        <img src={d.imageUrl} loading="lazy" alt=""/><strong>{d.name}</strong>
        <span>{d.sizes?.length?'A partir de ':''}{formatMoney(d.priceCents)}</span>
      </button>)}</div>
    </section>}
    {local.length>0 && <button className="kr-resume" onClick={()=>go('collections')}>
      <BookOpen size={23}/><span><small>Roteiros e coleções</small>Monte seu guia pessoal</span><ArrowRight size={19}/>
    </button>}
  </div>;
}
