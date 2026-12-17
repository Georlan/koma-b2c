'use client';

import { useState } from 'react';
import { KomandinhaLocal } from "@/components/ds/KomandinhaLocal";
import {
  ArrowUpRight, BookOpen, Bookmark, ChevronRight, Fingerprint, Heart, Layers,
  LockKeyhole, MapPinned, PencilLine, Plus, ReceiptText, Settings2, UserRound, UsersRound,
} from 'lucide-react';
import { DISCOVERY_CREATORS } from '@koma-b2c/domain/discovery-feed';
import { BADGES, BADGE_SERIES, type Identity } from '@koma-b2c/domain/identity-engine';
import { getJournalDish, MAX_FAVORITES } from '@koma-b2c/domain/prototype-journal';
import { LinkRow, Save, Status, StoreArt } from './common';
import { useKomi } from './context';
import { BadgeArt, BadgeGallery, Passport, TasteProfile } from './IdentityProgress';
import { Journal, Register } from './IdentityJournal';
import './identity.css';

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
      <small>Usar uma ilustração aqui não concede a insígnia.</small>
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
    <span className="ki-band-copy">
      <span className="kr-label">{pinned ? 'Insígnias · Vitrine' : 'Insígnias'}</span>
      <strong>{BADGE_SERIES}</strong>
      {!preview && <span>{identity.awards.length} de {BADGES.length} conquistadas</span>}
    </span>
    <span className="ki-fan">{art.map(id => <BadgeArt id={id} key={id}/>)}</span>
  </>;
  return preview ? <div className="ki-band">{content}</div> :
    <button className="ki-band" onClick={() => go('badges')}>{content}</button>;
}

function Profile() {
  const { identity, name, isPublic, saved, discovery, go, route } = useKomi();
  const favorites = identity.favoriteStores.length + identity.favoriteDishes.length;
  const preview = route.id === 'public';
  if (route.id === 'edit') return <EditProfile/>;
  if (route.id === 'favorites') return <Favorites/>;
  if (route.id === 'following') return <Following/>;
  return <div className="kr-stack">
    <div className="kr-row ki-profile-head">
      <Portrait name={name} avatar={identity.avatar}/>
      <div className="ki-grow">
        <span className="kr-label">{preview ? 'Prévia pública local' : isPublic ? 'Prévia pública' : 'Perfil privado'}</span>
        <h1 className="kr-title">{name || 'Visitante'}</h1>
      </div>
      {!preview && <button className="kr-icon" aria-label="Editar perfil" onClick={() => go('profile', 'edit')}><PencilLine size={20}/></button>}
    </div>
    {identity.bio && <p className="ki-bio">{identity.bio}</p>}
    {preview ? <>
      <Showcase identity={identity} preview/>
      <p className="kr-muted">{isPublic ? 'Só o nome, a ilustração, a apresentação e a vitrine entram nesta prévia.' : 'Simulação do que apareceria se você ativasse a prévia pública.'} Nada foi publicado.</p>
      <LinkRow icon={<LockKeyhole/>} to="privacy">Privacidade</LinkRow>
    </> : <>
      <div className="ki-stats">
        <button onClick={() => go('journal')}><strong>{identity.entries.length}</strong>Diário</button>
        <button onClick={() => go('profile', 'favorites')}><strong>{favorites}</strong>Favoritos</button>
        <button onClick={() => go('saved')}><strong>{saved.length}</strong>Quero Provar</button>
      </div>
      <button className="kr-btn" onClick={() => go('register')}><Plus size={20}/> Registrar no Diário</button>
      <Showcase identity={identity}/>
      <div className="ki-links">
        <LinkRow icon={<Fingerprint/>} to="dna">DNA gastronômico</LinkRow>
        <LinkRow icon={<MapPinned/>} to="passport">Passaporte</LinkRow>
        <LinkRow icon={<Layers/>} to="collections">Coleções</LinkRow>
        <LinkRow icon={<UsersRound/>} onClick={() => go('profile', 'following')}>Seguindo · {discovery.following.length}</LinkRow>
        <LinkRow icon={<ReceiptText/>} to="orders">Pedidos</LinkRow>
        <LinkRow icon={<ArrowUpRight/>} onClick={() => go('profile', 'public')}>Prévia pública</LinkRow>
        <LinkRow icon={<LockKeyhole/>} to="privacy">Privacidade</LinkRow>
        <LinkRow icon={<Settings2/>} to="settings">Configurações</LinkRow>
        {!name && <LinkRow icon={<UserRound/>} to="login">Entrar</LinkRow>}
      </div>
    </>}
  </div>;
}

