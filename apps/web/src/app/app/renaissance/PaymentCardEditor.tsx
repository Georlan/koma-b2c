import { useState } from 'react';
import { Check, CreditCard, LockKeyhole } from 'lucide-react';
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
  const [numberError,setNumberError]=useState('');
  const [codeError,setCodeError]=useState('');
  const now=new Date(), currentYear=now.getFullYear();
  const years=Array.from({length:11},(_,i)=>String(currentYear+i));
  const id=demoCardMatch(number,ids);
  const brand=number ? available.find(card=>DEMO_CARD_NUMBERS[card.id].startsWith(number))?.brand : undefined;
  const expiryValid=Number(month)>=1&&Number(month)<=12&&years.includes(year)&&(Number(year)>currentYear||(Number(year)===currentYear&&Number(month)>=now.getMonth()+1));
  const expiryError=!!month&&!!year&&!expiryValid;
  const valid=!!id&&!numberError&&!codeError&&holder.trim().length>=3&&expiryValid&&code===DEMO_CARD_CODE;
  const front=focus!=='cvv';
  const bind=(field:Focus)=>({onFocus:()=>setFocus(field),onBlur:()=>setFocus(previous=>previous===field?null:previous)});
  function changeNumber(raw:string) {
    const digits=raw.replace(/\D/g,'');
    if(/^[0-9 ]*$/.test(raw)&&digits.length<=16&&demoCardPrefix(digits,ids)){setNumber(digits);setNumberError('');}
    else {if(id)setNumber('');setNumberError('Use apenas um número do exemplo de teste.');}
  }
  function changeCode(raw:string) {
    const digits=raw.replace(/\D/g,'');
    if(/^\d*$/.test(raw)&&DEMO_CARD_CODE.startsWith(digits)){setCode(digits);setCodeError('');}
    else {if(code===DEMO_CARD_CODE)setCode('');setCodeError('Use 123, código fictício.');}
  }
  function fill(card:CardFixture) {
    setNumber(DEMO_CARD_NUMBERS[card.id]);setHolder('KÔMI TESTE');setMonth('12');setYear(String(currentYear+1));setCode(DEMO_CARD_CODE);setNumberError('');setCodeError('');setFocus(null);
  }
  return <div className="ki-card-editor">
    <div className="ki-card-editor-intro"><span className="ki-card-demo"><LockKeyhole size={14} aria-hidden="true"/> Somente dados fictícios. Nenhuma cobrança.</span></div>
    <div className="ki-card-layout">
      <div className="ki-card-stage">
        <div className="ki-card-perspective" data-testid="card-preview" data-focus={focus??'none'} data-side={front?'front':'back'} aria-hidden="true">
          <div className="ki-card-rotor">
            <div className="ki-card-face ki-card-front">
              <div className="ki-card-top"><span className="ki-card-wordmark">KÔMI</span><span className="ki-card-specimen">TESTE · SEM VALOR</span></div>
              <div className="ki-card-hardware">
                <svg className="ki-card-chip" viewBox="0 0 48 37" aria-hidden="true">
                  <rect x=".6" y=".6" width="46.8" height="35.8" rx="6" fill="currentColor" stroke="var(--koma-r-black)" strokeOpacity=".6"/>
                  <rect x="3" y="3" width="42" height="31" rx="4" fill="none" stroke="var(--koma-r-cream)" strokeOpacity=".64"/>
                  <g stroke="var(--koma-r-black)" strokeWidth=".8" strokeOpacity=".68" fill="none" strokeLinejoin="round">
                    <path d="M.8 12H13L18 17V25L12 36M.8 25H12M47.2 12H35L30 17V25L36 36M47.2 25H36M24 .8V10M24 28V36.2"/>
                    <rect x="17.5" y="10" width="13" height="18" rx="2.5"/>
                  </g>
                </svg>
                <svg className="ki-card-contactless" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M5 11q3 2 0 4M9 8q6 5 0 10M13 5q9 8 0 16M17 2q12 11 0 22"/></svg>
              </div>
              <span className="ki-card-number ki-card-highlight" data-active={focus==='number'}>{maskedDemoCard(number)}</span>
              <div className="ki-card-bottom">
                <span className="ki-card-highlight ki-card-owner" data-active={focus==='holder'}><small>Titular</small><strong>{holder.trim()||'NOME NO CARTÃO'}</strong></span>
                <span className="ki-card-highlight ki-card-validity" data-active={focus==='expiry'}><small>Validade</small><strong>{month||'MM'}/{year?year.slice(-2):'AA'}</strong></span>
                <span className="ki-card-brand" data-brand={brand??'none'}>{brand??'Cartão'}</span>
              </div>
            </div>
            <div className="ki-card-face ki-card-back">
              <div className="ki-card-back-top"><span className="ki-card-wordmark">KÔMI</span><span className="ki-card-specimen">TESTE · SEM VALOR</span></div>
              <div className="ki-card-magnetic"/>
              <div className="ki-card-back-details"><div className="ki-card-signature"><span>ASSINATURA</span><div/></div><div className="ki-card-security"><span>CÓDIGO</span><div className="ki-card-code">{code.length?'•'.repeat(code.length):'•••'}</div></div></div>
              <div className="ki-card-back-footer"><span>Não é um cartão de pagamento.</span><span>{brand??'KÔMI'}</span></div>
            </div>
          </div>
        </div>
        <div className="ki-card-stage-note"><span className="ki-card-face-index" aria-hidden="true"><i data-active={front}/><i data-active={!front}/></span><span>{front?'Frente do cartão':'Verso · código de segurança'}</span></div>
      </div>
      <form className="ki-card-fields" autoComplete="off" onSubmit={event=>{event.preventDefault();if(valid&&id)onSave(id);}}>
        <div className="ki-card-presets"><span>Selecione um exemplo</span><div>{available.map(card=><button type="button" key={card.id} aria-pressed={!numberError&&id===card.id} aria-label={'Preencher exemplo '+card.brand+' •••• '+DEMO_CARD_NUMBERS[card.id].slice(-4)} className="ki-card-preset" onClick={()=>fill(card)}><CreditCard size={15}/><span>{card.brand}<small>•••• {DEMO_CARD_NUMBERS[card.id].slice(-4)}</small></span>{!numberError&&id===card.id&&<Check size={16}/>}</button>)}</div></div>
        <label className="kr-field">Número de teste<input {...bind('number')} aria-invalid={!!numberError} aria-describedby={numberError?'ki-card-number-error':undefined} inputMode="numeric" autoComplete="off" maxLength={19} placeholder="0000 0000 0000 0000" value={formatDemoCardInput(number)} onChange={event=>changeNumber(event.target.value)}/></label>
        {numberError&&<p id="ki-card-number-error" className="ki-card-error" role="alert">{numberError}</p>}
        <label className="kr-field">Titular fictício<input {...bind('holder')} autoComplete="off" maxLength={32} placeholder="Nome fictício" value={holder} onChange={event=>setHolder(event.target.value)}/></label>
        <div className="ki-card-expiry-row">
          <label className="kr-field">Mês<select {...bind('expiry')} aria-label="Mês de validade" aria-invalid={expiryError} aria-describedby={expiryError?'ki-card-expiry-error':undefined} value={month} onChange={event=>setMonth(event.target.value)}><option value="">MM</option>{Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')).map(value=><option key={value}>{value}</option>)}</select></label>
          <label className="kr-field">Ano<select {...bind('expiry')} aria-label="Ano de validade" aria-invalid={expiryError} aria-describedby={expiryError?'ki-card-expiry-error':undefined} value={year} onChange={event=>setYear(event.target.value)}><option value="">AAAA</option>{years.map(value=><option key={value}>{value}</option>)}</select></label>
          <label className="kr-field ki-card-code-field">Código<input {...bind('cvv')} type="password" aria-label="Código de teste" aria-invalid={!!codeError} aria-describedby="ki-card-code-guide" inputMode="numeric" autoComplete="off" maxLength={3} placeholder="•••" value={code} onChange={event=>changeCode(event.target.value)}/></label>
        </div>
        {expiryError&&<p id="ki-card-expiry-error" className="ki-card-error" role="alert">Validade vencida. Escolha um mês válido.</p>}
        <p id="ki-card-code-guide" className={codeError?'ki-card-error':'ki-card-help'} role={codeError?'alert':undefined}>{codeError||'Código fictício: 123.'}</p>
        <button type="submit" className="kr-btn ki-card-save" disabled={!valid}>{valid?<Check size={18}/>:<LockKeyhole size={18}/>}Salvar cartão de teste</button>
      </form>
    </div>
  </div>;
}
