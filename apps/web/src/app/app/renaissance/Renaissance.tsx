'use client';

import { useEffect, useLayoutEffect, useRef, useState, useCallback, useTransition, type MouseEvent, type ReactNode } from 'react';
import { ArrowLeft, X, Bell, ReceiptText, ShoppingBag, TicketCheck } from 'lucide-react';
import { MarmitinhaArt } from './MarmitinhaArt';
import { CLUB_HOME_INVITE_LABEL, CLUB_HOME_NAME, shouldShowClubHomeInvite } from '@koma-b2c/domain/prototype-club-home';
import { RENAISSANCE_CATALOG } from '@koma-b2c/domain/renaissance-catalog';
import { BADGES, CASHEW, grantAwards } from '@koma-b2c/domain/identity-engine';
import { toggleJournalFavorite } from '@koma-b2c/domain/prototype-journal';
import { ENTRY_V21_DEFAULTS } from '@koma-b2c/domain/entry-v21';
import { EntryOpeningV2 } from '@/components/ds/EntryOpeningV2';
import { DockArt, type DockArtName } from './DockArt';
import { useConsumerCart } from '../useConsumerCart';
import { QA_ORDER_API } from './qa-api';
import { KomiContext, SessionContext, type Destination, type Screen, useKomi, useSession } from './context';
import { titles, DEVICE, EMPTY_DATA, dataKey, profiles, readData, type Member, type Data } from './storage';
import { playCue } from './IdentitySound';
import { LinkRow, Sheet } from './common';
import { DISH_MORPH_HISTORY } from './DishMorphDialog';
import '@koma-b2c/design-tokens/renaissance.css';
import './renaissance.css';
import { Home, HomeSkeleton } from './Home';
import { Table } from './Table';
import { Commerce } from './Commerce';
import { Account } from './Account';
import { ClubInvite } from './ClubInvite';
import { Explore } from './Explore';
import { IdentityView } from './Identity';
import { LocationSelector } from './LocationSelector';
import { HomeProfile } from './HomeProfile';

