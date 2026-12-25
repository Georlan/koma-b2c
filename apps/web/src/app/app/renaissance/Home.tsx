import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowUpRight, ArrowRight, Search, Map, Bookmark, Star, BookOpen, ChevronRight, ReceiptText, ShoppingBag, X } from 'lucide-react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { nextExperience } from '@koma-b2c/domain/next-experience';
import { restaurantHome } from '@koma-b2c/domain/restaurant-home';
import { renaissanceHomeCampaigns } from '@koma-b2c/domain/renaissance-home-campaigns';
import { formatMoney } from '@/components/ds/formatMoney';
import { useKomi, useSession } from './context';
import { KomaIcon } from '@/components/ds/KomaIcon';
import { RENAISSANCE_CUISINE_ART } from '@koma-b2c/design-tokens/renaissance-cuisines';
import type { CSSProperties, FocusEvent, ReactNode } from 'react';
import { MarmitinhaArt } from './MarmitinhaArt';
import { Save, Status, StoreArt } from './common';
import { useExploreField } from './ExploreShared';
import { RestaurantPosters } from './RestaurantPosters';
import { Street } from './Prints';
import { titles } from './storage';
import './home.css';

function Venue({ store, editorial }: { store: PrototypeRestaurant; editorial: boolean }) {
  const { go } = useKomi();
  const { data } = useSession();
  const lastVisit = data.personal && data.identity.entries[0]?.restaurantId === store.id;
  const row = getHomeRestaurantRow(store);
  const delivery = row.availability === 'pedidos' && row.delivery;
  const deliveryInfo = delivery ? [row.estimate, row.feeCents === 0 ? 'Entrega grátis'
    : row.feeCents !== null ? 'Entrega ' + formatMoney(row.feeCents) : 'Entrega'].filter(Boolean).join(' · ')
    : row.availability === 'pedidos' && row.pickup && !row.dineIn ? 'Só retirada'
    : row.availability === 'pedidos' && row.pickup ? 'Retirada' : null;
  const minimum = row.minimumCents === null ? null : row.minimumCents === 0 ? 'Sem mínimo' : 'Mín. '+formatMoney(row.minimumCents);
  return <div className="kr-venue">
    <button onClick={() => go('store', store.id)}>
      {editorial ? <Street id={store.id}/> : <StoreArt store={store}/>}
      <span className="kr-venue-details">
        {lastVisit && <small className="kr-label">Última visita</small>}
        <span className="kr-venue-title">
          <strong>{store.name}</strong>
          {row.hasRating && store.verifiedRating !== null && <span className="kr-rating" aria-label={`Nota ${store.verifiedRating} de 5`}>
            <Star aria-hidden="true" fill="currentColor" size={13}/>{store.verifiedRating.toFixed(1).replace('.', ',')}
          </span>}
        </span>
        <span>{store.category} · {store.neighborhood}</span>
        <span><Status store={store}/>{deliveryInfo && <span>{deliveryInfo}</span>}{minimum && <span className="kr-venue-minimum">{minimum}</span>}</span>
      </span>
    </button>
    <Save store={store} stamp/>
  </div>;
}

