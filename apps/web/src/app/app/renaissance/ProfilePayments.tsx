import { useState } from 'react';
import { LockKeyhole, Plus, Trash2, Wallet } from 'lucide-react';
import { DEMO_PAYMENT_CARDS, readDemoPaymentCards, type DemoPaymentCardId } from '@koma-b2c/domain/prototype-payment-methods';
import { useKomi, useSession } from './context';
import { Sheet } from './common';
import { PaymentCardEditor } from './PaymentCardEditor';

/** A deliberately isolated QA wallet: no PAN, expiry, CVV, token or processor calls. */
export function ProfilePayments() {
  const {data,update}=useSession();
  const {notify}=useKomi();
  const [adding,setAdding]=useState(false);
  const [removing,setRemoving]=useState<DemoPaymentCardId>();
  const cards=DEMO_PAYMENT_CARDS.filter(card=>data.demoPaymentCards.includes(card.id));
  const available=DEMO_PAYMENT_CARDS.filter(card=>!data.demoPaymentCards.includes(card.id));
  const removeCard=cards.find(card=>card.id===removing);
  function add(id:DemoPaymentCardId) {
    if(update({demoPaymentCards:readDemoPaymentCards([...data.demoPaymentCards,id])})) {
      setAdding(false); notify('Cartão de teste adicionado.');
    }
  }
  function remove() {
    if(removing && update({demoPaymentCards:data.demoPaymentCards.filter(id=>id!==removing)})) {
      setRemoving(undefined);notify('Cartão de teste removido.');
    }
  }
  return <section className="kr-stack ki-payments">
    <div className="ki-payment-heading"><h1 className="kr-title">Formas de pagamento</h1><p className="kr-muted">Escolha o que usar nos seus pedidos de teste.</p></div>
    <section className="ki-payment-group" aria-label="Cartões salvos">
      <h2>Cartões salvos {cards.length>0&&<span className="ki-payment-count">{cards.length}</span>}</h2>
      {cards.length ? <ul className="ki-payment-list">{cards.map(card=><li key={card.id} className="ki-payment-card">
        <span className="ki-payment-symbol ki-payment-mini" aria-hidden="true"><span className="ki-payment-mini-chip"/><span>{card.brand}</span></span>
        <div><strong>{card.label}</strong><small>Cartão de teste</small></div>
        <button type="button" className="kr-icon" aria-label={'Remover '+card.brand+' de teste'} onClick={()=>setRemoving(card.id)}><Trash2 size={18}/></button>
      </li>)}</ul> : <div className="ki-payment-empty"><span className="ki-payment-symbol ki-payment-mini ki-payment-placeholder" aria-hidden="true"><Wallet size={22}/></span><div><strong>Nenhum cartão de teste salvo</strong><p className="kr-muted">Adicione um exemplo para usar no checkout.</p></div></div>}
      {available.length>0?<button type="button" className="kr-btn ki-payment-add" onClick={()=>setAdding(true)}><Plus size={20}/>Adicionar cartão de teste</button>:<p className="ki-payment-all-saved">Os dois exemplos estão salvos.</p>}
    </section>
    <section className="ki-payment-group" aria-label="Outras formas de pagamento">
      <h2>Outras formas</h2>
      <div className="ki-payment-info"><span className="ki-payment-symbol" aria-hidden="true">Pix</span><div><strong>Pix de teste</strong><small>Disponível no checkout. Não exige cadastro.</small></div></div>
    </section>
    <aside className="ki-payment-notice"><LockKeyhole size={19} aria-hidden="true"/><div><strong>Prévia de teste</strong><p>Cartões reais ainda não estão disponíveis. Não informe dados financeiros.</p></div></aside>
    {adding && <Sheet title="Adicionar cartão de teste" close={()=>setAdding(false)}>
      <PaymentCardEditor available={available} onSave={add}/>
    </Sheet>}
    {removeCard && <Sheet title="Remover cartão?" close={()=>setRemoving(undefined)}>
      <p>Remover {removeCard.label} deste perfil de teste?</p>
      <button type="button" className="kr-btn" onClick={remove}>Remover cartão de teste</button>
      <button type="button" className="kr-btn secondary" onClick={()=>setRemoving(undefined)}>Cancelar</button>
    </Sheet>}
  </section>;
}