const tabs = [
  ['home','Início'],
  ['explore','Explorar'],
  ['club','Clube'],
  ['journal','Diário'],
  ['profile','Perfil'],
] as const;
const exploration = ['search','explore','map','guide','collections','creator'];
const partnerCatalog = RENAISSANCE_CATALOG.filter(store=>store.isPartner);
function consumerRoute(route:Destination, guideStudy:boolean):Destination {
  if (guideStudy) return route;
  if (route.screen==='profile' && route.id==='following') return {screen:'profile'};
  if (exploration.includes(route.screen) || route.screen === 'claim' ||
      (['store','dish'].includes(route.screen) && RENAISSANCE_CATALOG.some(s=>s.id===route.id && !s.isPartner))) {
    return {screen:'home'};
  }
  return route;
}
const personal = ['journal','register','profile','saved','badges','dna','passport'];
const market = ['orders','cart','checkout','store','dish'];
const screens = new Set(['home','mesa','club','city','claim','search','privacy','settings','welcome','login','signup', ...exploration, ...personal, ...market]);
const guest = {id:'guest', name:''};
function address({screen,id,item}:Destination) {
  return '#'+[screen, id ?? '', item ?? ''].map(encodeURIComponent).join('/').replace(/\/+$/,'');
}
function fromHash(): Destination {
  const [screen,id,item] = location.hash.slice(1).split('/').map(part=>{try{return decodeURIComponent(part)}catch{return ''}});
  return screens.has(screen) ? {screen:screen as Screen,id:id || undefined,item:item || undefined} : {screen:'home'};
}
function Dock() {
  const {route:{screen},go,guideStudy} = useKomi();
  const [gesture,setGesture] = useState<{key:DockArtName;count:number}>();
  const selected = exploration.includes(screen) ? 'explore' : screen==='register'?'journal':
    ['settings','privacy','login','signup','saved','badges','dna','passport'].includes(screen)?'profile':screen;
  return <nav aria-label="Navegação principal" className="kr-dock">
    {tabs.filter(([key])=>guideStudy || key!=='explore').map(([key,label])=><button key={key} data-tab={key} onClick={()=>{
      setGesture(previous=>({key,count:(previous?.count??0)+1}));
      const next = key === 'explore' ? 'guide' : key;
      if(screen !== next || next === 'home' || next === 'journal') go(next);
    }} aria-label={label} aria-current={selected===key?'page':undefined}>
      <span className="kr-dock-glyph" aria-hidden="true">
        <DockArt key={gesture?.key===key ? gesture.count : 0} name={key} animated={gesture?.key===key}/>
      </span><span className="kr-dock-label">{label}</span>
    </button>)}
  </nav>;
}
function Inbox(){
  const {go,catalog}=useKomi();
  const {data,update,cart}=useSession();
  const [open,setOpen]=useState(false);
  const awards=data.identity.awards.slice(-3).reverse();
  const orders=data.tickets.slice(0,3);
  const latest=data.identity.seasons?.at(-1);
  const keys=[...(latest?[latest.edition]:[]),...orders.map(t=>t.order.order_id+'/'+t.state),...awards.map(a=>a.id)];
  const unread=keys.filter(k=>!data.seen.includes(k)).length;
  function visit(screen:Screen,id?:string){setOpen(false);go(screen,id)}
  return <>
    <button className="kr-icon kr-header-action kr-inbox-bell" aria-label={'Avisos e pedidos'+(unread?', '+unread+' novos':'')}
      aria-haspopup="dialog" onClick={()=>{setOpen(true);if(unread)update({seen:keys})}}>
      <Bell size={22}/>{!!unread && <b className="kr-count">{unread}</b>}
    </button>
    {open && <Sheet title="Avisos" variant="above-dock" close={()=>setOpen(false)}>
      <div className="kr-activity">
        {!keys.length && <p className="kr-muted">Nenhum aviso por enquanto.</p>}
        {orders.map(t=><LinkRow key={t.order.order_id} icon={<ReceiptText/>}
          detail={catalog.find(s=>s.id===t.order.restaurant_id)?.name+' · Simulação'}
          onClick={()=>visit('orders',t.order.order_id)}>{titles[t.state]}</LinkRow>)}
        {latest && <LinkRow icon={<img src="/renaissance/badges/caju.svg" width={42} height={42} alt=""/>}
          detail={'Temporada · '+latest.edition} onClick={()=>{setOpen(false);go('badges','caju',latest.edition)}}>{CASHEW.name}</LinkRow>}
        {awards.map(a=><LinkRow key={a.id} icon={<img src={'/renaissance/badges/'+a.id+'.svg'} width={42} height={42} alt=""/>}
          detail="Insígnia conquistada" onClick={()=>visit('badges',a.id)}>{BADGES.find(b=>b.id===a.id)?.name}</LinkRow>)}
        {!!cart.totalCount && <LinkRow icon={<ShoppingBag/>} onClick={()=>visit('cart')}>Sacola · {cart.totalCount}</LinkRow>}
      </div>
      <button className="kr-btn" onClick={()=>visit('orders')}>Meus pedidos</button>
    </Sheet>}
  </>;
}
function ClubMascot({open,invite,expanded,launching,onLanding}: {open:(event:MouseEvent<HTMLButtonElement>)=>void;invite:boolean;expanded:boolean;launching:boolean;onLanding:()=>void}){
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const show=window.setTimeout(()=>setReady(true),650);
    return ()=>window.clearTimeout(show);
  },[]);
  return <>
    {invite && <button type="button" className="kr-club-cue kr-club-strip"
      data-attention={ready && !launching && !expanded || undefined}
      aria-label={CLUB_HOME_INVITE_LABEL} aria-haspopup="dialog" aria-expanded={expanded} onClick={open}>
      <span className="kr-club-cue-surface" aria-hidden="true">
        <svg className="kr-club-pointer" viewBox="0 0 32 25" preserveAspectRatio="none">
          <path d="M0 25C9 24 12 16 15 3 15.5.8 17.4.8 18 3c2 13 6 21 14 22Z"/>
        </svg>
        <span className="kr-club-cue-shine"/>
        <span className="kr-club-cue-label kr-club-bubble-short">Clube</span>
        <span className="kr-club-cue-label kr-club-bubble-long">{CLUB_HOME_INVITE_LABEL}</span>
      </span>
    </button>}
    <div className="kr-club-anchor">
      <button type="button" className="kr-icon kr-header-action kr-club-mascot"
        data-cue={invite && ready || undefined} data-ready={ready || undefined}
        aria-label="Marmitinha, abrir Clube KÔMI" aria-haspopup="dialog" aria-expanded={expanded} onClick={open}>
        <MarmitinhaArt/>
      </button>
      {launching && <span className="kr-club-flying-pass" aria-hidden="true" onAnimationEnd={onLanding}><TicketCheck size={22}/></span>}
    </div>
  </>;
}

