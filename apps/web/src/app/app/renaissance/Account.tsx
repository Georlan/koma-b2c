import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowRight, Check, MapPin, Download, Trash2, Lock, LogOut, Fingerprint, Users, Store, TicketCheck, ChevronRight, Utensils, Moon, Sun } from 'lucide-react';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { DISCOVERY_CREATORS } from '@koma-b2c/domain/discovery-feed';
import { applyThemePreference, readThemePreference, resolveTheme, type ThemePreference } from '@/components/ThemeSync';
import { formatMoney } from '@/components/ds/formatMoney';
import { useSession, useKomi } from './context';
import { CITIES, categories } from './storage';
import { Heading, LinkRow, Sheet } from './common';
import { Horizon, Supper } from './Prints';
import { revealTheme } from './theme-reveal';
import './account.css';

function CityOptions({onChange}:{onChange:(city:string)=>void}) {
  const {city,catalog}=useKomi();
  return <div>{CITIES.map(c=>{
    const local=catalog.filter(s=>s.city===c);
    return <button key={c} className="kr-linkrow kr-row" onClick={()=>onChange(c)} aria-pressed={city===c}>
      <MapPin size={20}/><span>{c}<small className="kr-muted">{!local.length?'Diário e conteúdo regional':local.some(s=>s.isOpen && s.isPartner)?'Guia e pedidos de teste':'Guia · Sem pedidos disponíveis agora'}</small></span>
      {city===c && <Check size={18}/>}
    </button>
  })}</div>;
}
function Welcome(){
  const {go}=useKomi();
  const {update}=useSession();
  const [choose,setChoose]=useState(false);
  return <div className="kr-welcome">
    <div className="kr-welcome-art">
      <Horizon/>
      <img className="kr-welcome-sign" src="/brand/komi/komi-wordmark-light.png" alt="KÔMI"/>
      <img className="kr-welcome-plate" src="/images/sabores-da-terra-recorte.webp" alt="Cuscuz com queijo coalho e carne de sol"/>
      <img className="kr-welcome-friend" src="/brand/abertura/wave-02@4x.png" alt="Komandinha"/>
    </div>
    <div className="kr-page kr-stack">
      <h1 className="kr-title">O que dá vontade de <em>provar?</em></h1>
      <small className="kr-muted">Demonstração com dados fictícios. Sem compras reais.</small>
      <button className="kr-btn" aria-haspopup="dialog" onClick={()=>setChoose(true)}>Escolher cidade <ArrowRight size={20}/></button>
      <div className="kr-row kr-spread">
        <button className="kr-textlink" onClick={()=>go('home')}>Explorar como visitante</button>
        <button className="kr-textlink" onClick={()=>go('login')}>Entrar <ArrowRight size={16}/></button>
      </div>
    </div>
    {choose && <Sheet title="Qual é sua cidade?" close={()=>setChoose(false)}>
      <CityOptions onChange={city=>{if(update({city}))go('home')}}/>
    </Sheet>}
  </div>;
}
function Login({create}:{create:boolean}){
  const {go}=useKomi();
  const {members,account}=useSession();
  const [alias,setAlias]=useState('');
  const [error,setError]=useState('');
  return <div className="kr-page kr-stack kr-login">
    <Heading>{create?'Criar perfil de teste':'Entrar'}</Heading>
    <div className="kr-login-note"><img src="/brand/abertura/look1-01@4x.png" alt=""/>
      <p>Perfis locais sem senha. Quem usa este navegador pode acessá-los. Use dados fictícios.</p>
    </div>
    {create ? <form className="kr-stack" onSubmit={e=>{
      e.preventDefault();
      if(alias.trim().length<2){setError('Use pelo menos duas letras.');return;}
      if(members.some(m=>m.name.toLocaleLowerCase()===alias.trim().toLocaleLowerCase())){setError('Esse apelido já existe. Escolha outro ou entre no perfil.');return;}
      account({name:alias.trim(),id:crypto.randomUUID()},true);
    }}>
      <label className="kr-field">Apelido de teste<input autoComplete="off" minLength={2} maxLength={32} required placeholder="Ex. Canela" value={alias} onChange={e=>setAlias(e.target.value)}/></label>
      {error && <p role="alert">{error}</p>}
      <p className="kr-muted">As notas de visitante ficam separadas.</p>
      <button className="kr-btn">Criar e entrar</button>
    </form>:<>
      {members.length?<div>{members.map(m=><LinkRow key={m.id} icon={<Fingerprint/>} onClick={()=>account(m)}>{m.name}</LinkRow>)}</div>:null}
      <button className="kr-btn" onClick={()=>go('signup')}>Criar perfil de teste</button>
      <button className="kr-textlink" onClick={()=>account({id:'guest',name:''})}>Continuar como visitante</button>
    </>}
  </div>;
}
function Switch({label,detail,checked,toggle}:{label:string;detail:string;checked:boolean;toggle:()=>void}){
  return <button role="switch" aria-checked={checked} className="kr-linkrow kr-row" onClick={toggle}><span>{label}<small className="kr-muted">{detail}</small></span><i className="kr-switch"/></button>;
}
function Privacy(){
  const {discovery,setDiscovery,notify,guideStudy}=useKomi();
  const {data,update,account,member}=useSession();
  const [confirm,setConfirm]=useState(false);
  function exportLocal(){
    const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,alias:member.name,...data,tickets:data.tickets.map(({proof,...ticket})=>ticket)},null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='komi-perfil-local.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="kr-page kr-stack">
    <Heading>Privacidade</Heading>
    <p>Este navegador guarda seu perfil. Só os dados do pedido vão para o simulador local.</p>
    <div>
      <Switch label="Prévia de perfil público" detail="Mostra a vitrine neste aparelho. Nada é publicado." checked={data.isPublic} toggle={()=>update({isPublic:!data.isPublic})}/>
      <Switch label="Personalizar com meu Diário" detail="Marcar na página inicial o restaurante da última visita registrada." checked={data.personal} toggle={()=>update({personal:!data.personal})}/>
      {guideStudy && <LinkRow icon={<Users size={20}/>} to="creator" detail={discovery.following.length+' seguindo'}>Criadores</LinkRow>}
    </div>
    <h2>Conteúdo e segurança</h2>
    {discovery.blocked.length?discovery.blocked.map(id=><LinkRow key={id} onClick={()=>{if(setDiscovery({...discovery,blocked:discovery.blocked.filter(x=>x!==id)}))notify('Criador desbloqueado.')}}>Desbloquear {DISCOVERY_CREATORS[id]?.name}</LinkRow>):<p className="kr-muted">Sem bloqueios.</p>}
    <p className="kr-muted">Denúncias locais ({discovery.reports.length}) sem envio para revisão.</p>
    <div>
      <LinkRow icon={<Download size={20}/>} onClick={exportLocal} detail="Inclui anotações e fotos privadas em JSON">Exportar dados deste perfil</LinkRow>
      <LinkRow icon={<Trash2 size={20}/>} onClick={()=>setConfirm(true)}>Apagar dados deste perfil</LinkRow>
    </div>
    {confirm && <Sheet title="Apagar dados locais?" close={()=>setConfirm(false)}>
      <p>O Diário, fotos, salvos, conquistas, sacola e histórico local deste perfil serão apagados. Os registros técnicos do simulador de QA permanecem separados.</p>
      <button className="kr-btn" onClick={()=>{account(null);setConfirm(false)}}>Confirmar exclusão local</button>
      <button className="kr-btn secondary" onClick={()=>setConfirm(false)}>Cancelar</button>
    </Sheet>}
  </section>
}
function Settings(){
  const {go,city}=useKomi();
  const {data,member,update,account}=useSession();
  const [theme,setTheme]=useState(readThemePreference);
  const themeButton=useRef<HTMLButtonElement>(null);
  function setPreference(pref:ThemePreference) {
    const apply=()=>flushSync(()=>{setTheme(pref);applyThemePreference(pref)});
    if (themeButton.current && resolveTheme(pref)!==resolveTheme(theme)) revealTheme(themeButton.current,apply);
    else apply();
  }
  return <section className="kr-stack kr-page">
    <Heading>Configurações</Heading>
    <div>
      {member.id==='guest' ? <LinkRow icon={<Fingerprint/>} to="login">Entrar ou criar perfil de teste</LinkRow> :
        <LinkRow icon={<LogOut/>} onClick={()=>account({id:'guest',name:''})}>Sair de {member.name}</LinkRow>}
      <LinkRow icon={<Lock size={20}/>} to="privacy">Privacidade e dados</LinkRow>
      <LinkRow icon={<MapPin size={20}/>} detail={city} to="city">Cidade</LinkRow>
    </div>
    <div className="kr-theme-controls">
      <label className="kr-field">Aparência<select value={theme} onChange={e=>setPreference(e.target.value as ThemePreference)}>
        <option value="system">Usar tema do aparelho</option><option value="light">Claro</option><option value="dark">Escuro</option>
      </select></label>
      <button ref={themeButton} type="button" className="kr-icon kr-header-action kr-theme-toggle"
        title="Alternar entre claro e escuro" aria-label="Alternar entre claro e escuro"
        onClick={()=>setPreference(resolveTheme(theme)==='dark'?'light':'dark')}>
        <Sun aria-hidden="true" className="kr-theme-sun" size={21}/>
        <Moon aria-hidden="true" className="kr-theme-moon" size={21}/>
      </button>
    </div>
    <div>
      <Switch label="Som" detail="Habilitar áudio nos vídeos e nas conquistas." checked={data.sound} toggle={()=>update({sound:!data.sound})}/>
      <Switch label="Economizar dados" detail="Reproduzir vídeos somente ao tocar." checked={data.dataSaver} toggle={()=>update({dataSaver:!data.dataSaver})}/>
      <Switch label="Banners estáticos" detail="Mostra os destaques sem trocar automaticamente." checked={data.staticBanners} toggle={()=>update({staticBanners:!data.staticBanners})}/>
    </div>
    <h2>Meus sabores</h2>

    <div className="kr-options">{categories.map(c=><button aria-pressed={data.preferences.includes(c)} key={c} onClick={()=>update({preferences:data.preferences.includes(c)?data.preferences.filter(x=>x!==c):[...data.preferences,c]})}>{c}</button>)}</div>
    <button className="kr-textlink" onClick={()=>go('welcome')}>Rever boas-vindas <ChevronRight size={16}/></button>
  </section>;
}
function Club(){
  const {city,guideStudy}=useKomi();
  const [annual,setAnnual]=useState(false);
  return <section className="kr-page kr-stack kr-club-page">
    <div className="kr-club">
      <div className="kr-row kr-spread"><span>Prévia</span><span>{city}</span></div>
      <h1>Clube <em>KÔMI</em></h1>
      <Supper/>
      <strong>Sem cobertura nesta cidade</strong>
    </div>
    <p>As casas participantes vão oferecer descontos em pratos selecionados. Ainda não há ofertas nem assinatura em {city}.</p>
    <details className="kr-details">
      <summary>Como vai funcionar?</summary>
      <p>Confira a casa, o prato, o dia e as regras antes de aderir. O Clube depende de parceiros locais e cobrança recorrente homologada.</p>
      <div className="kr-options"><button aria-pressed={!annual} onClick={()=>setAnnual(false)}>Mensal</button><button aria-pressed={annual} onClick={()=>setAnnual(true)}>Anual</button></div>
      <p>Preço de referência de <strong>{formatMoney(annual?KOMA_CLUBE_PLANS.annualCents:KOMA_CLUBE_PLANS.monthlyCents)} por {annual?'ano':'mês'}</strong>. Sem cobrança nesta prévia.</p>
    </details>
    <details className="kr-details">
      <summary>Sua economia</summary>
      <p className="kr-row"><TicketCheck/>Sem resgates. Só entram aqui os descontos confirmados pela casa.</p>
    </details>
    <LinkRow icon={<Utensils/>} to={guideStudy ? "guide" : "home"}>{guideStudy ? 'Explorar o Guia' : 'Ver restaurantes'}</LinkRow>
  </section>;
}
function Claim(){
  const {route,catalog,city,notify}=useKomi();
  const {data,update}=useSession();
  const store=catalog.find(s=>s.id===route.id);
  const [draft,setDraft]=useState(store?.name??'');
  const [kind,setKind]=useState(store?'Reivindicar':'Indicar');
  const label=[kind,draft.trim(),store?.city??city].join(' · ');
  return <section className="kr-page kr-stack">
    <Heading eyebrow={store?.city??city}>Restaurantes</Heading>
    <form className="kr-stack" onSubmit={e=>{e.preventDefault();if(draft.trim().length>=2 && update({drafts:[...new Set([...data.drafts,label])]}))notify('Rascunho salvo. Nenhum dado enviado.')}}>
      <label className="kr-field">Interesse<select value={kind} onChange={e=>setKind(e.target.value)}>
        {store?<option>Reivindicar</option>:<><option>Indicar</option><option>Cadastrar</option></>}</select></label>
      <label className="kr-field">Nome fictício do restaurante<input required minLength={2} maxLength={64} value={draft} readOnly={!!store} onChange={e=>setDraft(e.target.value)}/></label>
      <p>Rascunho só neste aparelho. O cadastro depende de verificação de titularidade.</p>
      <button className="kr-btn" disabled={draft.trim().length<2||data.drafts.includes(label)}>Salvar rascunho local</button>
    </form>
    {!!data.drafts.length && <><h2>Rascunhos</h2>{data.drafts.map(entry=><LinkRow key={entry} icon={<Trash2 size={18}/>} onClick={()=>update({drafts:data.drafts.filter(e=>e!==entry)})}>Remover {entry}</LinkRow>)}</>}
  </section>
}
export function Account(){
  const {route,go,guideStudy}=useKomi();
  const {update}=useSession();
  switch(route.screen){
    case 'welcome':return <Welcome/>;
    case 'city':return <section className="kr-page kr-stack"><Heading>Minha cidade</Heading><CityOptions onChange={city=>{if(update({city}))go('home')}}/>
      {guideStudy && <LinkRow to="claim" icon={<Store/>}>Indicar ou cadastrar restaurante</LinkRow>}</section>;
    case 'club':return <Club/>;
    case 'claim':return <Claim/>;
    case 'privacy':return <Privacy/>;
    case 'login':case 'signup':return <Login create={route.screen==='signup'}/>;
    default:return <Settings/>;
  }
}
