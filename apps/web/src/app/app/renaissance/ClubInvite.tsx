import { ArrowRight, TicketCheck, Utensils } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { buildPrototypeClubHome } from '@koma-b2c/domain/prototype-club-home';
import { useKomi } from './context';
import './club-invite.css';

const tabs = ['Seu passe','Benefícios'] as const;

export function ClubInvite(){
  const {city,catalog,go}=useKomi();
  const [selected,setSelected]=useState(0);
  const id=useId();
  const buttons=useRef<(HTMLButtonElement|null)[]>([]);
  const uncovered=buildPrototypeClubHome(city,catalog).state==='uncovered';
  return <div className="kr-club-invite">
    <div className="kr-pass-tabs" role="tablist" aria-label="Convite do Clube">
      {tabs.map((label,index)=><button key={label} ref={button=>{buttons.current[index]=button;}}
        type="button" role="tab" id={id+'-tab-'+index} aria-selected={selected===index}
        aria-controls={id+'-panel-'+index} tabIndex={selected===index?0:-1} onClick={()=>setSelected(index)}
        onKeyDown={event=>{
          if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
          event.preventDefault();
          const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
          setSelected(next);buttons.current[next]?.focus();
        }}>{label}</button>)}
    </div>
    <section role="tabpanel" id={id+'-panel-0'} aria-labelledby={id+'-tab-0'} hidden={selected!==0} tabIndex={0}>
      <div className="kr-pass-card">
        <span className="kr-pass-card-label">KÔMI <span>01 · CLUBE</span></span>
        <div className="kr-pass-imprint" aria-hidden="true"><TicketCheck size={44} strokeWidth={1.8}/></div>
        <strong>Seu passe<br/>para o Clube</strong>
        <span className="kr-pass-stub"><span>{city}</span><span>PRÉVIA</span></span>
      </div>
      <p>{uncovered?'Sem cobertura nesta cidade':'O Clube está em preparação.'} Conheça a proposta antes da estreia.</p>
    </section>
    <section role="tabpanel" id={id+'-panel-1'} aria-labelledby={id+'-tab-1'} hidden={selected!==1} tabIndex={0}>
      <div className="kr-pass-photo-pair" aria-hidden="true">
        <img src="/images/smash-duplo.jpg" width={180} height={156} alt=""/>
        <img src="/images/sabores-da-terra.webp" width={180} height={156} alt=""/>
      </div>
      <h3>Descubra pratos da sua cidade</h3>
      <p>O Clube foi pensado para oferecer vantagens em pratos selecionados. Ainda não há ofertas ativas.</p>
      <div className="kr-pass-fact"><Utensils size={17} aria-hidden="true"/> Cada casa define os pratos e as condições.</div>
    </section>
    <button type="button" className="kr-btn kr-pass-cta" onClick={()=>go('club')}>Ver Clube completo <ArrowRight size={20} aria-hidden="true"/></button>
  </div>;
}