function CityHome() {
  const { city, go, catalog, saved, guideStudy } = useKomi();
  const { data } = useSession();
  const [minute, setMinute] = useState(() => localEditorialMinute(new Date()));
  useEffect(() => {
    const refresh = () => setMinute(localEditorialMinute(new Date()));
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  const [query, setQuery] = useExploreField('query', '');
  const [category, setCategory] = useExploreField('category', '');
  const input = useRef<HTMLInputElement>(null);
  const kitchens = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const rail = kitchens.current;
    const active = rail?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!rail || !active) return;
    const bounds = rail.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (!category) rail.scrollLeft = 0;
    else if (item.left < bounds.left || item.right > bounds.right) {
      rail.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
    }
  }, [category]);
  const completed = data.tickets.filter(t => t.state === 'complete').map(t => t.order.restaurant_id);
  const campaigns = renaissanceHomeCampaigns(catalog, city);
  const { sections, categories, canOrder, hasCatalog, filtered, emptyFiltered, recoveryStores } = restaurantHome(catalog, {
    city, minute, query, category, saved, completed, preferences: data.preferences, partnersOnly: !guideStudy,
  });
  const categoryLabel=categories.find(item=>item.id===category)?.label ?? category;
  const clearFilters=()=>{setQuery('');setCategory('');input.current?.focus()};
  const next = !filtered ? nextExperience(catalog,city,saved,data.identity,data.personal) : null;
  if (!hasCatalog) return <section className="kr-stack kr-nocity">
    <div className="kr-row">
      <span className="kr-city-mascot" aria-hidden="true"><Map size={22}/><MarmitinhaArt/></span>
      <h1>{city}</h1>
    </div>
    <p>Ainda não temos restaurantes aqui.</p>
    <button className="kr-btn" onClick={() => go('city')}>Trocar de cidade <ArrowRight size={18}/></button>
    <div className="kr-row kr-home-uncovered-links">
      {guideStudy && <button className="kr-textlink" onClick={() => go('guide')}>Explorar o Guia <ArrowUpRight size={16}/></button>}
      <button className="kr-textlink" onClick={() => go('journal')}><BookOpen size={16} aria-hidden="true"/>Abrir meu Diário</button>
    </div>
    {!guideStudy && <footer className="kr-caderno-colophon"><span>Caderno de sabores</span><strong>{city}</strong></footer>}
  </section>;
  return <>
    <div className="kr-home-filters">
    <div className="kr-row kr-home-search">
      <Search size={19}/>
      <input type="search" name="restaurantes-busca" aria-label="Buscar restaurante ou cozinha" placeholder="Restaurante ou cozinha" ref={input}
        value={query} onChange={e => setQuery(e.target.value)}/>
      {query && <button className="kr-icon" aria-label="Limpar busca" onClick={() => { setQuery(''); input.current?.focus(); }}><X size={19}/></button>}
    </div>
    <div ref={kitchens} className="kr-kitchens" role="group" aria-label="Tipos de cozinha">
      {[{id:'',label:'Todas',art:'all' as const}, ...categories].map(c=>{
        const art=RENAISSANCE_CUISINE_ART[c.art];
        return <button key={c.id} aria-pressed={category===c.id} data-cuisine-type={art.type}
          style={{'--cuisine-paper':art.paper,'--cuisine-ink':art.ink,'--cuisine-spacing':art.spacing+'px'} as CSSProperties}
          onClick={()=>setCategory(category===c.id?'':c.id)}>
          <span className="kr-cuisine-art"><KomaIcon name={art.icon} size={29} treatment="outline"/></span>
          <span>{c.label}</span>
        </button>;
      })}
    </div>
    {!guideStudy && filtered && <div className="kr-recovery-filters" role="group" aria-label="Filtros aplicados">
      {query.trim() && <button onClick={()=>{setQuery('');input.current?.focus()}} aria-label={'Remover busca '+query.trim()}>Busca: {query.trim()} <X size={15} aria-hidden="true"/></button>}
      {category && <button onClick={()=>{setCategory('');input.current?.focus()}} aria-label={'Remover categoria '+categoryLabel}>{categoryLabel} <X size={15} aria-hidden="true"/></button>}
    </div>}
    </div>
    {guideStudy ? <RestaurantPosters campaigns={campaigns}/> : <div className="kr-posters-fold" data-collapsed={emptyFiltered} inert={emptyFiltered} aria-hidden={emptyFiltered || undefined}>
      <div><RestaurantPosters campaigns={campaigns} suspended={emptyFiltered}/></div>
    </div>}
    {!canOrder && <p className="kr-muted">{guideStudy ? 'Guia informativo · Sem pedidos disponíveis agora.' : 'Sem pedidos disponíveis agora.'}</p>}
    {filtered && <span role="status" className="kr-read">{emptyFiltered?'Nenhum resultado para os filtros atuais.':(sections[0]?.stores.length ?? 0)+' restaurantes encontrados'}</span>}
    {sections.map(({ title, stores, editorial }, i) => <section key={title} className="kr-places" data-editorial={editorial || undefined} aria-label={title}>
      <div className="kr-row kr-spread">
        {i === 0 ? <h1>{title}</h1> : <h2>{title}</h2>}
        {guideStudy && i === 0 && !canOrder && <button className="kr-textlink" onClick={() => go('guide')}>Ver Guia <ArrowUpRight size={16}/></button>}
      </div>
      {stores.map(store => <Venue key={store.id} store={store} editorial={editorial}/>)}
    </section>)}
    {!sections.length && (guideStudy ? <section className="kr-stack">
      <h1>{category && !query ? 'Sem restaurantes desta categoria aqui' : 'Nenhum restaurante encontrado'}</h1>
      <button className="kr-btn secondary" onClick={clearFilters}>Limpar busca e filtros</button>
      <button className="kr-textlink" onClick={() => go('guide')}>Ver Guia <ArrowUpRight size={16}/></button>
    </section> : <section className="kr-discovery-empty" aria-label="Sem resultados">
      <div className="kr-discovery-note">
        <span aria-hidden="true" className="kr-discovery-mascot"><MarmitinhaArt/></span>
        <div><span className="kr-label">Outra possibilidade</span>
          <h1>{category && !query ? 'Sem restaurantes desta categoria aqui' : 'Nenhum restaurante encontrado'}</h1>
          <p>{recoveryStores.length ? 'Que tal outra casa nesta cidade?' : 'Você pode ajustar a busca ou conhecer outra cidade.'}</p>
        </div>
      </div>
      <button className="kr-btn secondary" onClick={clearFilters}>Limpar busca e filtros</button>
      {!!recoveryStores.length ? <section className="kr-recovery-places" aria-label="Alternativas fora dos filtros">
        <h2>Outras casas aceitando pedidos</h2>
        <p className="kr-muted">Fora da sua busca · {city}</p>
        {recoveryStores.map(store=><Venue key={store.id} store={store} editorial={false}/>)}
      </section> : <button className="kr-textlink" onClick={()=>go('city')}>Trocar de cidade <ArrowRight size={16}/></button>}
    </section>)}
    {!filtered && (saved.length > 0 ?
      <button className="kr-resume" onClick={() => go('saved')}><Bookmark size={22}/><span>Quero Provar · {saved.length}</span><ArrowRight size={19}/></button> :
      guideStudy && <button className="kr-resume" onClick={() => go('collections')}><BookOpen size={23}/><span>Roteiros e coleções</span><ArrowRight size={19}/></button>)}
    {next && <section aria-label="Próxima experiência" style={{borderBlock:'1px solid var(--koma-r-line)',paddingBlock:10}}>
      <span className="kr-label">Próxima experiência</span>
      <button className="kr-row kr-spread kr-resume" style={{width:'100%'}} onClick={()=>go('store',next.store.id)}>
        {next.source==='Quero Provar'?<Bookmark size={21}/>:<BookOpen size={21}/>}
        <span style={{flex:1,textAlign:'left'}}><strong>{next.store.name}</strong><small className="kr-muted" style={{display:'block'}}>{next.source==='Quero Provar'?'Você guardou em Quero Provar':'Você marcou Repetiria no Diário'}</small></span>
        <ArrowRight size={18}/>
      </button>
    </section>}
    {!guideStudy && <footer className="kr-caderno-colophon"><span>Caderno de sabores</span><strong>{city}</strong></footer>}
  </>;
}

