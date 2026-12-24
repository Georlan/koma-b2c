import { useState } from 'react';
import { Check, CreditCard, LockKeyhole, Wifi } from 'lucide-react';
import { DEMO_CARD_CODE, DEMO_CARD_NUMBERS, DEMO_PAYMENT_CARDS, demoCardMatch, demoCardPrefix, formatDemoCardInput, maskedDemoCard, type DemoPaymentCardId } from '@koma-b2c/domain/prototype-payment-methods';
import './payment-card-editor.css';

type Focus = 'number'|'holder'|'expiry'|'cvv'|null;
type CardFixture = typeof DEMO_PAYMENT_CARDS[number];

/** Purely visual QA form. No real financial credentials, network or stored form values. */
export function PaymentCardEditor({available,onSave}: {available:readonly CardFixture[];onSave:(id:DemoPaymentCardId)=>void}) {
  const ids=available.map(card=>card.id);
  const [number,setNumber]=useState('');
  const [holder,setHolder]=useState('');
  const [month,setMonth]=useState('');
  const [year,setYear]=useState('');
  const [code,setCode]=useState('');
  const [focus,setFocus]=useState<Focus>(null);
  const [error,setError]=useState('');
  const now=new Date(), currentYear=now.getFullYear();
  const years=Array.from({length:11},(_,i)=>String(currentYear+i));
  const id=demoCardMatch(number,ids);
  const brand=number ? available.find(card=>DEMO_CARD_NUMBERS[card.id].startsWith(number))?.brand : undefined;
  const expiryValid=Number(month)>=1&&Number(month)<=12&&years.includes(year)&&(Number(year)>currentYear||(Number(year)===currentYear&&Number(month)>=now.getMonth()+1));
  const valid=!!id&&holder.trim().length>=3&&expiryValid&&code===DEMO_CARD_CODE;
  const front=focus!=='cvv';
  const bind=(field:Focus)=>({onFocus:()=>setFocus(field),onBlur:()=>setFocus(previous=>previous===field?null:previous)});
  function changeNumber(raw:string) {
    const digits=raw.replace(/\D/g,'');
    if(digits.length<=16&&demoCardPrefix(digits,ids)){setNumber(digits);setError('');}
    else setError('Use apenas um número do exemplo de teste.');
  }
  function fill(card:CardFixture) {
    setNumber(DEMO_CARD_NUMBERS[card.id]);setHolder('KÔMI TESTE');setMonth('12');setYear(String(currentYear+1));setCode(DEMO_CARD_CODE);setError('');setFocus(null);
  }
  return <div className="ki-card-editor">
    <div className="ki-card-editor-intro"><span className="ki-card-demo"><LockKeyhole size={14}/>Ambiente de teste</span><p className="kr-muted">Experimente o fluxo com dados fictícios. Não digite dados reais.</p></div>
    <div className="ki-card-layout">
      <div className="ki-card-stage">
        <div className="ki-card-perspective" data-testid="card-preview" data-focus={focus??'none'} data-side={front?'front':'back'} aria-hidden="true">
          <div className="ki-card-rotor">
            <div className="ki-card-face ki-card-front">
              <svg className="ki-card-art" aria-hidden="true" viewBox="0 0 340 215" preserveAspectRatio="none"><circle cx="292" cy="148" r="108" fill="none" stroke="currentColor" strokeWidth="1.2"/><circle cx="292" cy="148" r="89" fill="none" stroke="currentColor" strokeWidth="1.2"/><circle cx="292" cy="148" r="70" fill="none" stroke="currentColor" strokeWidth="1.2"/><path d="M0 178 340 48M0 195 340 65" fill="none" stroke="currentColor" strokeWidth="1.1"/></svg>
              <div className="ki-card-top"><span className="ki-card-wordmark">KÔMI<small>CARTEIRA</small></span><span className="ki-card-brand">{brand??'Cartão'}</span></div>
              <div className="ki-card-hardware"><span className="ki-card-chip"><i/><i/><i/></span><Wifi size={20}/></div>
              <span className="ki-card-number ki-card-highlight" data-active={focus==='number'}>{maskedDemoCard(number)}</span>
              <div className="ki-card-bottom"><span className="ki-card-highlight" data-active={focus==='holder'}><small>Titular</small><strong>{holder.trim()||'NOME NO CARTÃO'}</strong></span><span className="ki-card-highlight" data-active={focus==='expiry'}><small>Validade</small><strong>{month||'MM'}/{year?year.slice(-2):'AA'}</strong></span></div>
            </div>
            <div className="ki-card-face ki-card-back"><div className="ki-card-magnetic"/><div className="ki-card-back-details"><span className="ki-card-wordmark">KÔMI</span><span className="ki-card-code-label">CÓDIGO</span><div className="ki-card-code">{code.length?'•'.repeat(code.length):'•••'}</div><small>Somente simulação, nenhum valor cobrado.</small></div></div>
          </div>
        </div>
        <div className="ki-card-stage-note"><CreditCard size={15}/><span>{front?'Frente do cartão':'Verso · código de segurança'}</span></div>
      </div>
      <form className="ki-card-fields" autoComplete="off" onSubmit={event=>{event.preventDefault();if(valid&&id)onSave(id);}}>
        <div className="ki-card-presets"><span>Exemplos seguros</span><div>{available.map(card=><button type="button" key={card.id} aria-label={'Preencher exemplo '+card.brand} className="ki-card-preset" onClick={()=>fill(card)}><CreditCard size={14}/>{card.brand}</button>)}</div></div>
        <label className="kr-field">Número de teste<input {...bind('number')} aria-invalid={!!error} inputMode="numeric" autoComplete="off" maxLength={19} placeholder="0000 0000 0000 0000" value={formatDemoCardInput(number)} onChange={event=>changeNumber(event.target.value)}/></label>
        {error&&<p className="ki-card-error" role="alert">{error}</p>}
        <label className="kr-field">Titular fictício<input {...bind('holder')} autoComplete="off" maxLength={32} placeholder="Nome fictício" value={holder} onChange={event=>setHolder(event.target.value)}/></label>
        <div className="ki-card-expiry-row">
          <label className="kr-field">Mês de validade<select {...bind('expiry')} value={month} onChange={event=>setMonth(event.target.value)}><option value="">MM</option>{Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')).map(value=><option key={value}>{value}</option>)}</select></label>
          <label className="kr-field">Ano de validade<select {...bind('expiry')} value={year} onChange={event=>setYear(event.target.value)}><option value="">AAAA</option>{years.map(value=><option key={value}>{value}</option>)}</select></label>
        </div>
        <label className="kr-field ki-card-code-field">Código de teste<input {...bind('cvv')} type="password" inputMode="numeric" autoComplete="off" maxLength={3} placeholder="•••" value={code} onChange={event=>{const digits=event.target.value.replace(/\D/g,'');if(DEMO_CARD_CODE.startsWith(digits))setCode(digits);}}/><small>Use 123, código fictício.</small></label>
        <button type="submit" className="kr-btn ki-card-save" disabled={!valid}>{valid?<Check size={18}/>:<LockKeyhole size={18}/>}Salvar cartão de teste</button>
      </form>
    </div>
  </div>;
}