function Header({clubInvite}:{clubInvite:boolean}){
  const {route, go, back} = useKomi();
  const {cart} = useSession();
  const [club,setClub]=useState<'idle'|'pill'|'mascot'|'open'>('idle');
  useEffect(()=>{
    if(club!=='pill' && club!=='mascot')return;
    // A fallback keeps the drawer usable if playback stops mid-flight.
    const open=window.setTimeout(()=>setClub('open'),700);
    return ()=>window.clearTimeout(open);
  },[club]);
  function openClub(event:MouseEvent<HTMLButtonElement>){
    if(club!=='idle')return;
    event.currentTarget.focus({preventScroll:true});
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setClub(reduced ? 'open' : event.currentTarget.classList.contains('kr-club-cue') ? 'pill' : 'mascot');
  }
  const showBack = personal.includes(route.screen) && (!['profile','journal'].includes(route.screen)||route.id)
    || route.screen==='creator'||route.screen==='mesa';
  const showBag = cart.totalCount>0 && !['home','explore'].includes(route.screen);
  return <header className={'kr-header local-header'+(route.screen==='home' ? ' kr-home-profile-header' : '')} data-club-impact={club==='pill' || club==='mascot' ? club : undefined} role="banner">
    {showBack && <button className="kr-icon" aria-label="Voltar" onClick={back}><ArrowLeft/></button>}
    {route.screen==='home' ? <><HomeProfile/><LocationSelector home/></> : route.screen==='profile'&&route.id==='payments' ? <span className="ki-payment-context">Minha conta</span> : <LocationSelector/>}
    {showBag && <button className="kr-icon" aria-label={'Sacola, '+cart.totalCount+' itens'} onClick={()=>go('cart')}>
      <ShoppingBag size={22}/><b key={cart.pulse} className="kr-count">{cart.totalCount}</b>
    </button>}
    {route.screen==='home' && <>
      <ClubMascot open={openClub} invite={clubInvite} expanded={club==='open'} launching={club==='pill' || club==='mascot'} onLanding={()=>setClub('open')}/>
      {club==='open' && <Sheet title={CLUB_HOME_NAME} variant="side" close={()=>setClub('idle')}>
        <ClubInvite/>
      </Sheet>}
    </>}
    <Inbox key={route.screen}/>
  </header>;
}

function renderScreen(screen:Screen,pendingCity:boolean,clubInvite:boolean,notice?:ReactNode): ReactNode {
  if (screen==='home') return <Home pendingCity={pendingCity} header={<Header clubInvite={clubInvite}/>}/>;
  if (screen==='mesa') return <Table/>;
  if (market.includes(screen)) return <Commerce notice={notice}/>;
  if (exploration.includes(screen)) return <Explore/>;
  if (personal.includes(screen)) return <IdentityView/>;
  return <Account/>;
}

