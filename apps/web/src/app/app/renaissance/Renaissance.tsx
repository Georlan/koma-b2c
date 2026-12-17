'use client';

import { useEffect, useRef, useState, useCallback, type ReactNode } from 'react';
import { ChevronDown, ArrowLeft, X, ReceiptText, ShoppingBag, BookOpen, Compass } from 'lucide-react';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { grantAwards } from '@koma-b2c/domain/identity-engine';
import { toggleJournalFavorite } from '@koma-b2c/domain/prototype-journal';
import { ENTRY_V21_DEFAULTS } from '@koma-b2c/domain/entry-v21';
import { EntryOpeningV2 } from '@/components/ds/EntryOpeningV2';
import { KomaIcon } from '@/components/ds/KomaIcon';
import { useConsumerCart } from '../useConsumerCart';
import { QA_ORDER_API } from './qa-api';
import { KomiContext, SessionContext, type Destination, type Screen, useKomi, useSession } from './context';
import { DEVICE, EMPTY_DATA, dataKey, profiles, readData, type Member, type Data } from './storage';
import { playCue } from './IdentitySound';
import { Sheet } from './common';
import '@koma-b2c/design-tokens/renaissance.css';
import './renaissance.css';
import { Home } from './Home';
import { Commerce } from './Commerce';
import { Account } from './Account';
import { Explore } from './Explore';
import { IdentityView } from './Identity';

const tabs = [
  ['home','Início', <KomaIcon key="home" name="home"/>],
  ['explore','Explorar', <Compass key="explore" size={22}/>],
  ['club','Clube', <KomaIcon key="club" name="club-pass" size={31}/>],
  ['journal','Diário', <BookOpen key="journal" size={22}/>],
  ['profile','Perfil', <KomaIcon key="profile" name="profile"/>],
] as const;
const exploration = ['search','explore','map','guide','collections','creator'];
const personal = ['journal','register','profile','saved','badges','dna','passport'];
const market = ['orders','cart','checkout','store','dish'];
const screens = new Set(['home','club','city','claim','search','privacy','settings','welcome','login','signup', ...exploration, ...personal, ...market]);
const guest = {id:'guest', name:''};
function address({screen,id,item}:Destination) {
  return '#'+[screen, id ?? '', item ?? ''].map(encodeURIComponent).join('/').replace(/\/+$/,'');
}
function fromHash(): Destination {
  const [screen,id,item] = location.hash.slice(1).split('/').map(part=>{try{return decodeURIComponent(part)}catch{return ''}});
  return screens.has(screen) ? {screen:screen as Screen,id:id || undefined,item:item || undefined} : {screen:'home'};
}
function Dock() {
  const {route:{screen},go} = useKomi();
  const selected = exploration.includes(screen) ? 'explore' : screen==='register'?'journal':
    ['settings','privacy','login','signup','saved','badges','dna','passport'].includes(screen)?'profile':screen;
  return <nav aria-label="Navegação principal" className="kr-dock">
    {tabs.map(([key,label,icon])=><button key={key} data-tab={key} onClick={()=>go(key)} aria-current={selected===key?'page':undefined}>
      <span>{icon}</span>{label}
    </button>)}
  </nav>;
}
function Header(){
  const {route, go, back, city} = useKomi();
  const {data, cart} = useSession();
  const count = data.tickets.filter(t=> !['cancelled','complete'].includes(t.state)).length;
  const showBack = personal.includes(route.screen) && (!['profile','journal'].includes(route.screen)||route.id)
    || route.screen==='creator';
  return <header className="kr-header local-header">
    {showBack ? <button className="kr-icon" aria-label="Voltar" onClick={back}><ArrowLeft/></button>:
      <button className="kr-brand" aria-label="KÔMI, ir ao início" onClick={()=>go('home')}><span className="komi-wordmark"/></button>}
    <button className="kr-city" onClick={()=>go('city')} aria-label={'Cidade, demonstração '+city}>
      <span><small>Demonstração </small><strong>{city}</strong></span><ChevronDown size={15}/>
    </button>
    <button className="kr-icon" aria-label={count?'Pedidos, '+count+' em andamento':'Pedidos'} onClick={()=>go('orders')}>
      <ReceiptText size={22}/>{count>0 && <b className="kr-count">{count}</b>}
    </button>
    <button className="kr-icon" aria-label={'Sacola, '+cart.totalCount+' itens'} onClick={()=>go('cart')}>
      <ShoppingBag size={22}/>{cart.totalCount>0 && <b key={cart.pulse} className="kr-count">{cart.totalCount}</b>}
    </button>
  </header>;
}

function renderScreen(screen:Screen): ReactNode {
  if (screen==='home') return <Home/>;
  if (market.includes(screen)) return <Commerce/>;
  if (exploration.includes(screen)) return <Explore/>;
  if (personal.includes(screen)) return <IdentityView/>;
  return <Account/>;
}

