import { DEMO_PAYMENT_CARDS } from '@koma-b2c/domain/prototype-payment-methods';
import { deliveryAddressLine, DELIVERY_CITIES, preferredDeliveryAddress, recordDeliveryAddress, type DeliveryAddress } from '@koma-b2c/domain/prototype-home-personal';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { deliveryLocationMismatch } from '@koma-b2c/domain/prototype-browse-location';
import { BookOpen, ChevronRight, ShoppingBag, Store, ReceiptText, RefreshCw, XCircle, ArrowRight, Check, Bike } from 'lucide-react';
import { PrototypeOrderError, simulateProgress, type SimulationAction, type SimulationState } from '@koma-b2c/api-client';
import { formatMoney } from '@/components/ds/formatMoney';
import { deliveryModes } from '../useConsumerCart';
import { QA_ORDER_API } from './qa-api';
import { Heading, LinkRow, Sheet, StoreArt } from './common';
import { MarmitinhaArt } from './MarmitinhaArt';
import { Dish, Restaurant, Stepper } from './Restaurant';
import { useKomi, useSession } from './context';
import { titles, type Ticket } from './storage';
import './commerce.css';

const modes = {delivery:'Entrega',retirada:'Retirada',presencial:'No salão'};
const stages:Record<string,string> = {pending:'Simular aceite e preparo',accepted:'Simular prato pronto',out:'Simular entrega'};
export function Missing(){
  return <section className="kr-page kr-stack">
    <Heading>Item indisponível</Heading>
    <p>Este endereço não corresponde a um item do catálogo atual.</p>
    <LinkRow icon={<BookOpen/>} to="home">Voltar aos restaurantes</LinkRow>
  </section>;
}
function UndoRemoval(){
  const {cart}=useSession();
  if (!cart.removedName) return null;
  return <div className="kr-cart-undo" role="status">
    <span>Item removido: {cart.removedName}.</span>
    <button type="button" className="kr-textlink" disabled={cart.busy} onClick={()=>cart.undoRemoval()}>Desfazer</button>
  </div>;
}
function EmptyCart({orders=false}:{orders?:boolean}){
  const {go}=useKomi();
  const {cart}=useSession();
  return <section className="kr-page kr-stack">
    <Heading>{orders?'Pedidos':'Sacola'}</Heading>
    {!orders&&<UndoRemoval/>}
    <div className="kr-empty"><span className="kr-cart-mascot"><MarmitinhaArt/></span>
      <h2>{orders?'Nenhum pedido ainda':'Sua sacola está vazia'}</h2>
      <p>{orders?'Aqui ficam suas simulações.':'Escolha um prato para começar.'}</p>
    </div>
    {orders&&cart.totalCount>0?<button className="kr-btn" onClick={()=>go('cart')}>Ver sacola · {formatMoney(cart.totalCents)}</button>:
      <button className="kr-btn" onClick={()=>go('home')}>Explorar restaurantes <ArrowRight size={18}/></button>}
  </section>;
}
async function checkCheckoutLocation(address: DeliveryAddress) {
  if (!navigator.geolocation || !navigator.permissions || document.hidden) return null;
  try {
    const permission = await navigator.permissions.query({name:'geolocation'});
    if (permission.state !== 'granted') return null;
    return await new Promise<ReturnType<typeof deliveryLocationMismatch>>(resolve => {
      const timer = window.setTimeout(() => resolve(null), 2500);
      const done = (value:ReturnType<typeof deliveryLocationMismatch>) => { window.clearTimeout(timer); resolve(value); };
      navigator.geolocation.getCurrentPosition(({coords}) => done(deliveryLocationMismatch(coords, address)),
        () => done(null), {enableHighAccuracy:true, timeout:2200, maximumAge:0});
    });
  } catch { return null; }
}
function Purchase({checkout,notice}:{checkout:boolean;notice?:ReactNode}){
  const {cart,data,update}=useSession();
  const {go,notify,city}=useKomi();
  const [editing,setEditing]=useState(false);
  const [lastTotal,setLastTotal]=useState<number>();
  const [addressChoice,setAddressChoice]=useState<string>();
  const [locationCheck,setLocationCheck]=useState(false);
  const [askAddress,setAskAddress]=useState<ReturnType<typeof deliveryLocationMismatch>>(null);
  const addressField=useRef<HTMLSelectElement>(null);
  const checkSequence=useRef(0);
  const checkLock=useRef(false);
  useEffect(()=>()=>{ checkSequence.current++; },[]);
  const [method,setMethod]=useState('Pix de teste');
  const savedPayOptions=DEMO_PAYMENT_CARDS.filter(card=>data.demoPaymentCards.includes(card.id));
  const paymentOptions=['Pix de teste','Cartão de teste',...savedPayOptions.map(card=>card.label)];
  const selectedMethod=paymentOptions.includes(method)?method:'Pix de teste';
  const {bag,modality}=cart;
  if(!bag)return <><EmptyCart/>{notice}</>;
  const store=bag.restaurant;
  const savedAddresses=data.homePersonal.addresses.filter(item=>item.city===store.city);
  const preferred=preferredDeliveryAddress(data.homePersonal,store.city);
  const storeCity=DELIVERY_CITIES.find(candidate=>candidate===store.city);
  const examples:DeliveryAddress[]=storeCity?[
    {id:'qa-home',label:'Casa',street:'Rua Exemplo',number:'12',city:storeCity,complement:''},
    {id:'qa-work',label:'Trabalho',street:'Av. Modelo',number:'45',city:storeCity,complement:''},
  ]:[];
  const exampleValue=(item:DeliveryAddress)=>item.label+' · '+deliveryAddressLine(item);
  const savedChoice=savedAddresses.find(item=>item.id===preferred?.id);
  const priorChoice=preferred && !savedChoice ? preferred : undefined;
  if (priorChoice) {
    const existing=examples.findIndex(item=>item.id===priorChoice.id);
    if (existing>=0) examples[existing]=priorChoice;
    else examples.push(priorChoice);
  }
  const defaultAddress=savedChoice ? 'saved:'+savedChoice.id : priorChoice ? exampleValue(priorChoice) : '';
  const address=addressChoice??defaultAddress;
  const destination=address.startsWith('saved:') ? savedAddresses.find(item=>'saved:'+item.id===address)
    :examples.find(item=>exampleValue(item)===address);
  const deliveryAddress=destination?exampleValue(destination):'';
  if(checkout && store.city!==city)return <div className="kr-page kr-stack"><Heading>Confirmar cidade</Heading>
    <p>Esta sacola é de {store.city}. O pedido de teste será feito nessa cidade.</p>
    <button className="kr-btn" onClick={()=>update({city:store.city})}>Mudar para {store.city}</button></div>;
  const priceChanged = lastTotal!==undefined && lastTotal!==cart.totalCents && !!cart.error;
  const options=<div className="kr-options kr-fulfillment-options">{store.modalities.map(label=>{
    const mode=deliveryModes[label];
    return <button key={mode} aria-pressed={mode===modality} disabled={cart.busy}
      onClick={()=>{cart.setModality(mode);setEditing(false)}}>{modes[mode]}</button>
  })}</div>;
  async function send(){
    setLastTotal(cart.totalCents);
    const result=await cart.checkout();
    if(!result)return;
    const ticket:Ticket={order:result,proof:cart.receiptKey.current,state:'pending',date:new Date().toISOString(),payment:selectedMethod,address:modality==='delivery'?deliveryAddress:''};
    const saved=update({tickets:[ticket,...data.tickets.filter(t=>t.order.order_id!==result.order_id)],
      ...(storeCity ? {homePersonal:{
        ...(modality==='delivery' && destination ? recordDeliveryAddress(data.homePersonal,destination) : data.homePersonal),
        lastOrderCity:storeCity,
      }}:{})});
    if(saved)go('orders',result.order_id);
    else notify('Pedido simulado sem cobrança. Não foi possível registrar o histórico neste aparelho.');
  }
  async function confirm(){
    if (cart.busy || checkLock.current) return;
    if (modality!=='delivery' || !destination) { await send(); return; }
    checkLock.current=true;
    const seq=++checkSequence.current;
    setLocationCheck(true);
    const far=await checkCheckoutLocation(destination);
    if (seq!==checkSequence.current) return;
    setLocationCheck(false);
    checkLock.current=false;
    if (far) { setAskAddress(far); return; }
    await send();
  }
  return <section className="kr-purchase">
    <div data-scroll-page className="kr-purchase-body kr-page kr-stack">
    <Heading eyebrow={store.city}>{checkout?'Revisar pedido':'Sua sacola'}</Heading>
    <button className="kr-linkrow kr-row" onClick={()=>go('store',store.id)}><StoreArt store={store}/><span><small className="kr-label">Pedido para</small>{store.name}<small className="kr-muted">Ver cardápio</small></span><ChevronRight size={18}/></button>
    <div>{bag.lines.map(line=>{
      const item=store.menu.find(i=>i.id===line.itemId);
      return <div key={line.id} className="kr-cart-line">
        {item?.imageUrl && <img alt="" src={item.imageUrl}/>}
        <div>
          <div className="kr-row kr-spread"><strong>{checkout?line.quantity+'× ':''}{line.name}</strong><b>{formatMoney(line.quantity*line.unitPriceCents)}</b></div>
          {line.summary&&<p className="kr-muted">{line.summary}</p>}
          {!checkout&&<Stepper label={line.name} limit={line.quantityLimit} quantity={line.quantity} remove disabled={cart.busy} onChange={d=>cart.updateQuantity(line.id,d,true)}/>}
        </div>
      </div>
    })}</div>
    {!checkout&&<UndoRemoval/>}
    <div className="kr-fulfillment-panel">
    {checkout?<div className="kr-row kr-spread">
      <strong>{modes[modality]}</strong>
      <button className="kr-textlink" aria-haspopup="dialog" disabled={cart.busy || locationCheck} onClick={()=>setEditing(true)}>Alterar</button>
    </div>:<><h2>Como vai receber?</h2>{options}</>}
    {editing&&<Sheet title="Como vai receber?" close={()=>setEditing(false)}>{options}</Sheet>}
    {checkout && modality==='delivery' && <label className="kr-field">Endereço fictício de entrega
      <select ref={addressField} value={address} onChange={e=>setAddressChoice(e.target.value)} disabled={cart.busy || locationCheck}>
        <option value="">Escolha um endereço de teste</option>
        {savedAddresses.map(item=><option key={item.id} value={'saved:'+item.id}>{item.label} · {deliveryAddressLine(item)}</option>)}
        {examples.map(item=><option key={item.id}>{exampleValue(item)}</option>)}
      </select>
    </label>}
    {checkout && <label className="kr-field">Forma de pagamento simulada
      <select value={selectedMethod} onChange={e=>setMethod(e.target.value)} disabled={cart.busy || locationCheck}>
        {paymentOptions.map(option=><option key={option}>{option}</option>)}
      </select>
    </label>}
    {modality==='delivery'&&<div className="kr-shipping-cost">
      <div className="kr-row kr-spread"><span>Frete</span><strong>Não cotado</strong></div>
      <small className="kr-muted">A entrega depende do endereço e da cotação da casa. Não há cobrança nesta simulação.</small>
    </div>}
    </div>
    {notice}
    </div>
    <div className="kr-finalize">
      {cart.error && <p role="alert" className="kr-error">{priceChanged?
        'Preço alterado de '+formatMoney(lastTotal!)+' para '+formatMoney(cart.totalCents)+'. Confira antes de confirmar.':cart.error}</p>}
      <div className="kr-row kr-spread">
        <span><strong>Total dos itens</strong> · {cart.totalCount} {cart.totalCount===1?'item':'itens'}</span>
        <b>{formatMoney(cart.totalCents)}</b>
      </div>
      <small className="kr-muted">Simulação sem cobrança nem envio à loja.</small>
      <button className="kr-btn kr-floor" disabled={cart.busy || locationCheck || (checkout && modality==='delivery' && !deliveryAddress)}
        onClick={()=>checkout?void confirm():go('checkout')}>{locationCheck?'Conferindo localização…':cart.busy?'Conferindo valores…':checkout?priceChanged?'Confirmar novo total':cart.error?'Tentar novamente':'Simular pedido':'Continuar'} <ArrowRight size={18}/></button>
    </div>
    {askAddress && <Sheet title="Entregar em outro endereço?" close={()=>setAskAddress(null)}>
      <p>{askAddress==='city' ? 'Você parece estar em outra cidade.' : 'Você parece estar longe deste endereço.'} Onde quer receber?</p>
      <button className="kr-btn" onClick={()=>{setAskAddress(null); requestAnimationFrame(()=>addressField.current?.focus());}}>Trocar endereço</button>
      <button className="kr-btn secondary" onClick={()=>{setAskAddress(null); void send();}}>Manter endereço</button>
    </Sheet>}
  </section>;
}
function Receipt({ticket}:{ticket:Ticket}){
  const {catalog,go}=useKomi();
  const {data,update,cart}=useSession();
  const [cancel,setCancel]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const {order,state}=ticket;
  const store=catalog.find(s=>s.id===order.restaurant_id);
  if(!store)return <Missing/>;
  const delivery=order.fulfillment_modality==='delivery';
  const finished=state==='cancelled' || state==='complete';
  const steps:SimulationState[]=state==='cancelled'?['pending','cancelled']:['pending','accepted','ready',...(delivery?['out' as const]:[]),'complete'];
  async function act(action:SimulationAction){
    if(busy)return;
    setError('');setCancel(false);setBusy(true);
    try {
      const next=await simulateProgress(QA_ORDER_API,order.order_id,ticket.proof,state,action);
      update({tickets:data.tickets.map(t=>t.order.order_id===order.order_id?{...t,state:next}:t)});
    } catch(e) {
      setError(e instanceof PrototypeOrderError && e.status===409?'O pedido mudou. Atualize o andamento antes de continuar.':'Não conseguimos consultar a simulação. Tente atualizar o andamento.');
    } finally {setBusy(false)}
  }
  return <section className="kr-page kr-stack kr-receipt">
    <Heading eyebrow={'Simulação · '+order.order_id.slice(0,6)}>Pedido</Heading>
    <div className="kr-ticket">
      <span className="kr-label">{modes[order.fulfillment_modality]} · {store.name}</span>
      <div className="kr-ticket-head"><div><h2 aria-live="polite">{titles[state]}</h2></div><img src={state==='complete'?'/brand/abertura/wave-02@4x.png':'/brand/abertura/look1-01@4x.png'} alt=""/></div>
      <ol>{steps.map((s,i)=><li key={s} aria-current={s===state?'step':undefined} data-done={i<=steps.indexOf(state)}>
        <span>{i<steps.indexOf(state)?<Check size={13}/>:i+1}</span>{titles[s]}
      </li>)}</ol>
      {ticket.address&&<p>{ticket.address}</p>}
    </div>
    <div>
      <details className="kr-details">
      <summary>Resumo · {formatMoney(order.total_cents)}</summary>
      {order.lines.map((l,i)=><div className="kr-row kr-spread" key={i}><span>{l.quantity}× {store.menu.find(d=>d.id===l.item_id)?.name}</span><span>{formatMoney(l.line_total_cents)}</span></div>)}
      </details>
      <p className="kr-muted">{ticket.payment} · Nenhum valor cobrado ou repassado.</p>
    </div>
    {error && <p className="kr-error" role="alert">{error}</p>}
    {!finished && <div>
      <LinkRow icon={<RefreshCw size={18}/>} onClick={()=>void act('refresh')}>Atualizar andamento</LinkRow>
      {state==='pending' && <LinkRow icon={<XCircle size={18}/>} onClick={()=>setCancel(true)}>Cancelar simulação</LinkRow>}
      <details className="kr-details"><summary>Controles de teste</summary>
        <button className="kr-btn secondary" disabled={busy} onClick={()=>void act('advance')}>
          <Bike size={18}/>{state==='ready'?(delivery?'Simular saída para entrega':order.fulfillment_modality==='retirada'?'Simular retirada':'Simular consumo no salão'):stages[state]}
        </button>
      </details>
    </div>}
    {state==='complete' && <LinkRow icon={<BookOpen size={19}/>}
      onClick={()=>go('register',store.id,order.lines.length===1?order.lines[0].item_id:undefined)}>Registrar no Diário</LinkRow>}
    {finished && <button className="kr-btn" onClick={()=>{if(cart.repeatOrder(order))go('cart')}}><ShoppingBag size={19}/>Refazer sacola com preços atuais</button>}
    <LinkRow to="orders" icon={<ReceiptText size={20}/>}>Todos os pedidos</LinkRow>
    {cancel && <Sheet title="Cancelar a simulação?" close={()=>setCancel(false)}>
      <p>Esse pedido continuará no histórico. Não há pagamento a estornar.</p>
      <button className="kr-btn" disabled={busy} onClick={()=>void act('cancel')}>Sim, cancelar</button>
      <button className="kr-btn secondary" onClick={()=>setCancel(false)}>Manter pedido</button>
    </Sheet>}
  </section>;
}
function Orders(){
  const {catalog,go,route}=useKomi();
  const {cart,data}=useSession();
  const selected=data.tickets.find(t=>t.order.order_id===route.id);
  if(selected)return <Receipt key={selected.order.order_id} ticket={selected}/>;
  if(!data.tickets.length)return <EmptyCart orders/>;
  return <div className="kr-page kr-stack">
    <Heading>Pedidos</Heading>
    {!!cart.totalCount&&<LinkRow icon={<ShoppingBag/>} to="cart">Ver sacola · {formatMoney(cart.totalCents)}</LinkRow>}
    <div>{data.tickets.map(({order,date,state})=><LinkRow key={order.order_id} icon={<Store size={22}/>} detail={new Date(date).toLocaleDateString('pt-BR')+' · '+titles[state]+' · '+formatMoney(order.total_cents)} onClick={()=>go('orders',order.order_id)}>
      {catalog.find(s=>s.id===order.restaurant_id)?.name}
    </LinkRow>)}</div>
    <small className="kr-muted">Histórico de simulações deste perfil. Sem pagamentos reais.</small>
  </div>;
}
export function Commerce({notice}:{notice?:ReactNode}={}){
  const {route,catalog}=useKomi();
  if(route.screen==='cart'||route.screen==='checkout')return <Purchase key={route.screen} checkout={route.screen==='checkout'} notice={notice}/>;
  if(route.screen==='orders')return <Orders/>;
  const store=catalog.find(s=>s.id===route.id);
  if (!store) return <Missing/>;
  if (route.screen==='store')return <Restaurant key={store.id} store={store}/>;
  const item=store.menu.find(d=>d.id===route.item);
  return item?<Dish key={item.id} item={item} store={store}/>:<Missing/>;
}
