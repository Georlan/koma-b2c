import { useState } from 'react';
import { BookOpen, ChevronRight, ShoppingBag, Store, ReceiptText, RefreshCw, XCircle, ArrowRight, Check, Bike } from 'lucide-react';
import { PrototypeOrderError, simulateProgress, type SimulationAction, type SimulationState } from '@koma-b2c/api-client';
import { formatMoney } from '@/components/ds/formatMoney';
import { deliveryModes } from '../useConsumerCart';
import { QA_ORDER_API } from './qa-api';
import { Heading, LinkRow, Sheet, StoreArt } from './common';
import { Dish, Restaurant, Stepper } from './Restaurant';
import { useKomi, useSession } from './context';
import type { Ticket } from './storage';
import './commerce.css';

const modes = {delivery:'Entrega',retirada:'Retirada',presencial:'No salão'};
const titles:Record<SimulationState,string> = {
  pending:'Aguardando aceite',accepted:'Em preparo',ready:'Pronto',out:'Saiu para entrega',complete:'Concluído',cancelled:'Cancelado',
};
const stages:Record<string,string> = {pending:'Simular aceite e preparo',accepted:'Simular prato pronto',out:'Simular entrega'};
export function Missing(){
  return <section className="kr-page kr-stack">
    <Heading>Item indisponível</Heading>
    <p>Este endereço não corresponde a um item do catálogo atual.</p>
    <LinkRow icon={<BookOpen/>} to="guide">Voltar ao Guia</LinkRow>
  </section>;
}
function EmptyCart({orders=false}:{orders?:boolean}){
  const {go}=useKomi();
  const {cart}=useSession();
  return <section className="kr-page kr-stack">
    <Heading>{orders?'Pedidos':'Sacola'}</Heading>
    <div className="kr-empty"><img src="/brand/abertura/look1-01@4x.png" alt="Komandinha"/>
      <h2>{orders?'Nenhum pedido ainda':'Sua sacola está vazia'}</h2>
      <p>{orders?'As simulações de pedido vão aparecer aqui.':'Escolha um restaurante no Guia para começar.'}</p>
    </div>
    {orders&&cart.totalCount>0?<button className="kr-btn" onClick={()=>go('cart')}>Ver sacola · {formatMoney(cart.totalCents)}</button>:
      <button className="kr-btn" onClick={()=>go('guide')}>Explorar restaurantes <ArrowRight size={18}/></button>}
  </section>;
}
function Purchase({checkout}:{checkout:boolean}){
  const {cart,data,update}=useSession();
  const {go,notify,city}=useKomi();
  const [address,setAddress]=useState('');
  const [method,setMethod]=useState('Pix de teste');
  const {bag,modality}=cart;
  if(!bag)return <EmptyCart/>;
  const store=bag.restaurant;
  if(checkout && store.city!==city)return <div className="kr-page kr-stack"><Heading>Confirmar cidade</Heading>
    <p>Esta sacola é de {store.city}. O pedido de teste será feito nessa cidade.</p>
    <button className="kr-btn" onClick={()=>update({city:store.city})}>Mudar para {store.city}</button></div>;
  async function send(){
    const result=await cart.checkout();
    if(!result)return;
    const ticket:Ticket={order:result,proof:cart.receiptKey.current,state:'pending',date:new Date().toISOString(),payment:method,address:modality==='delivery'?address:''};
    const saved=update({tickets:[ticket,...data.tickets.filter(t=>t.order.order_id!==result.order_id)]});
    if(saved)go('orders',result.order_id);
    else notify('Pedido simulado sem cobrança. Não foi possível registrar o histórico neste aparelho.');
  }
  return <section className="kr-page kr-stack">
    <Heading eyebrow={store.city}>{checkout?'Revisar pedido':'Sua sacola'}</Heading>
    <button className="kr-linkrow kr-row" onClick={()=>go('store',store.id)}><StoreArt store={store}/><span>{store.name}<small className="kr-muted">Ver cardápio</small></span><ChevronRight size={18}/></button>
    <div>{bag.lines.map(line=>{
      const item=store.menu.find(i=>i.id===line.itemId);
      return <div key={line.id} className="kr-cart-line">
        {item?.imageUrl && <img alt="" src={item.imageUrl}/>}
        <div>
          <div className="kr-row kr-spread"><strong>{checkout?line.quantity+'× ':''}{line.name}</strong><b>{formatMoney(line.quantity*line.unitPriceCents)}</b></div>
          {line.summary&&<p className="kr-muted">{line.summary}</p>}
          {!checkout&&<Stepper label={line.name} limit={line.quantityLimit} quantity={line.quantity} remove disabled={cart.busy} onChange={d=>cart.updateQuantity(line.id,d)}/>}
        </div>
      </div>
    })}</div>
    {!checkout && <button className="kr-textlink" onClick={()=>go('store',store.id)}>Adicionar mais itens <ChevronRight size={16}/></button>}
    <h2>Como vai receber?</h2>
    <div className="kr-options">{store.modalities.map(label=>{
      const mode=deliveryModes[label];
      return <button key={mode} aria-pressed={mode===modality} disabled={cart.busy} onClick={()=>cart.setModality(mode)}>{modes[mode]}</button>
    })}</div>
    {checkout && modality==='delivery' && <label className="kr-field">Endereço fictício de entrega
      <select value={address} onChange={e=>setAddress(e.target.value)} disabled={cart.busy}>
        <option value="">Escolha um endereço de teste</option>
        {['Casa · Rua Exemplo, 12','Trabalho · Av. Modelo, 45'].map(a=><option key={a}>{a} · {store.city}</option>)}
      </select>
    </label>}
    {checkout && <label className="kr-field">Forma de pagamento simulada
      <select value={method} onChange={e=>setMethod(e.target.value)} disabled={cart.busy}>
        <option>Pix de teste</option><option>Cartão de teste</option>
      </select>
    </label>}
    <div className="kr-ledger">
      <div className="kr-row kr-spread"><span>Itens ({cart.totalCount})</span><span>{formatMoney(cart.totalCents)}</span></div>
      {modality==='delivery'&&<div className="kr-row kr-spread"><span>Frete de teste</span><span>{formatMoney(0)}</span></div>}
      <div className="kr-row kr-spread"><h2>Total</h2><b>{formatMoney(cart.totalCents)}</b></div>
    </div>
    <small className="kr-muted">Simulação com dados fictícios. Sem taxa de serviço, cobrança ou envio à loja.</small>
    {cart.error && <p role="alert" className="kr-error">{cart.error}</p>}
    <button className="kr-btn kr-floor" disabled={cart.busy || (checkout && modality==='delivery' && !address)}
      onClick={()=>checkout?void send():go('checkout')}>{cart.busy?'Conferindo valores…':checkout?cart.error?'Revisar e tentar novamente':'Simular pedido':'Continuar'} <ArrowRight size={18}/></button>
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
  return <section className="kr-page kr-stack">
    <Heading eyebrow={'Simulação · '+order.order_id.slice(0,6)}>Pedido</Heading>
    <div className="kr-ticket">
      <span className="kr-label">{modes[order.fulfillment_modality]} · {store.name}</span>
      <h2 aria-live="polite">{titles[state]}</h2>
      <ol>{steps.map((s,i)=><li key={s} aria-current={s===state?'step':undefined} data-done={i<=steps.indexOf(state)}>
        <span>{i<steps.indexOf(state)?<Check size={13}/>:i+1}</span>{titles[s]}
      </li>)}</ol>
      {ticket.address&&<p>{ticket.address}</p>}
    </div>
    <div className="kr-stack">
      <div className="kr-row kr-spread"><h2>Resumo</h2><strong>{formatMoney(order.total_cents)}</strong></div>
      {order.lines.map((l,i)=><div className="kr-row kr-spread" key={i}><span>{l.quantity}× {store.menu.find(d=>d.id===l.item_id)?.name}</span><span>{formatMoney(l.line_total_cents)}</span></div>)}
      <p className="kr-muted">{ticket.payment} · Confirmação simulada. Nenhum valor cobrado, quitado ou repassado.</p>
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
export function Commerce(){
  const {route,catalog}=useKomi();
  if(route.screen==='cart'||route.screen==='checkout')return <Purchase key={route.screen} checkout={route.screen==='checkout'}/>;
  if(route.screen==='orders')return <Orders/>;
  const store=catalog.find(s=>s.id===route.id);
  if (!store) return <Missing/>;
  if (route.screen==='store')return <Restaurant key={store.id} store={store}/>;
  const item=store.menu.find(d=>d.id===route.item);
  return item?<Dish key={item.id} item={item} store={store}/>:<Missing/>;
}
