'use client';

import { useState } from 'react';
import { KomandinhaLocal } from "@/components/ds/KomandinhaLocal";
import {
  ArrowUpRight, BookOpen, Bookmark, ChevronRight, Ellipsis, Heart, Layers,
  LockKeyhole, PencilLine, ReceiptText, Settings, UsersRound, CreditCard,
} from 'lucide-react';
import { DISCOVERY_CREATORS } from '@koma-b2c/domain/discovery-feed';
import { BADGES, BADGE_SERIES, type Identity } from '@koma-b2c/domain/identity-engine';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { Favorites } from './IdentityFavorites';
import { LinkRow, Save, Sheet, Status, StoreArt } from './common';
import { useKomi, useSession } from './context';
import { HomeProfile } from './HomeProfile';
import { LocationSelector } from './LocationSelector';
import { ProfilePayments } from './ProfilePayments';
import { BadgeArt, BadgeGallery, Passport, TasteProfile } from './IdentityProgress';
import { Journal, Register } from './IdentityJournal';
import { Boat, Seed, Sertao } from './IdentityPrint';
import './identity.css';
import './identity-caderno.css';

function Portrait({ avatar, name }: { avatar: string; name: string }) {
  return <span className="ki-portrait" aria-hidden="true">
    {avatar ? <BadgeArt id={avatar}/> : name ? Array.from(name)[0].toUpperCase() : <KomandinhaLocal/>}
  </span>;
}

function EditProfile() {
  const { identity, setIdentity, name, back, notify } = useKomi();
  const [avatar, setAvatar] = useState(identity.avatar);
  const [bio, setBio] = useState(identity.bio);
  return <form className="kr-stack" onSubmit={event => {
    event.preventDefault();
    if (setIdentity({ ...identity, bio: bio.trim(), avatar })) { back(); notify('Perfil atualizado'); }
  }}>
    <h1 className="kr-title">Editar perfil</h1>
    <fieldset className="ki-field"><legend>Ilustração do perfil</legend>
      <div className="ki-grid-art">
        {['', ...BADGES.map(b => b.id)].map(id =>
          <button key={id} type="button" aria-label={BADGES.find(b => b.id === id)?.name ?? 'Padrão'}
            aria-pressed={id === avatar} onClick={() => setAvatar(id)}><Portrait avatar={id} name={name}/></button>)}
      </div>
      <small>A ilustração não concede a insígnia.</small>
    </fieldset>
    <label className="ki-field">Apresentação
      <textarea rows={3} maxLength={120} value={bio} placeholder="O que sempre tem na sua mesa?"
        onChange={event => setBio(event.target.value)}/>
    </label>
    <button className="kr-btn">Salvar perfil</button>
  </form>;
}

function Showcase({ identity, preview = false }: { identity: Identity; preview?: boolean }) {
  const { go } = useKomi();
  const pinned = identity.showcase.length > 0;
  const art = pinned ? identity.showcase : identity.awards.length
    ? identity.awards.slice(-3).map(a => a.id) : ['page', 'spice', 'corn'];
  if (preview && !pinned) return null;
  const content = <>
    <Sertao/>
    <span className="ki-band-copy">
      <span className="kr-label">{preview ? 'Vitrine' : <>Insígnias · {identity.awards.length ? identity.awards.length + '/' + BADGES.length : 'Coleção a descobrir'}</>}</span>
      <strong>{BADGE_SERIES}</strong>
    </span>
    <span className="ki-fan">
      {art.map(id => <BadgeArt id={id} key={id}/>)}
      {pinned && <span className="ki-reader">{art.map(id => BADGES.find(badge => badge.id === id)?.name).join(', ')}</span>}
    </span>
  </>;
  return preview ? <div className="ki-band">{content}</div> :
    <button className="ki-band" onClick={() => go('badges')}>{content}</button>;
}