type Seed = ReturnType<typeof profiles> & { data: Data; route:Destination; error?:string };
export function Renaissance(){
  const [seed,setSeed]=useState<Seed>();
  useEffect(()=>{
    try {
      const p = profiles();
      const data = readData(p.current.id);
      const route:Destination = !location.hash && !localStorage.getItem(DEVICE+':welcome') ? {screen:'welcome'} : fromHash();
      setSeed({...p,data,route});
    } catch {
      setSeed({current:guest,members:[],data:EMPTY_DATA,route:fromHash(),error:'Dados locais indisponíveis. Confira o armazenamento antes de salvar.'});
    }
  },[]);
  if (!seed) return <div className="kr kr-loading" role="status" aria-label="Carregando KÔMI"><div/><div/><div/></div>;
  return <App key={seed.current.id} seed={seed} setSeed={setSeed}/>;
}
function App({seed,setSeed}:{seed:Seed;setSeed:(s:Seed)=>void}){
  const member = seed.current;
  const key = dataKey(member.id);
  const [route,setRoute] = useState(seed.route);
  const [data,setData]=useState(seed.data);
  const [notice,setNotice]=useState(seed.error ?? '');
  const [shareText,setShareText]=useState('');
  const [intro,setIntro]=useState(false);
  const done=useCallback(()=>setIntro(false),[]);
  const value=useRef(data);
  const main=useRef<HTMLElement>(null);
  const timer=useRef<ReturnType<typeof setTimeout>>(undefined);
  const notify=useCallback((message:string)=>{
    clearTimeout(timer.current);setNotice(message);timer.current=setTimeout(()=>setNotice(''),3000);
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
    value.current=next;setData(next);return true;
  }
  function show(next:Destination,y=0){
    setRoute(next);
    requestAnimationFrame(()=>{
      main.current?.focus({preventScroll:true});
      window.scrollTo({top:y,behavior:'instant'});
    });
  }
  function go(screen:Screen,id?:string,item?:string,query?:string){
    const next={screen,id,item,query};
    if (screen===route.screen && id===route.id && item===route.item && query===route.query) {window.scrollTo(0,0);return;}
    const depth = history.state?.krDepth ?? 0;
    const first = route.screen==='welcome';
    if(first) {
      try {localStorage.setItem(DEVICE+':welcome','1');} catch {notify('Preferência disponível apenas nesta sessão.');}
      history.replaceState({krDepth:0,krRoute:next},'',address(next));
    }else{
      history.replaceState({...history.state,krRoute:route,krScroll:window.scrollY},'');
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
    history.replaceState({...history.state,krDepth:history.state?.krDepth ?? 0,krRoute:seed.route},'');
    if(!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches) setIntro(true);
    function pop(e:PopStateEvent){
      const dest=fromHash();
      show(e.state?.krRoute?.screen===dest.screen ? e.state.krRoute:dest, e.state?.krScroll??0);
    }
    function sync(e:StorageEvent) {
      if (e.key===DEVICE || e.key===null) { location.reload();return; }
      if (e.key===key) try { value.current=readData(member.id);setData(value.current); } catch {notify('Não foi possível sincronizar a outra aba.');}
    }
    window.addEventListener('popstate',pop);
    window.addEventListener('storage',sync);
    return ()=>{clearTimeout(timer.current);window.removeEventListener('popstate',pop);window.removeEventListener('storage',sync);history.scrollRestoration=prev};
  },[key,member.id,notify,seed.route]);
  function account(target:Member|null,create=false){
    if(cart.busy){notify('Aguarde a simulação terminar.');return;}
    try{
      const members = create && target ? [...seed.members,target] : target ? seed.members : seed.members.filter(m=>m.id!==member.id);
      const current=target ?? guest;
      if(!target){localStorage.removeItem(key);localStorage.removeItem(key+':cart');}
      localStorage.setItem(DEVICE,JSON.stringify({members,current:current.id}));
      localStorage.setItem(DEVICE+':welcome','1');
      const next:Destination={screen:'profile'};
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
    notify(next.includes(id)?'Adicionado aos favoritos':'Removido dos favoritos');return true;
  }
  function toggleSaved(id:string){
    const list=value.current.saved;
    const remove=list.includes(id);
    if(!update({saved:remove?list.filter(i=>i!==id):[...list,id]}))return false;
    if (!remove && data.sound) playCue('save');
    notify(remove?'Removido de Quero Provar':'Salvo em Quero Provar');return true;
  }
  function share(title:string,text:string,destination?:Destination){
    const url=destination && ['store','dish','explore','creator','guide'].includes(destination.screen)
      ? location.origin+location.pathname+address(destination) : '';
    const copy=[title,text,url].filter(Boolean).join('\n');
    if(navigator.share)void navigator.share({title,text,...(url?{url}:{})}).catch(e=>{if(e.name!=='AbortError')setShareText(copy)});
    else setShareText(copy);
  }
  const {identity,discovery,city,saved,sound,dataSaver,isPublic}=data;
  return <SessionContext.Provider value={{member,members:seed.members,data,update,account,cart}}>
    <KomiContext.Provider value={{route,go,back,city,catalog:SYNTHETIC_RESTAURANTS,name:member.name,identity,setIdentity,saved,toggleSaved,favorite,discovery,setDiscovery:next=>update({discovery:next}),share,notify,sound,dataSaver,isPublic}}>
      <div className="kr" data-screen={route.screen}>
        {route.screen!=='welcome' && <Header/>}
        <main tabIndex={-1} ref={main}>{renderScreen(route.screen)}</main>
        {route.screen!=='welcome' && <Dock/>}
        {notice && <div role="status" className="kr-notice">{notice}<button className="kr-icon" aria-label="Dispensar aviso" onClick={()=>setNotice('')}><X size={18}/></button></div>}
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
