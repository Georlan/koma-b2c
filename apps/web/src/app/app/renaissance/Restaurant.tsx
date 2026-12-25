import { latestRestaurantVisit, privateReviews } from '@koma-b2c/domain/consumer-profile';
import { useState, useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { ArrowLeft, ArrowUpRight, Ellipsis, Heart, Share2, Star, Search, MapPin, BookOpen, Play, Clock, ShoppingBag, ChevronRight, Store, Utensils, Plus, Minus, Trash2, Check, ChevronDown } from 'lucide-react';
import {
  checkPrototypeConfiguration, getPrototypeMenuPriceFrom, getPrototypeQuantityLimit, getPrototypeUnitPriceCents,
  type PrototypeRestaurant, type PrototypeMenuItem,
} from '@koma-b2c/domain';
import { getStoreStatus, hasVerifiedCatalogRating } from '@koma-b2c/domain/prototype-explore';
import { filterRestaurantMenu, menuCategories, restaurantCommercialInfo } from '@koma-b2c/domain/prototype-restaurant-menu';
import { restaurantSheet, type RestaurantSection } from '@koma-b2c/domain/restaurant-sheet';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { discoveryFeed } from '@koma-b2c/domain/discovery-feed';
import { formatVisitDate } from '@koma-b2c/domain/prototype-journal';
import { formatMoney } from '@/components/ds/formatMoney';
import { useKomi, useSession } from './context';
import type { Bag } from '../useConsumerCart';
import { Save, LinkRow, Sheet } from './common';
import { Street, LunchPrint } from './Prints';
import { DishMorphDialog } from './DishMorphDialog';

function Tools({store,item}:{store:PrototypeRestaurant;item?:PrototypeMenuItem}){
  const {favorite,identity,go,back,share}=useKomi();
  const [open,setOpen]=useState(false);
  const pressed=item?identity.favoriteDishes.includes(store.id+'/'+item.id):identity.favoriteStores.includes(store.id);
  const label=item?'prato':'restaurante';
  const fav=(pressed?'Remover dos favoritos':'Favoritar')+' '+label;
  return <div className="kr-row kr-photo-tools">
    <button className="kr-icon" aria-label="Voltar" onClick={back}><ArrowLeft/></button>
    <div style={{flex:1}}/>
    {item?<button className="kr-icon kr-heart" aria-label={fav} aria-pressed={pressed} onClick={()=>favorite(store.id,item.id)}>
      <Heart size={21} fill={pressed?'currentColor':'none'}/>
    </button>:<Save store={store} stamp placement="cover"/>}
    <button className="kr-icon" aria-label={'Opções do '+label} aria-haspopup="dialog" onClick={()=>setOpen(true)}><Ellipsis size={22}/></button>
    {open && <Sheet title={item?.name??store.name} close={()=>setOpen(false)}>
      <div>
        {!item&&<LinkRow icon={<Heart fill={pressed?'currentColor':'none'}/>} detail="Favoritos são as casas que você já ama." onClick={()=>{setOpen(false);favorite(store.id)}}>{fav}</LinkRow>}
        <LinkRow icon={<BookOpen/>} onClick={()=>go('register',store.id,item?.id)}>Registrar no Diário</LinkRow>
        {item&&<LinkRow icon={<Utensils/>} onClick={()=>go('store',store.id)}>Ver cardápio</LinkRow>}
        <LinkRow icon={<Share2/>} onClick={()=>{
          setOpen(false);
          if(item) share(item.name,store.name+' · Demonstração KÔMI',{screen:'dish',id:store.id,item:item.id});
          else share(store.name,'No Guia KÔMI · Demonstração',{screen:'store',id:store.id});
        }}>Compartilhar {label}</LinkRow>
      </div>
    </Sheet>}
  </div>;
}
function VisitMemory({store,latest}:{store:PrototypeRestaurant;latest:ReturnType<typeof latestRestaurantVisit>}){
  const {identity,go}=useKomi();
  return <section className="kr-visit-memory" aria-label="Meu Diário nesta casa">
    {latest ? <>
      <div className="kr-visit-memory-copy">
        <span className="kr-label">Sua história aqui</span>
        <small>Última visita · Privada</small>
        <strong>{latest.dishName || 'Visita registrada'}</strong>
        <small>{formatVisitDate(latest.date)}{identity.details[latest.id]?.repeat ? ' · Repetiria' : ''}</small>
      </div>
      <button className="kr-btn secondary" onClick={()=>go('journal',store.id)}>Ver no Diário</button>
    </> : null}
    <button className="kr-btn secondary" onClick={()=>go('register',store.id)}>
      <BookOpen size={18} aria-hidden="true"/>{latest?'Nova visita':'Registrar visita'}
    </button>
  </section>;
}
function Reviews({store}:{store:PrototypeRestaurant}){
  const {identity}=useKomi();
  const entries=privateReviews(identity, store.id);
  return <div className="kr-stack">
    {hasVerifiedCatalogRating(store)?<div className="kr-stack">
      <div className="kr-row"><Star size={23} fill="currentColor"/><h2>{store.verifiedRating.toFixed(1).replace('.',',')} de 5</h2></div>
      <p>{store.verifiedCount} avaliações verificadas no catálogo fictício. Sem comentários públicos.</p>
    </div>:<p>Sem avaliações verificadas no catálogo.</p>}
    <h3>Suas avaliações</h3>
    {entries.length?entries.map(e=><article key={e.id} className="kr-personal-review">
      <strong>{e.rating} de 5 · {e.dishName || store.name}</strong>
      <p>{e.note}</p><small>Privada · Sem verificação · {formatVisitDate(e.date)}</small>
    </article>):<p className="kr-muted">Só você vê suas notas. A média da casa fica separada.</p>}
  </div>;
}
function Content({store}:{store:PrototypeRestaurant}){
  const {go,discovery,guideStudy}=useKomi();
  const reels=guideStudy ? discoveryFeed([store],store.city,discovery.blocked) : [];
  return <div className="kr-stack">
    <h2>Da cozinha</h2>
    {reels.length?<div className="kr-stories">
      {reels.map(r=><button key={r.id} onClick={()=>go('explore',r.id)}>
        <img src={r.poster} alt=""/><span><Play fill="currentColor" size={16}/>{r.title}</span>
      </button>)}
    </div>:<p className="kr-muted">Sem vídeos editoriais disponíveis para esta casa.</p>}
    {guideStudy && <LinkRow to="explore" icon={<Play size={18}/>}>Ver mais no Explorar</LinkRow>}
  </div>;
}
function About({store}:{store:PrototypeRestaurant}){
  const {go,city,guideStudy}=useKomi();
  const info=restaurantCommercialInfo(store);
  return <div className="kr-stack">
    <div className="kr-row"><MapPin size={20}/>{info.address ?? store.neighborhood+' · '+store.city}</div>
    {store.hoursLabel && <div className="kr-row"><Clock size={20}/>{store.hoursLabel}</div>}
    {info.hours.length>0 && <details className="kr-details"><summary>Horários da semana</summary>
      {info.hours.map(h=><div className="kr-row kr-spread" key={h.day}><span>{h.day}</span><strong>{h.summary}</strong></div>)}
    </details>}
    {info.minimumCents!==null && <p>{info.minimumCents===0?'Sem pedido mínimo':'Pedido mínimo de '+formatMoney(info.minimumCents)}</p>}
    {info.conditions.map(text=><p key={text}>{text}</p>)}
    {!!info.modalities.length && <div className="kr-row"><Utensils size={20}/>{info.modalities.join(' · ')}</div>}
    <p className="kr-muted">Estabelecimento fictício. Fotos e vídeos ilustrativos. Sem benefícios ativos do Clube.</p>
    <div>
      {guideStudy && !info.address && city===store.city && store.marketplace?.location && <LinkRow icon={<MapPin size={20}/>} onClick={()=>go('map','all',store.id)}>Ver no mapa</LinkRow>}
      {!store.isPartner && <LinkRow icon={<Store size={20}/>} onClick={()=>go('claim',store.id)}>Reivindicar estabelecimento</LinkRow>}
    </div>
  </div>;
}
function Menu({store,notice,canOrder}:{store:PrototypeRestaurant;notice:string|null;canOrder:boolean}){
  const {go}=useKomi();
  const [search,setSearch]=useState(()=>String(history.state?.krMenu?.search??''));
  const [category,setCategory]=useState<string>(history.state?.krMenu?.category??'Todas');
  useEffect(()=>{history.replaceState({...history.state,krMenu:{search,category}},'')},[search,category]);
  const [filter,setFilter]=useState(false);
  const {cart}=useSession();
  const [selection,setSelection]=useState<{item:PrototypeMenuItem;lineId?:string;choose?:boolean}>();
  const origin=useRef<HTMLButtonElement|null>(null);
  const dismiss=useRef<(()=>void)|undefined>(undefined);
  const currentLines=cart.bag?.restaurant.id===store.id?cart.bag.lines:[];
  const selected=selection?.item;
  const selectedLine=selection?.lineId?currentLines.find(line=>line.id===selection.lineId):undefined;
  const variants=selected?currentLines.filter(line=>line.itemId===selected.id):[];
  function open(event:MouseEvent<HTMLButtonElement>,item:PrototypeMenuItem,lines:Bag['lines']){
    event.currentTarget.focus({preventScroll:true});
    origin.current=event.currentTarget;
    setSelection({item,lineId:lines.length===1?lines[0].id:undefined,choose:lines.length>1});
  }

  const groups=menuCategories(store.menu);
  const items=filterRestaurantMenu(store.menu,category,search);
  return <div className="kr-stack">
    {notice && <p className="kr-ficha-note">{notice}</p>}
    {store.menu.length>1 && <div className="kr-row kr-search-menu">
      <label className="kr-find"><Search size={18}/><input type="search" placeholder="Buscar no cardápio" aria-label="Buscar no cardápio" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      {groups.length>1 && <button className="kr-textlink" aria-haspopup="dialog" onClick={()=>setFilter(true)}>{category==='Todas'?'Categorias':category}</button>}
    </div>}
    {filter && <Sheet title="Categorias" close={()=>setFilter(false)}>
      <div className="kr-options">{['Todas',...groups].map(c=><button key={c} aria-pressed={category===c} onClick={()=>{setCategory(c);setFilter(false)}}>{c}</button>)}</div>
    </Sheet>}
    {items.length>0?<div>{items.map(item=>{
      const price=getPrototypeMenuPriceFrom(item);
      const limit=getPrototypeQuantityLimit(item);
      const canConfigure=canOrder && limit>0;
      const lines=currentLines.filter(line=>line.itemId===item.id);
      const quantity=lines.reduce((n,line)=>n+line.quantity,0);
      const defaults={sizeId:item.sizes?.[0]?.id,addonIds:[]};
      const needsChoice=!!item.requiresConfiguration || !!checkPrototypeConfiguration(item,defaults);
      const plusOpens=lines.length>1 || (!lines.length && needsChoice);
      return <div className="kr-menu-row" key={item.id}>
        <button className="kr-menuitem" aria-haspopup={canConfigure?'dialog':undefined} onClick={event=>{
          if(!canConfigure){go('dish',store.id,item.id);return;}
          open(event,item,lines);
        }}>
          <span className="kr-menuitem-art" aria-hidden="true">
            {item.imageUrl ? <img src={item.imageUrl} alt=""/> : item.id==='item-03'?<LunchPrint/>:<Utensils size={22} strokeWidth={1.6}/>}
          </span>
          <span className="kr-menuitem-copy">{store.signatureDishId===item.id&&<span className="kr-label">Especialidade</span>}
            <strong>{item.name}</strong>
            <span className="kr-desc">{item.category} · {item.prepMinutes} min</span>
            <b>{!limit?'Esgotado':price.priceCents===null?'Ver opções':(price.adjustable?'A partir de ':'')+formatMoney(price.priceCents)}</b></span>
        </button>
        {canConfigure && <div className="kr-menu-quantity" data-filled={quantity>0||undefined} role="group" aria-label={`Quantidade de ${item.name}`}>
          {quantity>0 && <>
            <button className="kr-icon" type="button" aria-label="Diminuir quantidade" aria-haspopup={lines.length>1?'dialog':undefined}
              disabled={cart.busy} onClick={event=>{
                if(lines.length!==1){open(event,item,lines);return;}
                if(quantity===1)event.currentTarget.parentElement?.querySelector<HTMLButtonElement>('button:last-of-type')?.focus({preventScroll:true});
                cart.updateQuantity(lines[0].id,-1);
              }}><span className="kr-qty-glyph" aria-hidden="true">−</span></button>
            <strong aria-live="polite">{quantity}</strong>
          </>}
          <button className="kr-icon kr-qty-add" type="button" aria-label={plusOpens?'Escolher versão para adicionar':'Aumentar quantidade'}
            aria-haspopup={plusOpens?'dialog':undefined} disabled={cart.busy || quantity>=limit}
            onClick={event=>{
              if(plusOpens){open(event,item,lines);return;}
              if(lines.length===1){cart.updateQuantity(lines[0].id,1);return;}
              cart.placeItem(store,{itemId:item.id,quantity:1,configuration:defaults},{announce:false});
            }}><span className="kr-qty-glyph" aria-hidden="true">+</span></button>
        </div>}
      </div>;
    })}</div>:<div className="kr-stack">
      <p>Não encontramos esse prato com os filtros escolhidos.</p>
      <button className="kr-btn secondary" onClick={()=>{setSearch('');setCategory('Todas')}}>Limpar busca e filtros</button>
    </div>}
    {selected && origin.current && <DishMorphDialog title={selected.name} anchor={origin.current} onClose={()=>setSelection(undefined)} dismissRef={dismiss}
      photo={selected.imageUrl?<img src={selected.imageUrl} alt=""/>:selected.id==='item-03'?<LunchPrint/>:<Utensils size={46} strokeWidth={1.5}/>}>
      {selection.choose && variants.length>0 ? <div className="kr-stack kr-menu-variants">
        <p className="kr-muted">Qual versão você quer mudar?</p>
        {variants.map(line=><div className="kr-variant-line" key={line.id}>
          <button type="button" className="kr-btn secondary" onClick={()=>setSelection({item:selected,lineId:line.id})}>
            {line.summary || 'Sem adicionais'}
          </button>
          <Stepper label={line.summary||'sem adicionais'} limit={line.quantityLimit} quantity={line.quantity} remove disabled={cart.busy}
            onChange={delta=>cart.updateQuantity(line.id,delta)}/>
        </div>)}
        <button type="button" className="kr-btn" onClick={()=>setSelection({item:selected})}>Adicionar outra versão</button>
      </div> : <Dish key={selectedLine?.id??selected.id} store={store} item={selected} editing={selectedLine}
        morph onAdded={()=>dismiss.current?.()} onNewVersion={selectedLine?()=>setSelection({item:selected}):undefined}/>}
    </DishMorphDialog>}
  </div>;
}
function StoreRating({value,count}:{value:number;count:number}){
  const score=value.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  return <span className="kr-title-rating" role="img" aria-label={`${score} de 5, ${count} avaliações`}>
    <span className="kr-rating-stars" aria-hidden="true">
      {Array.from({length:5},(_,index)=>{
        const fill=Math.round(Math.min(1,Math.max(0,value-index))*100);
        return <span className="kr-rating-star" key={index}
          style={{'--kr-star-unfilled':100-fill+'%','--kr-star-delay':120+index*81+'ms'} as CSSProperties}>
          <Star className="kr-rating-outline" size={12} strokeWidth={1.65}/>
          {fill>0 && <Star className="kr-rating-ink" size={12} strokeWidth={1.65} fill="currentColor"/>}
        </span>;
      })}
    </span>
    <b aria-hidden="true">{score}</b>
  </span>;
}

export function Restaurant({store}:{store:PrototypeRestaurant}){
  const {go,city,guideStudy,identity}=useKomi();
  const {cart}=useSession();
  const latest=latestRestaurantVisit(identity,store.id);
  const [remembered,setTab]=useState<RestaurantSection|undefined>(()=>
    history.state?.krStoreSection?.id===store.id ? history.state.krStoreSection.section : undefined);
  const sheet=restaurantSheet(store, !guideStudy && remembered==='Conteúdo' ? undefined : remembered);
  const tab=sheet.selected;
  const summary=getHomeRestaurantRow(store);
  const commercial=restaurantCommercialInfo(store);
  const hasMap=guideStudy && city===store.city && !!store.marketplace?.location;
  const deliveryModes=[summary.delivery?'Entrega':null,summary.pickup?'Retirada':null,summary.dineIn?'Salão':null].filter(Boolean);
  const hasRating=hasVerifiedCatalogRating(store);
  const split=store.name.trim().lastIndexOf(' ');
  const titleStart=split===-1?'':store.name.slice(0,split)+' ';
  const titleEnd=split===-1?store.name:store.name.slice(split+1);
  const location=<>
    <MapPin size={19} aria-hidden="true"/>
    <span className="kr-fact-value"><span className="kr-read">{commercial.address?'Endereço: ':'Localização: '}</span>
      <strong>{commercial.address || [store.neighborhood,store.city].filter(Boolean).join(' · ')}</strong></span>
  </>;
  function select(section:RestaurantSection){
    setTab(section);
    history.replaceState({...history.state,krStoreSection:{id:store.id,section}},'');
  }
  return <section className="kr-store" data-ordering={sheet.canOrder || undefined}>
    <div className="kr-store-hero" data-store={store.id}>
      <Street id={store.id}/>
      <Tools store={store}/>
    </div>
    <div className="kr-page kr-stack">
      <header className="kr-store-head">
        <span className="kr-label">{store.category}</span>
        <h1 className="kr-title kr-store-title" aria-label={store.name}>
          {hasRating ? <>{titleStart}<span className="kr-title-tail" data-wrap={titleEnd.length>16||undefined}>{titleEnd}{' '}
            <StoreRating value={store.verifiedRating} count={store.verifiedCount}/>
          </span></> : store.name}
        </h1>
        {!sheet.canOrder && <div className="kr-row kr-ficha-facts">
          <span className="kr-status" data-state={sheet.hasMenu?'fechada':'guia'}>{sheet.label}</span>
          {summary.stateDetail && summary.availability==='fechada' && summary.stateDetail!=='Horário não informado' &&
            <span className="kr-muted">{summary.stateDetail}</span>}
        </div>}
        <div className="kr-restaurant-facts" aria-label="Informações do restaurante" role="group">
          {sheet.directions
            ? <a className="kr-fact-location" href={sheet.directions} target="_blank" rel="noreferrer" aria-label={'Como chegar: '+commercial.address}>
                {location}<span className="kr-fact-map">Rotas <ArrowUpRight size={13} aria-hidden="true"/></span>
              </a>
            : hasMap
              ? <button className="kr-fact-location" type="button" onClick={()=>go('map','all',store.id)}>
                  {location}<span className="kr-fact-map">Mapa <ArrowUpRight size={13} aria-hidden="true"/></span>
                </button>
              : <div className="kr-fact-location">{location}</div>}
          {sheet.canOrder && <dl className="kr-order-facts">
            <div><dt>Pedido mínimo</dt><dd data-unknown={commercial.minimumCents===null||undefined}>
              {commercial.minimumCents===null?'Não informado':commercial.minimumCents===0?'Sem mínimo':formatMoney(commercial.minimumCents)}
            </dd></div>
            {!!deliveryModes.length && <div><dt>Atendimento</dt><dd>{deliveryModes.join(' · ')}</dd></div>}
          </dl>}
        </div>
        {(latest || !sheet.canOrder) && <VisitMemory store={store} latest={latest}/>}
      </header>
      <nav aria-label="Restaurante" className="kr-store-tabs">{sheet.sections.filter(section=>guideStudy || section!=='Conteúdo').map(section=>
        <button key={section} aria-current={section===tab?'page':undefined} onClick={()=>select(section)}>{section}</button>)}</nav>
      <div tabIndex={-1} className="kr-ficha-content" role="region" aria-label={tab}>
        {tab==='Cardápio'?<Menu key={store.id} store={store} notice={sheet.notice} canOrder={sheet.canOrder}/>:tab==='Conteúdo'?<Content store={store}/>:tab==='Avaliações'?<Reviews store={store}/>:<About store={store}/>}
      </div>
      {sheet.canOrder && !latest && <VisitMemory store={store} latest={latest}/>}
      {sheet.canOrder && !!cart.totalCount && store.id===cart.bag?.restaurant.id &&
        <button className="kr-btn kr-floor" onClick={()=>go('cart')}><ShoppingBag size={18}/> <span aria-live="polite">Ver sacola · {formatMoney(cart.totalCents)}</span></button>}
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
function ChoiceStatus({state}:{state:'pending'|'done'|'optional'}){
  return <small className="kr-choice-status" data-state={state}>
    {state==='done' && <Check size={12} aria-hidden="true"/>}
    {state==='pending'?'Falta 1':state==='done'?'Pronto':'Opcional'}
  </small>;
}
export function Dish({store,item,onAdded,editing,onNewVersion,morph=false}:{store:PrototypeRestaurant;item:PrototypeMenuItem;onAdded?:()=>void;editing?:Bag['lines'][number];onNewVersion?:()=>void;morph?:boolean}){
  const {cart,update}=useSession();
  const {go,city}=useKomi();
  const [quantity,setQuantity]=useState(editing?.quantity??1);
  const [sizeId,setSize]=useState<string|undefined>(editing?.configuration.sizeId??(item.requiresConfiguration?undefined:item.sizes?.[0]?.id));
  const [addonIds,setAddons]=useState<string[]>(()=>[...(editing?.configuration.addonIds??[])]);
  const required=item.requiredAddonGroup;
  const sizeGroup=useRef<HTMLFieldSetElement>(null);
  const addonGroup=useRef<HTMLFieldSetElement>(null);
  const needsSize=!!item.requiresConfiguration && !!item.sizes?.length;
  const missingSize=needsSize && !sizeId;
  const missingAddon=!!required && !required.optionIds.some(id=>addonIds.includes(id));
  const pending=[...(missingSize?['tamanho']:[]),...(missingAddon && required ? [required.label.replace(/^escolha\s+(?:o |a |os |as )?/i,'')] : [])];
  function focusNext(){
    (missingSize?sizeGroup.current:addonGroup.current)?.querySelector('input')?.focus();
  }
  const configuration={sizeId,addonIds};
  const total=getPrototypeUnitPriceCents(item,configuration)*quantity;
  const limit=getPrototypeQuantityLimit(item);
  const elsewhere=city!==store.city && getStoreStatus(store)==='pedidos' && limit>0;
  const orderable=!elsewhere && getStoreStatus(store)==='pedidos' && limit>0;
  const valid=!checkPrototypeConfiguration(item,configuration);
  return <section className={onAdded?"kr-dish kr-dish-in-sheet":"kr-dish"}>
    <div data-scroll-page={!onAdded || undefined} className="kr-dish-body" key={store.id+item.id}>
      {!onAdded && <div className="kr-store-hero">
        {item.imageUrl?<img className="kr-dish-photo" alt={item.name} src={item.imageUrl}/>:item.id==='item-03'?<div className="kr-lunch-banner"><LunchPrint/></div>:<Street id={store.id}/>}
        <Tools store={store} item={item}/>
      </div>}
      <div className="kr-page kr-stack">
        {onAdded ? <div className="kr-quick-dish-intro">
          {!morph && item.imageUrl && <img src={item.imageUrl} alt="" width={88} height={88}/>}
          <div>
            <p className="kr-muted">{item.description}</p>
            {editing && onNewVersion
              ? <button className="kr-textlink" onClick={onNewVersion}>Adicionar outra versão <Plus size={14}/></button>
              : <button className="kr-textlink" onClick={()=>go('dish',store.id,item.id)}>Ver detalhes do prato <ChevronRight size={14}/></button>}
          </div>
        </div> : <div>
          <button className="kr-textlink" onClick={()=>go('store',store.id)}>{store.name}<ChevronRight size={15}/></button>
          <h1 className="kr-title">{item.name}</h1>
          <p className="kr-muted">{item.description}</p>
        </div>}
        <div className="kr-row kr-dish-facts"><strong>{formatMoney(item.priceCents)}</strong><Clock size={15}/>{item.prepMinutes} min <small>Simulação</small></div>
    {orderable && !!item.sizes?.length && <fieldset ref={sizeGroup} className="kr-choices">
      <legend>Tamanho <ChoiceStatus state={needsSize?(missingSize?'pending':'done'):'optional'}/></legend>
      {item.sizes.map(o=><label key={o.id}><input type="radio" name="size" checked={sizeId===o.id} onChange={()=>setSize(o.id)}/>{o.label}<strong>{formatMoney(item.priceCents+o.priceDeltaCents)}</strong></label>)}
    </fieldset>}
    {orderable && [true,false].map(single=>{
      const list=item.addons?.filter(o=>Boolean(required?.optionIds.includes(o.id))===single);
      return list?.length?<fieldset className="kr-choices" key={String(single)} ref={single?addonGroup:undefined}>
        <legend>{single?required?.label:'Adicionais'} <ChoiceStatus state={single?(missingAddon?'pending':'done'):'optional'}/></legend>
        {list.map(o=><label key={o.id}>
          <input type={single?'radio':'checkbox'} name={single?'side':o.id} checked={addonIds.includes(o.id)} onChange={()=>{
            if(single)setAddons([...addonIds.filter(a=>!required?.optionIds.includes(a)),o.id]);
            else setAddons(addonIds.includes(o.id)?addonIds.filter(a=>a!==o.id):[...addonIds,o.id]);
          }}/>{o.label}{o.priceDeltaCents!==0 && <strong>+ {formatMoney(o.priceDeltaCents)}</strong>}
        </label>)}
      </fieldset>:null;
    })}
    {elsewhere && <div className="kr-stack"><p>Confirme a cidade para simular o pedido.</p><button className="kr-btn" onClick={()=>update({city:store.city})}>Mudar para {store.city}</button></div>}
    {!elsewhere && !orderable && <p role="status">{!limit?'Item esgotado.':'Pedidos indisponíveis neste restaurante.'}</p>}
      </div>
    </div>
    {orderable && <div className="kr-floor kr-add" data-pending={pending.length>0 || undefined}>
      {pending.length>0 && <button className="kr-next-choice" type="button" aria-label={'Falta escolher: '+pending.join(' e ')} onClick={focusNext}>
        <span role="status"><strong>Falta escolher:</strong> {pending.join(' e ')}</span><ChevronDown size={17} aria-hidden="true"/>
      </button>}
      <Stepper label={item.name} limit={limit} quantity={quantity} onChange={delta=>setQuantity(quantity+delta)}/>
      <button className="kr-btn" disabled={!valid || cart.busy} onClick={()=>{
        const line={itemId:item.id,quantity,configuration};
        const changed=editing?cart.editLine(editing.id,line):cart.placeItem(store,line,{announce:!onAdded});
        if(changed){if(onAdded)onAdded();else go('cart');}
      }}>{valid?(editing?'Salvar · ':'Adicionar · ')+formatMoney(total):'Escolha as opções'}</button>
    </div>}
  </section>;
}