function Profile() {
  const { identity, name, isPublic, saved, discovery, go, route, guideStudy } = useKomi();
  const [options, setOptions] = useState(false);
  const {data} = useSession();
  const favorites = identity.favoriteStores.length + identity.favoriteDishes.length;
  const preview = route.id === 'public';
  if (route.id === 'edit') return <EditProfile/>;
  if (route.id === 'payments') return <ProfilePayments/>;
  if (route.id === 'favorites') return <Favorites/>;
  if (route.id === 'following') return <Following/>;
  return <div className="kr-stack ki-cover">
    <div className="kr-row ki-profile-head">
      {preview ? <Portrait name={name} avatar={identity.avatar}/> : <HomeProfile profile/>}
      <div className="ki-grow">
        {(preview || name) && <span className="kr-label">{preview ? 'Prévia pública local' : isPublic ? 'Prévia pública' : 'Perfil privado'}</span>}
        <h1 className="kr-title">{(preview ? name : data.homeName || name) || 'Visitante'}</h1>
        {!preview && !name && <button className="ki-text-btn ki-login" onClick={() => go('login')}>Entrar <ArrowUpRight size={17}/></button>}
      </div>
      {!preview && <div className="kr-row">
        <button className="kr-icon" aria-label="Configurações" onClick={() => go('settings')}><Settings size={21}/></button>
        <button className="kr-icon" aria-label="Mais opções do perfil" aria-haspopup="dialog" onClick={() => setOptions(true)}><Ellipsis/></button>
      </div>}
    </div>
    {identity.bio && <p className="ki-bio">{identity.bio}</p>}
    {preview ? <>
      <Showcase identity={identity} preview/>
      <p className="kr-muted">{isPublic ? 'Apenas seu nome, ilustração, apresentação e vitrine aparecem aqui.' : 'Exemplo de perfil público.'} Nada foi publicado.</p>
      <LinkRow icon={<LockKeyhole/>} to="privacy">Privacidade</LinkRow>
    </> : <>
      <section className="ki-account-actions" aria-label="Sua conta">
        <h2>Sua conta</h2>
        <div>
          <LinkRow icon={<ReceiptText/>} to="orders">Meus pedidos</LinkRow>
          <LinkRow icon={<CreditCard/>} onClick={()=>go('profile','payments')} detail={data.demoPaymentCards.length ? `${data.demoPaymentCards.length} ${data.demoPaymentCards.length===1?'cartão de teste salvo':'cartões de teste salvos'}` : 'Cadastrar ou gerenciar'}>Formas de pagamento</LinkRow>
          <LocationSelector account/>
        </div>
      </section>
      <div className="ki-caderno-heading"><h2>Seu caderno</h2><span>Memórias e descobertas</span></div>
      <div className="ki-caderno-index">
        <button onClick={() => go('journal')}><BookOpen size={23}/><span><strong>Diário</strong><small>{identity.entries.length ? identity.entries.length + (identity.entries.length===1?' memória':' memórias') : 'Escreva a primeira página'}</small></span><ChevronRight size={19}/></button>
        <button onClick={() => go('profile', 'favorites')}><Heart size={23}/><span><strong>Favoritos</strong><small>{favorites ? favorites + ' escolhidos' : 'Escolha seus quatro de cada tipo'}</small></span><ChevronRight size={19}/></button>
        <button onClick={() => go('saved')}><Bookmark size={23}/><span><strong>Quero Provar</strong><small>{saved.length ? saved.length + (saved.length===1?' lugar guardado':' lugares guardados') : 'Guarde onde quer experimentar'}</small></span><ChevronRight size={19}/></button>
      </div>
      <p className="ki-caderno-caption">Favoritos são o que você já ama. Quero Provar é o que ainda quer experimentar.</p>
      <Showcase identity={identity}/>
      <div className="ki-index">
        <button onClick={() => go('dna')}><Seed/>DNA gastronômico<ArrowUpRight/></button>
        <button onClick={() => go('passport')}><Boat/>Passaporte<ArrowUpRight/></button>
      </div>
      <LinkRow icon={<BookOpen/>} onClick={()=>go('dna','year')}>Retrospectiva</LinkRow>
      {options && <Sheet title="Meu perfil" close={() => setOptions(false)}>
        <div>
          <LinkRow icon={<PencilLine/>} onClick={() => go('profile', 'edit')}>Editar perfil</LinkRow>
          {guideStudy && <LinkRow icon={<Layers/>} to="collections">Coleções</LinkRow>}
          {guideStudy && <LinkRow icon={<UsersRound/>} onClick={() => go('profile', 'following')}>Seguindo · {discovery.following.length}</LinkRow>}
          <LinkRow icon={<ArrowUpRight/>} onClick={() => go('profile', 'public')}>Prévia pública</LinkRow>
          <LinkRow icon={<LockKeyhole/>} to="privacy">Privacidade</LinkRow>
        </div>
      </Sheet>}
    </>}
  </div>;
}

