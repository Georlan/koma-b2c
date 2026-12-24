import { useState } from 'react';
import { CreditCard, LockKeyhole, Plus, Trash2, Wallet } from 'lucide-react';
import { DEMO_PAYMENT_CARDS, readDemoPaymentCards, type DemoPaymentCardId } from '@koma-b2c/domain/prototype-payment-methods';
import { useKomi, useSession } from './context';
import { Sheet } from './common';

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
    <div className="ki-payment-heading"><span className="kr-label">Minha conta</span><h1 className="kr-title">Formas de pagamento</h1><p className="kr-muted">Gerencie o que aparece ao finalizar seu pedido de teste.</p></div>
    <section className="ki-payment-group" aria-label="Cartões salvos">
      <h2>Cartões salvos</h2>
      {cards.length ? <ul className="ki-payment-list">{cards.map(card=><li key={card.id} className="ki-payment-card">
        <span className="ki-payment-symbol" aria-hidden="true"><CreditCard size={25}/></span>
        <div><strong>{card.label}</strong><small>Somente simulação</small></div>
        <button type="button" className="kr-icon" aria-label={'Remover '+card.brand+' de teste'} onClick={()=>setRemoving(card.id)}><Trash2 size={18}/></button>
      </li>)}</ul> : <div className="ki-payment-empty"><Wallet size={28} aria-hidden="true"/><div><strong>Nenhum cartão de teste salvo</strong><p className="kr-muted">Adicione uma opção fictícia para experimentar o checkout.</p></div></div>}
      <button type="button" className="kr-btn ki-payment-add" disabled={!available.length} onClick={()=>setAdding(true)}><Plus size={20}/>Adicionar cartão de teste</button>
    </section>
    <section className="ki-payment-group" aria-label="Outras formas de pagamento">
      <h2>Outras formas</h2>
      <div className="ki-payment-info"><span className="ki-payment-symbol" aria-hidden="true">Pix</span><div><strong>Pix de teste</strong><small>Escolha no checkout. Nenhuma chave precisa ser cadastrada.</small></div></div>
      <div className="ki-payment-info"><LockKeyhole size={21} aria-hidden="true"/><div><strong>Cartão real ainda indisponível</strong><small>O cadastro seguro depende da integração com o provedor de pagamentos. Não informe seus dados de cartão nesta prévia.</small></div></div>
    </section>
    {adding && <Sheet title="Adicionar cartão de teste" close={()=>setAdding(false)}>
      <p>Escolha um cartão fictício. Não haverá cobrança nem dados financeiros reais.</p>
      {available.map(card=><button type="button" key={card.id} className="kr-row kr-linkrow" onClick={()=>add(card.id)}><CreditCard size={22}/><span>{card.label}<small className="kr-muted">Opção de demonstração</small></span><Plus size={19}/></button>)}
    </Sheet>}
    {removeCard && <Sheet title="Remover cartão?" close={()=>setRemoving(undefined)}>
      <p>Remover {removeCard.label} deste perfil de teste?</p>
      <button type="button" className="kr-btn" onClick={remove}>Remover cartão de teste</button>
      <button type="button" className="kr-btn secondary" onClick={()=>setRemoving(undefined)}>Cancelar</button>
    </Sheet>}
  </section>;
}