type Seed = ReturnType<typeof profiles> & { data: Data; route:Destination; error?:string };
export function Renaissance({guideStudy=false}:{guideStudy?:boolean}){
  const [seed,setSeed]=useState<Seed>();
  useEffect(()=>{
    try {
      const p = profiles();
      const data = readData(p.current.id);
      const route:Destination = !location.hash && !localStorage.getItem(DEVICE+':welcome') ? {screen:'welcome'} : consumerRoute(fromHash(),guideStudy);
      setSeed({...p,data,route});
    } catch {
      setSeed({current:guest,members:[],data:EMPTY_DATA,route:consumerRoute(fromHash(),guideStudy),error:'Dados locais indisponíveis. Confira o armazenamento antes de salvar.'});
    }
  },[guideStudy]);
  if (!seed) return <HomeSkeleton initial/>;
  return <App key={seed.current.id} seed={seed} setSeed={setSeed} guideStudy={guideStudy}/>;
}
function App({seed,setSeed,guideStudy}:{seed:Seed;setSeed:(s:Seed)=>void;guideStudy:boolean}){
  const catalog=guideStudy ? RENAISSANCE_CATALOG : partnerCatalog;
  const member = seed.current;
  const key = dataKey(member.id);
  const [route,setRoute] = useState(seed.route);
  const [data,setData]=useState(seed.data);
  const [pendingCity,startCityTransition]=useTransition();
  const lastCity=useRef(seed.data.city);
  const [notice,setNotice]=useState<{message:string;target?:Destination}>({message:seed.error??''});
  const [shareText,setShareText]=useState('');
  const [intro,setIntro]=useState(false);
  const done=useCallback(()=>setIntro(false),[]);
  const value=useRef(data);
  const main=useRef<HTMLElement>(null);
  const timer=useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify=useCallback((message:string,target?:Destination)=>{
    clearTimeout(timer.current);setNotice({message,target});
    if (message) timer.current=setTimeout(()=>setNotice({message:''}),target?5200:3200);
  },[]);
  const cart=useConsumerCart(notify,key+':cart',QA_ORDER_API);
  const pulse=useRef(0);
  useEffect(()=>{
    if (cart.pulse > pulse.current && value.current.sound) playCue('cart');
    pulse.current=cart.pulse;
  },[cart.pulse]);
  function update(change:Partial<Data>){
    const next={...value.current,...change};
    try { localStorage.setItem(key,JSON.stringify(next)); }
    catch { notify('Sem espaço ou acesso ao dispositivo. Nada foi salvo.');return false; }
    const changedCity=next.city!==value.current.city;
    value.current=next;
    if(changedCity && route.screen==='home')startCityTransition(()=>setData(next));
    else setData(next);
    return true;
  }
  function scrollArea(){
    return main.current?.querySelector<HTMLElement>('[data-scroll-page],.ki-folio');
  }
  function restore(y:number,inside:number){
    window.scrollTo({top:y,behavior:'instant'});
    scrollArea()?.scrollTo({top:inside,behavior:'instant'});
  }
  function show(next:Destination,y=0,inside=0){
    setRoute(next);
    requestAnimationFrame(()=>{
      main.current?.focus({preventScroll:true});
      restore(y,inside);
    });
  }
  useLayoutEffect(()=>{
    if(lastCity.current!==data.city && route.screen==='home'){
      window.scrollTo({top:0,behavior:'instant'});
      main.current?.querySelector<HTMLElement>('[data-scroll-page]')?.scrollTo({top:0,behavior:'instant'});
    }
    lastCity.current=data.city;
  },[data.city,route.screen]);
  function go(screen:Screen,id?:string,item?:string,query?:string){
    if (notice.message) notify('');
    const next=consumerRoute({screen,id,item,query},guideStudy);
    if (next.screen===route.screen && next.id===route.id && next.item===route.item && next.query===route.query) {restore(0,0);return;}
    const depth = history.state?.krDepth ?? 0;
    if(history.state?.[DISH_MORPH_HISTORY]) {
      // A full destination replaces the temporary same-URL dish entry.
      history.replaceState({krDepth:depth,krRoute:next},'',address(next));
      show(next);return;
    }
    const first = route.screen==='welcome';
    if(first) {
      try {localStorage.setItem(DEVICE+':welcome','1');} catch {notify('Preferência disponível apenas nesta sessão.');}
      history.replaceState({krDepth:0,krRoute:next},'',address(next));
    }else{
      history.replaceState({...history.state,krRoute:route,krScroll:window.scrollY,krInner:scrollArea()?.scrollTop},'');
      history.pushState({krDepth:depth+1,krRoute:next},'',address(next));
    }
    show(next);
  }
  function back(){
    if (history.state?.krDepth > 0) history.back();
    else go('home');
  }
  useEffect(()=>{
    const prev=history.scrollRestoration;
    history.scrollRestoration='manual';
    const initialHash=location.hash && address(fromHash())!==address(seed.route) ? address(seed.route) : undefined;
    history.replaceState({...history.state,krDepth:history.state?.krDepth ?? 0,krRoute:seed.route},'',initialHash);
    if(!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches) setIntro(true);
    function pop(e:PopStateEvent){
      const raw=fromHash();
      const dest=consumerRoute(raw,guideStudy);
      if(dest!==raw){
        history.replaceState({...e.state,krRoute:dest},'',address(dest));
        show(dest);return;
      }
      show(e.state?.krRoute?.screen===dest.screen ? e.state.krRoute:dest, e.state?.krScroll??0,e.state?.krInner??0);
    }
    function sync(e:StorageEvent) {
      if (e.key===DEVICE || e.key===null) { location.reload();return; }
      if (e.key===key) try { value.current=readData(member.id);setData(value.current); } catch {notify('Não foi possível sincronizar a outra aba.');}
    }
    window.addEventListener('popstate',pop);
    window.addEventListener('storage',sync);
    return ()=>{clearTimeout(timer.current);window.removeEventListener('popstate',pop);window.removeEventListener('storage',sync);history.scrollRestoration=prev};
  },[key,member.id,notify,seed.route,guideStudy]);
  function account(target:Member|null,create=false){
    if(cart.busy){notify('Aguarde a simulação terminar.');return;}
    try{
      const members = create && target ? [...seed.members,target] : target ? seed.members : seed.members.filter(m=>m.id!==member.id);
      const current=target ?? guest;
      if(!target){localStorage.removeItem(key);localStorage.removeItem(key+':cart');}
      localStorage.setItem(DEVICE,JSON.stringify({members,current:current.id}));
      localStorage.setItem(DEVICE+':welcome','1');
      const next:Destination={screen:target?'profile':'home'};
      history.replaceState({krDepth:0,krRoute:next},'',address(next));
      if (current.id===member.id) { location.reload();return; }
      setSeed({members,current,data:readData(current.id),route:next});
    }catch{notify('Não foi possível alterar o perfil neste dispositivo.');}
  }
  const setIdentity=(next:Data['identity'])=>update({identity:grantAwards(next)});
  function favorite(storeId:string,itemId?:string){
    const property=itemId?'favoriteDishes':'favoriteStores';
    const id=itemId?storeId+'/'+itemId:storeId;
    const identity=value.current.identity;
    const list=identity[property];
    const next=toggleJournalFavorite(list,id);
    if(next===list){notify('Você já tem quatro favoritos. Remova um no Perfil.');return false;}
    if(!setIdentity({...identity,[property]:next}))return false;
    notify(next.includes(id)?'Adicionado aos favoritos':'Removido dos favoritos',next.includes(id)?{screen:'profile',id:'favorites'}:undefined);return true;
  }
  function toggleSaved(id:string,{announce=true}:{announce?:boolean}={}){
    const list=value.current.saved;
    const remove=list.includes(id);
    if(!update({saved:remove?list.filter(i=>i!==id):[...list,id]}))return false;
    if (!remove && data.sound) playCue('save');
    if(announce)notify(remove?'Removido de Quero Provar':'Salvo em Quero Provar',remove?undefined:{screen:'saved'});
    return true;
  }
  function share(title:string,text:string,destination?:Destination){
    const url=destination && ['store','dish','explore','creator','guide'].includes(destination.screen)
      ? location.origin+location.pathname+address(destination) : '';
    const copy=[title,text,url].filter(Boolean).join('\n');
    if(navigator.share)void navigator.share({title,text,...(url?{url}:{})}).catch(e=>{if(e.name!=='AbortError')setShareText(copy)});
    else setShareText(copy);
  }
  const {identity,discovery,city,saved,sound,dataSaver,isPublic}=data;
  const clubInvite=route.screen==='home' && shouldShowClubHomeInvite(city,catalog);
  const noticeInPurchase=route.screen==='cart'||route.screen==='checkout';
  const noticeNode=notice.message && <div className={noticeInPurchase?'kr-purchase-notice':'kr-notice'}>
    <span role="status">{notice.message}</span>
    {notice.target && <button onClick={()=>{if(notice.target)go(notice.target.screen,notice.target.id);notify('')}}>Ver</button>}
    <button className="kr-icon" aria-label="Dispensar aviso" onClick={()=>notify('')}><X size={18}/></button>
  </div>;
  return <SessionContext.Provider value={{member,members:seed.members,data,update,account,cart}}>
    <KomiContext.Provider value={{route,go,back,city,catalog,guideStudy,name:member.name,identity,setIdentity,saved,toggleSaved,favorite,discovery,setDiscovery:next=>update({discovery:next}),share,notify,sound,dataSaver,isPublic}}>
      <div className="kr" data-screen={route.screen}>
        {!market.includes(route.screen) && !['welcome','login','signup','city','settings','privacy','claim','home'].includes(route.screen) && <Header clubInvite={clubInvite}/>}
        <main tabIndex={-1} ref={main}>{renderScreen(route.screen,pendingCity,clubInvite,noticeInPurchase?noticeNode:undefined)}</main>
        {route.screen!=='welcome' && <Dock/>}
        {!noticeInPurchase && noticeNode}
        {shareText && <Sheet title="Compartilhar" close={()=>setShareText('')}>
          <textarea readOnly aria-label="Texto para copiar" rows={5} value={shareText} onFocus={e=>e.target.select()}/>
          <button className="kr-btn" onClick={async()=>{try{await navigator.clipboard.writeText(shareText);setShareText('');notify('Copiado.')}catch{notify('Selecione o texto para copiar.')}}}>Copiar texto</button>
        </Sheet>}
        {cart.replacement && <Sheet title="Trocar a sacola?" close={cart.cancelReplacement}>
          <p>Os itens de {cart.bag?.restaurant.name} serão substituídos pela seleção de {cart.replacement.restaurant.name}.</p>
          <button className="kr-btn" onClick={()=>{cart.acceptReplacement();go('cart')}}>Trocar e ver sacola</button>
          <button className="kr-btn secondary" onClick={cart.cancelReplacement}>Manter sacola atual</button>
        </Sheet>}
        {intro && <EntryOpeningV2 settingsV21={ENTRY_V21_DEFAULTS} onDone={done}/>}
      </div>
    </KomiContext.Provider>
  </SessionContext.Provider>;
}
