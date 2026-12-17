import { useState } from 'react';
import { ArrowRight, Check, MapPin, Download, Trash2, Lock, LogOut, Fingerprint, Users, Store, TicketCheck, ChevronRight, Utensils } from 'lucide-react';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { DISCOVERY_CREATORS } from '@koma-b2c/domain/discovery-feed';
import { applyThemePreference, readThemePreference, type ThemePreference } from '@/components/ThemeSync';
import { formatMoney } from '@/components/ds/formatMoney';
import { useSession, useKomi } from './context';
import { CITIES, categories } from './storage';
import { Heading, LinkRow, Sheet } from './common';
import { Sunprint } from './Home';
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
    <div className="kr-welcome-art"><Sunprint/><img src="/images/sabores-da-terra-recorte.webp" alt="Cuscuz com queijo coalho e carne de sol"/><img src="/brand/abertura/wave-02@4x.png" alt="Komandinha"/></div>
    <div className="kr-page kr-stack">
      <span className="kr-label">KÔMI · Demonstração local</span>
      <h1 className="kr-title">{choose?'Qual é sua cidade?':<>O que você quer <em>provar?</em></>}</h1>
      {choose ? <CityOptions onChange={city=>{if(update({city}))go('home')}}/> :
        <p>Descubra lugares, salve pratos e guarde as histórias da sua mesa.</p>}
      {choose ? <button className="kr-btn secondary" onClick={()=>setChoose(false)}>Voltar</button> :
        <><button className="kr-btn" onClick={()=>setChoose(true)}>Escolher cidade <ArrowRight size={20}/></button>
          <button className="kr-btn secondary" onClick={()=>go('home')}>Explorar como visitante</button>
          <button className="kr-textlink" onClick={()=>go('login')}>Entrar ou criar perfil de teste <ArrowRight size={16}/></button></>}
      <small className="kr-muted">Catálogo fictício. Use dados de teste. Nenhuma compra real.</small>
    </div>
  </div>;
}
function Login({create}:{create:boolean}){
  const {go}=useKomi();
  const {members,account}=useSession();
  const [alias,setAlias]=useState('');
  const [error,setError]=useState('');
  return <div className="kr-page kr-stack">
    <Heading eyebrow="Somente neste navegador">{create?'Criar perfil de teste':'Entrar'}</Heading>
    <p>Simulação sem senha. Qualquer pessoa com acesso a este navegador pode abrir os perfis. Use só apelidos e dados fictícios.</p>
    {create ? <form className="kr-stack" onSubmit={e=>{
      e.preventDefault();
      if(alias.trim().length<2){setError('Use pelo menos duas letras.');return;}
      if(members.some(m=>m.name.toLocaleLowerCase()===alias.trim().toLocaleLowerCase())){setError('Esse apelido já existe. Escolha outro ou entre no perfil.');return;}
      account({name:alias.trim(),id:crypto.randomUUID()},true);
    }}>
      <label className="kr-field">Apelido de teste<input autoComplete="off" minLength={2} maxLength={32} required placeholder="Ex. Canela" value={alias} onChange={e=>setAlias(e.target.value)}/></label>
      {error && <p role="alert">{error}</p>}
      <p className="kr-muted">O perfil começa vazio. As anotações do visitante ficam separadas.</p>
      <button className="kr-btn">Criar e entrar</button>
    </form>:<>
      {members.length?<div>{members.map(m=><LinkRow key={m.id} icon={<Fingerprint/>} onClick={()=>account(m)}>{m.name}</LinkRow>)}</div>:<p className="kr-muted">Ainda não há perfis salvos aqui.</p>}
      <button className="kr-btn" onClick={()=>go('signup')}>Criar perfil de teste</button>
      <button className="kr-btn secondary" onClick={()=>account({id:'guest',name:''})}>Continuar como visitante</button>
    </>}
  </div>;
}
function Switch({label,detail,checked,toggle}:{label:string;detail:string;checked:boolean;toggle:()=>void}){
  return <button role="switch" aria-checked={checked} className="kr-linkrow kr-row" onClick={toggle}><span>{label}<small className="kr-muted">{detail}</small></span><i className="kr-switch"/></button>;
}
function Privacy(){
  const {discovery,setDiscovery,notify,go}=useKomi();
  const {data,update,account,member}=useSession();
  const [confirm,setConfirm]=useState(false);
  function exportLocal(){
    const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,alias:member.name,...data,tickets:data.tickets.map(({proof,...ticket})=>ticket)},null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='komi-perfil-local.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section className="kr-page kr-stack">
    <Heading>Privacidade</Heading>
    <p>Diário, fotos, pedidos e preferências ficam neste navegador. Só o simulador local recebe os códigos dos itens, a modalidade, as quantidades e os valores.</p>
    <div>
      <Switch label="Prévia de perfil público" detail="Mostra a vitrine neste aparelho. Nada é publicado." checked={data.isPublic} toggle={()=>update({isPublic:!data.isPublic})}/>
      <Switch label="Personalizar com meu Diário" detail="Retomar a última visita na página inicial." checked={data.personal} toggle={()=>update({personal:!data.personal})}/>
      <LinkRow icon={<Users size={20}/>} to="creator" detail={discovery.following.length+' seguindo'}>Criadores</LinkRow>
    </div>
    <h2>Conteúdo e segurança</h2>
    {discovery.blocked.length?discovery.blocked.map(id=><LinkRow key={id} onClick={()=>{if(setDiscovery({...discovery,blocked:discovery.blocked.filter(x=>x!==id)}))notify('Criador desbloqueado.')}}>Desbloquear {DISCOVERY_CREATORS[id]?.name}</LinkRow>):<p className="kr-muted">Nenhum criador bloqueado.</p>}
    <p className="kr-muted">Denúncias locais ({discovery.reports.length}). Sem envio para revisão humana nesta versão.</p>
    <div>
      <LinkRow icon={<Download size={20}/>} onClick={exportLocal} detail="Inclui anotações e fotos privadas em JSON">Exportar dados deste perfil</LinkRow>
      <LinkRow icon={<Trash2 size={20}/>} onClick={()=>setConfirm(true)}>Apagar dados deste perfil</LinkRow>
    </div>
    {confirm && <Sheet title="Apagar dados locais?" close={()=>setConfirm(false)}>
      <p>O Diário, fotos, salvos, conquistas, sacola e histórico local deste perfil serão apagados. Os registros técnicos do simulador de QA permanecem separados.</p>
      <button className="kr-btn" onClick={()=>{account(null);setConfirm(false);go('home')}}>Confirmar exclusão local</button>
      <button className="kr-btn secondary" onClick={()=>setConfirm(false)}>Cancelar</button>
    </Sheet>}
  </section>
}
function Settings(){
  const {go,city}=useKomi();
  const {data,member,update,account}=useSession();
  const [theme,setTheme]=useState(readThemePreference);
  return <section className="kr-stack kr-page">
    <Heading>Configurações</Heading>
    <div>
      {member.id==='guest' ? <LinkRow icon={<Fingerprint/>} to="login">Entrar ou criar perfil de teste</LinkRow> :
        <LinkRow icon={<LogOut/>} onClick={()=>account({id:'guest',name:''})}>Sair de {member.name}</LinkRow>}
      <LinkRow icon={<Lock size={20}/>} to="privacy">Privacidade e dados</LinkRow>
      <LinkRow icon={<MapPin size={20}/>} detail={city} to="city">Cidade</LinkRow>
    </div>
    <label className="kr-field">Aparência<select value={theme} onChange={e=>{const pref=e.target.value as ThemePreference;setTheme(pref);applyThemePreference(pref)}}>
      <option value="system">Usar tema do aparelho</option><option value="light">Claro</option><option value="dark">Escuro</option>
    </select></label>
    <div>
      <Switch label="Som" detail="Habilitar áudio nos vídeos e nas conquistas." checked={data.sound} toggle={()=>update({sound:!data.sound})}/>
      <Switch label="Economizar dados" detail="Reproduzir vídeos somente ao tocar." checked={data.dataSaver} toggle={()=>update({dataSaver:!data.dataSaver})}/>
    </div>
    <h2>Meus sabores</h2>
    <p className="kr-muted">Escolha categorias para orientar a seleção da Home.</p>
    <div className="kr-options">{categories.map(c=><button aria-pressed={data.preferences.includes(c)} key={c} onClick={()=>update({preferences:data.preferences.includes(c)?data.preferences.filter(x=>x!==c):[...data.preferences,c]})}>{c}</button>)}</div>
    <button className="kr-textlink" onClick={()=>go('welcome')}>Rever boas-vindas <ChevronRight size={16}/></button>
  </section>;
}
function Club(){
  const {city,go}=useKomi();
  const [annual,setAnnual]=useState(false);
  return <section className="kr-page kr-stack">
    <div className="kr-club">
      <Sunprint/><img alt="Cartão do Clube KÔMI" src="/images/komi-clube-cartao.webp"/>
      <span className="kr-label">Prévia · {city}</span>
      <h1>Clube <em>KÔMI</em></h1>
      <strong>Sem cobertura nesta cidade</strong>
    </div>
    <p>Não há benefícios ativos ou assinatura disponível em {city}. Quando houver, você poderá conferir os pratos, dias e condições de cada parceiro antes de assinar.</p>
    <div className="kr-ledger">
      <div className="kr-row"><TicketCheck/><h2>Sua economia</h2></div>
      <p className="kr-muted">Sem resgates confirmados. Apenas descontos aplicados por parceiros entram no histórico.</p>
    </div>
    <details className="kr-details">
      <summary>Como vai funcionar o Clube?</summary>
      <p>Os restaurantes financiam os descontos em pratos selecionados. A adesão depende de parceiros locais, variedade de ofertas e cobrança recorrente homologada.</p>
      <div className="kr-options"><button aria-pressed={!annual} onClick={()=>setAnnual(false)}>Mensal</button><button aria-pressed={annual} onClick={()=>setAnnual(true)}>Anual</button></div>
      <p>Referência de preço <strong>{formatMoney(annual?KOMA_CLUBE_PLANS.annualCents:KOMA_CLUBE_PLANS.monthlyCents)} por {annual?'ano':'mês'}</strong>. Sem cobrança nesta prévia.</p>
    </details>
    <LinkRow icon={<Utensils/>} to="guide">Explorar o Guia</LinkRow>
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
      <p>Salvar um rascunho não cria uma loja. O cadastro exige revisão de titularidade, direitos das fotos e dados de operação.</p>
      <button className="kr-btn" disabled={draft.trim().length<2||data.drafts.includes(label)}>Salvar rascunho local</button>
    </form>
    {!!data.drafts.length && <><h2>Rascunhos</h2>{data.drafts.map(entry=><LinkRow key={entry} icon={<Trash2 size={18}/>} onClick={()=>update({drafts:data.drafts.filter(e=>e!==entry)})}>Remover {entry}</LinkRow>)}</>}
  </section>
}
export function Account(){
  const {route,go}=useKomi();
  const {update}=useSession();
  switch(route.screen){
    case 'welcome':return <Welcome/>;
    case 'city':return <section className="kr-page kr-stack"><Heading>Minha cidade</Heading><CityOptions onChange={city=>{if(update({city}))go('home')}}/>
      <LinkRow to="claim" icon={<Store/>}>Indicar ou cadastrar restaurante</LinkRow></section>;
    case 'club':return <Club/>;
    case 'claim':return <Claim/>;
    case 'privacy':return <Privacy/>;
    case 'login':case 'signup':return <Login create={route.screen==='signup'}/>;
    default:return <Settings/>;
  }
}
