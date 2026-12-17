import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Share2, Star, Search, MapPin, BookOpen, Play, Clock, ShoppingBag, ChevronRight, Store, Utensils, Plus, Minus, Trash2 } from 'lucide-react';
import {
  checkPrototypeConfiguration, getPrototypeMenuPriceFrom, getPrototypeQuantityLimit, getPrototypeUnitPriceCents,
  type PrototypeRestaurant, type PrototypeMenuItem,
} from '@koma-b2c/domain';
import { getStoreStatus, hasVerifiedCatalogRating } from '@koma-b2c/domain/prototype-explore';
import { filterRestaurantMenu, menuCategories, restaurantCommercialInfo } from '@koma-b2c/domain/prototype-restaurant-menu';
import { discoveryFeed } from '@koma-b2c/domain/discovery-feed';
import { formatVisitDate } from '@koma-b2c/domain/prototype-journal';
import { formatMoney } from '@/components/ds/formatMoney';
import { useKomi, useSession } from './context';
import { Save, LinkRow, Status, StoreArt, Heading } from './common';

function HeartButton({id,item}:{id:string;item?:string}){
  const {favorite,identity}=useKomi();
  const pressed=item?identity.favoriteDishes.includes(id+'/'+item):identity.favoriteStores.includes(id);
  return <button className="kr-icon kr-heart" aria-label={(pressed?'Remover dos favoritos':'Favoritar') + (item?' prato':' restaurante')} aria-pressed={pressed} onClick={()=>favorite(id,item)}>
    <Heart size={21} fill={pressed?'currentColor':'none'}/>
  </button>;
}
function Reviews({store}:{store:PrototypeRestaurant}){
  const {identity,go}=useKomi();
  const entries=identity.entries.filter(e=>e.restaurantId===store.id && e.rating!==null);
  return <div className="kr-stack">
    {hasVerifiedCatalogRating(store)?<div className="kr-stack">
      <div className="kr-row"><Star size={23} fill="currentColor"/><h2>{store.verifiedRating.toFixed(1).replace('.',',')} de 5</h2></div>
      <p>{store.verifiedCount} avaliações marcadas como verificadas no catálogo fictício. Sem comentários públicos.</p>
    </div>:<p>Sem avaliações verificadas no catálogo.</p>}
    <h3>Suas avaliações</h3>
    {entries.length?entries.map(e=><article key={e.id} className="kr-personal-review">
      <strong>{e.rating} de 5 · {e.dishName || store.name}</strong>
      <p>{e.note}</p><small>Privada · Sem verificação · {formatVisitDate(e.date)}</small>
    </article>):<p className="kr-muted">Ao avaliar uma visita no Diário, sua nota aparecerá aqui. Ela não altera a média do restaurante.</p>}
    <button className="kr-btn secondary" onClick={()=>go('register',store.id)}>Registrar visita</button>
  </div>;
}
function Content({store}:{store:PrototypeRestaurant}){
  const {go,discovery}=useKomi();
  const reels=discoveryFeed([store],store.city,discovery.blocked);
  return <div className="kr-stack">
    <h2>Da cozinha</h2>
    {reels.length?<div className="kr-stories">
      {reels.map(r=><button key={r.id} onClick={()=>go('explore',r.id)}>
        <img src={r.poster} alt=""/><span><Play fill="currentColor" size={16}/>{r.title}</span>
      </button>)}
    </div>:<p className="kr-muted">Sem vídeos editoriais disponíveis para esta casa.</p>}
    <LinkRow to="explore" icon={<Play size={18}/>}>Ver mais no Explorar</LinkRow>
  </div>;
}
function About({store}:{store:PrototypeRestaurant}){
  const {go,city}=useKomi();
  const info=restaurantCommercialInfo(store);
  return <div className="kr-stack">
    <div className="kr-row"><MapPin size={20}/>{info.address ?? store.neighborhood+' · '+store.city}</div>
    {store.hoursLabel && <div className="kr-row"><Clock size={20}/>{store.hoursLabel}</div>}
    {!!info.modalities.length && <div className="kr-row"><Utensils size={20}/>{info.modalities.join(' · ')}</div>}
    <p className="kr-muted">Estabelecimento fictício. Fotos e vídeos ilustrativos. Sem benefícios ativos do Clube.</p>
    <div>
      {city===store.city && store.marketplace?.location && <LinkRow icon={<MapPin size={20}/>} onClick={()=>go('map','all',store.id)}>Ver no mapa</LinkRow>}
      <LinkRow icon={<BookOpen size={20}/>} onClick={()=>go('register',store.id)}>Registrar visita</LinkRow>
      {!store.isPartner && <LinkRow icon={<Store size={20}/>} onClick={()=>go('claim',store.id)}>Reivindicar estabelecimento</LinkRow>}
    </div>
  </div>;
}
function Menu({store}:{store:PrototypeRestaurant}){
  const {go}=useKomi();
  const [search,setSearch]=useState(()=>String(history.state?.krMenu?.search??''));
  const [category,setCategory]=useState<string>(history.state?.krMenu?.category??'Todas');
  useEffect(()=>{history.replaceState({...history.state,krMenu:{search,category}},'')},[search,category]);
  const groups=menuCategories(store.menu);
  const items=filterRestaurantMenu(store.menu,category,search);
  if(!store.isPartner || !store.menu.length)return <div className="kr-stack"><h2>Somente no Guia</h2>
    <p>Esta casa não recebe pedidos pelo KÔMI. Você ainda pode registrar uma experiência aqui.</p>
    <button className="kr-btn" onClick={()=>go('register',store.id)}>Registrar visita</button></div>;
  return <div className="kr-stack">
    {store.menu.length>1 && <label className="kr-find"><Search size={18}/><input type="search" placeholder="Buscar no cardápio" aria-label="Buscar no cardápio" value={search} onChange={e=>setSearch(e.target.value)}/></label>}
    {groups.length>1 && <div className="kr-options kr-menu-filters">{['Todas',...groups].map(c=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
    {items.length>0?<div>{items.map(item=>{
      const price=getPrototypeMenuPriceFrom(item);
      return <button className="kr-menuitem" key={item.id} onClick={()=>go('dish',store.id,item.id)}>
        <span>{store.signatureDishId===item.id&&<span className="kr-label">Especialidade</span>}
          <strong>{item.name}</strong>
          {item.description && <span className="kr-desc">{item.description}</span>}
          <b>{!getPrototypeQuantityLimit(item)?'Esgotado':price.priceCents===null?'Ver opções':(price.adjustable?'A partir de ':'')+formatMoney(price.priceCents)}</b></span>
        {item.imageUrl ? <img src={item.imageUrl} alt=""/> : <ChevronRight/>}
      </button>
    })}</div>:<div className="kr-stack">
      <p>Não encontramos esse prato com os filtros escolhidos.</p>
      <button className="kr-btn secondary" onClick={()=>{setSearch('');setCategory('Todas')}}>Limpar busca e filtros</button>
    </div>}
  </div>;
}
export function Restaurant({store}:{store:PrototypeRestaurant}){
  const {go,share,back}=useKomi();
  const {cart}=useSession();
  const sections=['Cardápio','Conteúdo','Avaliações','Sobre'];
  const [tab,setTab]=useState<number>(()=>history.state?.krSection??(store.isPartner?0:3));
  return <section className="kr-store">
    <div className="kr-store-hero" data-store={store.id}>
      {store.heroImageUrl?<img src={store.heroImageUrl} alt=""/>:<StoreArt store={store}/>}
      <div className="kr-row">
        <button className="kr-icon" aria-label="Voltar" onClick={back}><ArrowLeft/></button>
        <div style={{flex:1}}/>
        <HeartButton id={store.id}/><Save store={store}/>
        <button className="kr-icon" aria-label="Compartilhar restaurante" onClick={()=>share(store.name,'No Guia KÔMI · Demonstração',{screen:'store',id:store.id})}><Share2 size={19}/></button>
      </div>
    </div>
    <div className="kr-page kr-stack">
      <div className="kr-store-head">
        <span className="kr-label">{store.isPartner?'Parceiro de demonstração':'Não parceiro'}</span>
        <h1 className="kr-title">{store.name}</h1>
        <p className="kr-muted">{store.category} · {store.neighborhood} · {store.city}</p>
        <div className="kr-row"><Status store={store}/>
          {hasVerifiedCatalogRating(store) && <span className="kr-rating"><Star fill="currentColor" size={14}/>{store.verifiedRating.toFixed(1).replace('.',',')} ({store.verifiedCount})</span>}
        </div>
      </div>
      <nav aria-label="Restaurante" className="kr-store-tabs">{sections.map((section,i)=><button key={section} aria-current={i===tab?'page':undefined} onClick={()=>{setTab(i);history.replaceState({...history.state,krSection:i},'')}}>{section}</button>)}</nav>
      {tab===0?<Menu store={store}/>:tab===1?<Content store={store}/>:tab===2?<Reviews store={store}/>:<About store={store}/>}
      {!!cart.totalCount && store.id===cart.bag?.restaurant.id &&
        <button className="kr-btn kr-floor" onClick={()=>go('cart')}><ShoppingBag size={18}/> Ver sacola · {formatMoney(cart.totalCents)}</button>}
    </div>
  </section>;
}
export function Stepper({quantity,onChange,label,limit,disabled=false,remove=false}:{quantity:number;onChange:(delta:number)=>void;label:string;limit:number;disabled?:boolean;remove?:boolean}){
  return <div className="kr-step">
    <button className="kr-icon" disabled={disabled||(!remove && quantity===1)} aria-label={(remove&&quantity===1?'Remover ':'Diminuir ')+label} onClick={()=>onChange(-1)}>
      {remove&&quantity===1?<Trash2 size={17}/>:<Minus size={17}/>}
    </button>
    <strong>{quantity}</strong>
    <button className="kr-icon" disabled={disabled||quantity>=limit} aria-label={'Aumentar '+label} onClick={()=>onChange(1)}><Plus size={17}/></button>
  </div>;
}
export function Dish({store,item}:{store:PrototypeRestaurant;item:PrototypeMenuItem}){
  const {cart,update}=useSession();
  const {go,share,city}=useKomi();
  const [quantity,setQuantity]=useState(1);
  const [sizeId,setSize]=useState<string|undefined>(item.requiresConfiguration?undefined:item.sizes?.[0]?.id);
  const [addonIds,setAddons]=useState<string[]>([]);
  const required=item.requiredAddonGroup;
  const configuration={sizeId,addonIds};
  const total=getPrototypeUnitPriceCents(item,configuration)*quantity;
  const limit=getPrototypeQuantityLimit(item);
  const elsewhere=city!==store.city && getStoreStatus(store)==='pedidos' && limit>0;
  const orderable=!elsewhere && getStoreStatus(store)==='pedidos' && limit>0;
  const valid=!checkPrototypeConfiguration(item,configuration);
  return <section className="kr-page kr-stack kr-dish">
    <Heading eyebrow={store.name} tools={<HeartButton id={store.id} item={item.id}/>}>{item.name}</Heading>
    {item.imageUrl && <img className="kr-dish-photo" alt={item.name} src={item.imageUrl}/>}
    <p>{item.description}</p>
    <div className="kr-row kr-spread">
      <strong>{formatMoney(item.priceCents)} · {item.prepMinutes} min de preparo</strong>
      <button className="kr-icon" aria-label="Compartilhar prato" onClick={()=>share(item.name,store.name+' · Demonstração KÔMI',{screen:'dish',id:store.id,item:item.id})}><Share2 size={18}/></button>
    </div>
    {orderable && !!item.sizes?.length && <fieldset className="kr-choices">
      <legend>Escolha o tamanho {item.requiresConfiguration && <small>Obrigatório</small>}</legend>
      {item.sizes.map(o=><label key={o.id}><input type="radio" name="size" checked={sizeId===o.id} onChange={()=>setSize(o.id)}/>{o.label}<strong>{formatMoney(item.priceCents+o.priceDeltaCents)}</strong></label>)}
    </fieldset>}
    {orderable && [true,false].map(single=>{
      const list=item.addons?.filter(o=>Boolean(required?.optionIds.includes(o.id))===single);
      return list?.length?<fieldset className="kr-choices" key={String(single)}>
        <legend>{single?required?.label:'Adicionais'} <small>{single?'Obrigatório':'Opcional'}</small></legend>
        {list.map(o=><label key={o.id}>
          <input type={single?'radio':'checkbox'} name={single?'side':o.id} checked={addonIds.includes(o.id)} onChange={()=>{
            if(single)setAddons([...addonIds.filter(a=>!required?.optionIds.includes(a)),o.id]);
            else setAddons(addonIds.includes(o.id)?addonIds.filter(a=>a!==o.id):[...addonIds,o.id]);
          }}/>{o.label}{o.priceDeltaCents!==0 && <strong>+ {formatMoney(o.priceDeltaCents)}</strong>}
        </label>)}
      </fieldset>:null;
    })}
    {elsewhere && <div className="kr-stack"><p>Esta loja fica em {store.city}. Para simular um pedido, confirme a cidade da loja.</p><button className="kr-btn" onClick={()=>update({city:store.city})}>Mudar para {store.city}</button></div>}
    {!elsewhere && !orderable && <p role="status">{!limit?'Item esgotado.':'Pedidos indisponíveis neste restaurante.'}</p>}
    {orderable && !valid && <div className="kr-muted">Marque as opções obrigatórias para adicionar.</div>}
    <div>
      <LinkRow icon={<BookOpen size={19}/>} onClick={()=>go('register',store.id,item.id)}>Registrar no Diário</LinkRow>
      <LinkRow icon={<Store size={19}/>} onClick={()=>go('store',store.id)}>Cardápio de {store.name}</LinkRow>
    </div>
    {orderable && <div className="kr-floor kr-add">
      <Stepper label={item.name} limit={limit} quantity={quantity} onChange={delta=>setQuantity(quantity+delta)}/>
      <button className="kr-btn" disabled={!valid || cart.busy} onClick={()=>{
        if(cart.placeItem(store,{itemId:item.id,quantity,configuration}))go('cart');
      }}>{valid?'Adicionar · '+formatMoney(total):'Escolha as opções'}</button>
    </div>}
  </section>;
}