function Following() {
  const { discovery, go } = useKomi();
  return <div className="kr-stack">
    <h1 className="kr-title">Seguindo</h1>
    {discovery.following.length === 0 && <p>Você ainda não segue nenhum criador.</p>}
    <div>{discovery.following.map(id => <LinkRow key={id} onClick={() => go('creator', id)} detail={DISCOVERY_CREATORS[id].bio}>
      {DISCOVERY_CREATORS[id].name}
    </LinkRow>)}</div>
    <button className="kr-btn secondary" onClick={() => go('explore')}>Descobrir criadores</button>
    <small className="kr-muted">Sua lista fica neste dispositivo. A prévia não recebe seguidores.</small>
  </div>;
}

function Favorites() {
  const { identity, catalog, go, favorite } = useKomi();
  const stores = catalog.filter(store => identity.favoriteStores.includes(store.id));
  const dishes = identity.favoriteDishes.flatMap(key => getJournalDish(key) ?? []);
  return <div className="kr-stack">
    <h1 className="kr-title">Favoritos</h1>
    {(['Pratos', 'Restaurantes'] as const).map((section, index) => {
      const count = index ? stores.length : dishes.length;
      return <section className="ki-section" key={section}>
        <div className="kr-row kr-spread"><h2>{section}</h2><span className="kr-muted">{count}/{MAX_FAVORITES}</span></div>
        {!count && <p className="kr-muted">Use o coração {index ? 'no restaurante' : 'no prato'} para guardar aqui.</p>}
        {index ? stores.map(store => <div className="kr-row" key={store.id}>
          <LinkRow icon={<StoreArt store={store}/>} onClick={() => go('store', store.id)}>{store.name}</LinkRow>
          <button className="kr-icon ki-accent" onClick={() => favorite(store.id)} aria-label={'Remover ' + store.name + ' dos favoritos'}><Heart fill="currentColor"/></button>
        </div>) : dishes.map(({ restaurant, item }) => <div className="kr-row" key={restaurant.id + item.id}>
          <LinkRow detail={restaurant.name} onClick={() => go('dish', restaurant.id, item.id)}>{item.name}</LinkRow>
          <button className="kr-icon ki-accent" onClick={() => favorite(restaurant.id, item.id)} aria-label={'Remover ' + item.name + ' dos favoritos'}><Heart fill="currentColor"/></button>
        </div>)}
      </section>;
    })}
    <button className="kr-btn" onClick={() => go('guide')}>Escolher no Guia</button>
  </div>;
}

function Saved() {
  const { saved, catalog, go } = useKomi();
  const stores = catalog.filter(store => saved.includes(store.id));
  return <div className="kr-stack">
    <h1 className="kr-title">Quero Provar</h1>
    {stores.length ? <div>
      {stores.map(store => <div className="kr-row ki-saved" key={store.id}>
        <button className="kr-row ki-grow" onClick={() => go('store', store.id)}>
          <StoreArt store={store}/>
          <span className="ki-grow"><strong>{store.name}</strong><small>{store.city}</small><Status store={store}/></span>
          <ChevronRight size={18}/>
        </button>
        <Save store={store}/>
      </div>)}
    </div> : <div className="ki-empty"><Bookmark size={32}/><h2>{saved.length ? 'Catálogo indisponível' : 'Uma lista para a próxima saída'}</h2>
      <p>{saved.length ? 'Seus salvos continuam guardados.' : 'Toque no marcador de um lugar para salvar aqui.'}</p>
    </div>}
    <button className="kr-btn" onClick={() => go('guide')}>Abrir Guia</button>
    {stores.length > 0 && <LinkRow icon={<BookOpen/>} to="collections">Organizar em coleções</LinkRow>}
  </div>;
}

export function IdentityView() {
  const { route } = useKomi();
  const View = route.screen === 'register' ? Register : route.screen === 'journal' ? Journal :
    route.screen === 'badges' ? BadgeGallery : route.screen === 'dna' ? TasteProfile :
    route.screen === 'passport' ? Passport : route.screen === 'saved' ? Saved : Profile;
  return <div className="kr-page ki"><View key={JSON.stringify(route)}/></div>;
}