export function HomeSkeleton({initial=false}: {initial?:boolean}){
  return <div className={initial?'kr kr-home-skeleton':'kr-page kr-home-skeleton'} role="status"
    aria-label="Carregando restaurantes" aria-busy="true">
    <div className="kr-skeleton-shapes" aria-hidden="true">
      {initial && <div className="kr-skeleton-header"><i/><i/><i/></div>}
      <i className="kr-skeleton-search"/>
      <div className="kr-skeleton-rail">{Array.from({length:6},(_,index)=><i key={index}/>)}</div>
      <i className="kr-skeleton-poster"/>
      <i className="kr-skeleton-heading"/>
      {[0,1,2].map(index=><div className="kr-skeleton-venue" key={index}><i/><span><i/><i/></span></div>)}
    </div>
  </div>;
}

export function Home({pendingCity=false,header}: {pendingCity?:boolean;header:ReactNode}) {
  const { city, go } = useKomi();
  const { data, cart } = useSession();
  const active = data.tickets.find(t => !['cancelled', 'complete'].includes(t.state));
  const frame=useRef<number>(0);
  useEffect(()=>()=>cancelAnimationFrame(frame.current),[]);
  function revealFocus(event:FocusEvent<HTMLDivElement>){
    const target=event.target;
    const list=event.currentTarget;
    if(!target.matches(':focus-visible') || target.closest('.kr-header,.kr-home-filters,dialog'))return;
    cancelAnimationFrame(frame.current);
    frame.current=requestAnimationFrame(()=>{
      if(document.activeElement!==target)return;
      const inner=list.hasAttribute('data-scroll-page');
      const listBounds=list.getBoundingClientRect();
      const filter=list.querySelector('.kr-home-filters')?.getBoundingClientRect();
      const dock=list.closest('.kr')?.querySelector('.kr-dock')?.getBoundingClientRect();
      const view=window.visualViewport;
      const limits={top:Math.max(view?.offsetTop??0,inner?listBounds.top:0,filter?.bottom??0)+5,
        bottom:Math.min((view?.offsetTop??0)+(view?.height??innerHeight),inner?listBounds.bottom:innerHeight,dock?.top??innerHeight)-5};
      const rect=target.getBoundingClientRect();
      if(limits.bottom<=limits.top)return;
      const delta=rect.top<limits.top ? rect.top-limits.top
        : rect.bottom>limits.bottom ? Math.min(rect.bottom-limits.bottom,rect.top-limits.top) : 0;
      if(Math.abs(delta)>1)(inner ? list : window).scrollBy({top:delta,behavior:'instant'});
    });
  }
  return <div className={cart.totalCount ? 'kr-bagged' : undefined}>
    <div className="kr-page kr-home" data-scroll-page={cart.totalCount > 0 || undefined} onFocusCapture={revealFocus}>
      {header}
      {active && <button className="kr-active" onClick={() => go('orders', active.order.order_id)}>
        <ReceiptText size={18}/><span>{titles[active.state]} · Simulação</span><ChevronRight size={16}/>
      </button>}
      {pendingCity ? <HomeSkeleton/> : <CityHome key={city}/>}
    </div>
    {!!cart.totalCount && <button className="kr-floating-cart" onClick={() => go('cart')}>
      <ShoppingBag size={20}/>Sacola · {cart.totalCount}<b>{formatMoney(cart.totalCents)}</b>
    </button>}
  </div>;
}