function Following() {
  const { discovery, go } = useKomi();
  return <div className="kr-stack">
    <h1 className="kr-title">Seguindo</h1>
    {discovery.following.length === 0 && <p>Ainda sem criadores por aqui.</p>}
    <div>{discovery.following.map(id => <LinkRow key={id} onClick={() => go('creator', id)} detail={DISCOVERY_CREATORS[id].bio}>
      {DISCOVERY_CREATORS[id].name}
    </LinkRow>)}</div>
    <button className="kr-btn secondary" onClick={() => go('home')}>Ver restaurantes</button>
    <small className="kr-muted">Lista privada neste dispositivo.</small>
  </div>;
}

function Saved() {
  const { saved, catalog, go, guideStudy, city } = useKomi();
  const stores = catalog.filter(store => saved.includes(store.id));
  const open = catalog.filter(store => store.isPartner && (city === "Todas as cidades" || store.city === city) && getStoreStatus(store) === "pedidos").slice(0, 3);
  return <div className="kr-stack">
    <h1 className="kr-title">Quero Provar</h1>
    <p className="kr-muted">Casas que você quer experimentar. Seus quatro favoritos ficam separados no Perfil: são o que você já ama.</p>
    {stores.length ? <div>
      {stores.map(store => <div className="kr-row ki-saved" key={store.id}>
        <button className="kr-row ki-grow" onClick={() => go('store', store.id)}>
          <StoreArt store={store}/>
          <span className="ki-grow"><strong>{store.name}</strong><small>{store.city} · Você guardou esta casa</small><Status store={store}/></span>
          <ChevronRight size={18}/>
        </button>
        <Save store={store}/>
      </div>)}
    </div> : <div className="ki-empty"><Bookmark size={32}/><h2>{saved.length ? 'Catálogo indisponível' : 'Próxima saída'}</h2>
      <p>{saved.length ? 'Seus salvos continuam guardados.' : 'Use o marcador para guardar lugares aqui.'}</p>
    </div>}
    {!saved.length && !!open.length && <section className="ki-section" aria-label="Casas aceitando pedidos">
      <h2>Experimente hoje</h2><p className="kr-muted">{city === 'Todas as cidades' ? 'Casas aceitando pedidos no catálogo.' : 'Casas aceitando pedidos em ' + city + '.'}</p>
      {open.map(store => <div key={store.id} className="kr-row ki-saved">
        <button className="kr-row ki-grow" onClick={() => go('store', store.id)}><StoreArt store={store}/><span className="ki-grow"><strong>{store.name}</strong><small>{store.city}</small><Status store={store}/></span><ChevronRight size={18}/></button>
        <Save store={store}/>
      </div>)}
    </section>}
    <button className="kr-btn" onClick={() => go('home')}>Ver restaurantes</button>
    {guideStudy && stores.length > 0 && <LinkRow icon={<BookOpen/>} to="collections">Organizar em coleções</LinkRow>}
  </div>;
}

export function IdentityView() {
  const { route, go } = useKomi();
  const View = route.screen === 'register' ? Register : route.screen === 'journal' ? Journal :
    route.screen === 'badges' ? BadgeGallery : route.screen === 'dna' ? TasteProfile :
    route.screen === 'passport' ? Passport : route.screen === 'saved' ? Saved : Profile;
  if (route.screen === 'journal' || (route.screen === 'profile' && !route.id)) {
    return <div className="ki ki-volume" key={route.screen}>
      <div className="kr-page ki-folio" role="region" tabIndex={0} aria-label={route.screen === 'journal' ? 'Diário' : 'Perfil'}>
        <View key={route.id ?? route.screen}/>
      </div>
      <div className="ki-sign">
        <small><LockKeyhole size={14}/>Diário privado</small>
        <button className="ki-write" aria-label="Registrar no Diário" onClick={() => go('register', route.screen === 'journal' ? route.id : undefined)}>
          <PencilLine size={20}/>Registrar
        </button>
      </div>
    </div>;
  }
  return <div className="kr-page ki"><View key={JSON.stringify(route)}/></div>;
}
