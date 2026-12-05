'use client';

import { useState } from 'react';
import { SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from '@koma-b2c/domain';
import {
  formatVisitDate, getJournalDish, getJournalStore, getJournalVisitName, getVisitedStores, journalDishKey, MAX_FAVORITES,
  type JournalDraft, type JournalState,
} from '@koma-b2c/domain/prototype-journal';
import { KomaIcon } from './KomaIcon';

type ToggleFavorite = (kind: 'favoriteStores' | 'favoriteDishes', key: string) => void;

export function ConsumerJournal({
  initialRestaurantId, initialItemId, journal, onSave,
}: {
  initialRestaurantId: string;
  initialItemId: string;
  journal: JournalState;
  onSave: (entry: JournalDraft) => boolean;
}) {
  const [restaurantId, setRestaurantId] = useState(initialRestaurantId);
  const [itemId, setItemId] = useState(initialItemId);
  const [dishName, setDishName] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [date, setDate] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [invalid, setInvalid] = useState(false);
  const manual = restaurantId === 'manual';
  const store = getJournalStore(restaurantId);

  return (
    <div className="komi-journey">
      <header className="komi-journey-heading">
        <div><h1>Diário Gastronômico</h1><p>Seu caderno de visitas e pratos.</p></div>
      </header>
      <form className="koma-card komi-journal-form" onSubmit={event => {
        event.preventDefault();
        const accepted = onSave({ restaurantId: manual ? '' : restaurantId, restaurantName, itemId, dishName, date, rating, note });
        setInvalid(!accepted);
        if (accepted) { setItemId(''); setDishName(''); setDate(''); setRating(null); setNote(''); }
      }}>
        <h2>Registrar visita</h2>
        <label>Restaurante
          <select className="koma-input" required value={restaurantId} onChange={event => {
            setRestaurantId(event.target.value); setRestaurantName(''); setItemId(''); setDishName(''); setInvalid(false);
          }}>
            <option value="">Escolher restaurante</option>
            {SYNTHETIC_RESTAURANTS.map(entry => <option key={entry.id} value={entry.id}>{entry.name} · {entry.city}</option>)}
            <option value="manual">Outro restaurante</option>
          </select>
        </label>
        {manual && <label>Nome do restaurante
          <input className="koma-input" maxLength={100} required value={restaurantName} onChange={event => setRestaurantName(event.target.value)} />
        </label>}
        {(store || manual) && (store?.menu.length ? <label><span>Prato <small>(opcional)</small></span>
          <select className="koma-input" value={itemId} onChange={event => setItemId(event.target.value)}>
            <option value="">Toda a visita</option>
            {store.menu.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label> : <label><span>Prato <small>(opcional)</small></span>
          <input className="koma-input" maxLength={100} value={dishName} onChange={event => setDishName(event.target.value)} />
        </label>)}
        <div className="komi-journal-fields">
          <label><span>Data da visita <small>(hoje por padrão)</small></span>
            <input type="date" className="koma-input" value={date} onChange={event => { setDate(event.target.value); setInvalid(false); }} />
          </label>
          <label><span>Sua nota <small>(opcional)</small></span>
            <select className="koma-input" value={rating ?? ''} onChange={event => setRating(event.target.value ? Number(event.target.value) : null)}>
              <option value="">Dar nota</option>
              {[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} de 5</option>)}
            </select>
          </label>
        </div>
        <label><span>Anotação <small>(opcional)</small></span>
          <textarea className="koma-input" rows={2} value={note} maxLength={400} onChange={event => setNote(event.target.value)} />
        </label>
        {invalid && <p role="alert">Confira a data. A visita precisa ter acontecido até hoje.</p>}
        <button type="submit" className="koma-btn" disabled={!restaurantId || (manual && !restaurantName.trim())}>Salvar experiência</button>
        <small>Registro pessoal, salvo neste navegador.</small>
      </form>
      <section className="komi-journal-history" aria-label="Suas visitas">
        <h2>Suas visitas</h2>
        {journal.entries.length === 0 && <p className="komi-journey-muted">Sua primeira visita aparece aqui.</p>}
        <ol className="komi-journal-list">
          {journal.entries.map(entry => <li key={entry.id} className="komi-journal-entry">
            <div className="komi-journey-inline-head">
              <strong>{getJournalVisitName(entry)}</strong>
              <time className="koma-num" dateTime={entry.date}>{formatVisitDate(entry.date)}</time>
            </div>
            {entry.dishName && <p>{entry.dishName}</p>}
            {entry.note && <p>{entry.note}</p>}
            {entry.rating !== null && <span className="komi-journey-rating koma-num"><KomaIcon name="star" size={16} /> {entry.rating}/5</span>}
          </li>)}
        </ol>
      </section>
    </div>
  );
}

export function ConsumerTaste({
  journal, savedIds, onFavorite, onOpen, onDiary, onRemoveSaved, savedBack,
}: {
  journal: JournalState;
  savedIds: readonly string[];
  onFavorite: ToggleFavorite;
  onOpen: (restaurant: PrototypeRestaurant) => void;
  onDiary: () => void;
  onRemoveSaved: (id: string) => void;
  savedBack?: { label: string; run: () => void };
}) {
  const visited = getVisitedStores(journal.entries);
  const recordedDishes = [...new Set(journal.entries.map(journalDishKey).filter(Boolean))];
  const places = [...new Set([...journal.favoriteStores, ...visited])];
  const dishes = [...new Set([...journal.favoriteDishes, ...recordedDishes])];

  function favoriteButton(kind: 'favoriteStores' | 'favoriteDishes', key: string, name: string) {
    const favorite = journal[kind].includes(key);
    const full = journal[kind].length >= MAX_FAVORITES;
    return <button type="button" className="local-icon-button komi-profile-favorite"
      aria-label={`${favorite ? 'Remover dos favoritos' : 'Favoritar'} ${name}`} aria-pressed={favorite}
      disabled={!favorite && full} onClick={() => onFavorite(kind, key)}>
      <KomaIcon name="star" size={20} />
    </button>;
  }

  return <>
    <header className="komi-journey-heading"><div><h1>Perfil Gastronômico</h1><p>Seu gosto, visita por visita.</p></div></header>
    <div className="komi-profile-stats koma-num" role="group" aria-label="Resumo pessoal">
      <div><strong>{journal.entries.length}</strong><span>visitas</span></div>
      <div><strong>{visited.length}</strong><span>lugares do Guia</span></div>
      <button type="button" className="local-text-button" onClick={onDiary}>Ver diário <KomaIcon name="arrow" size={16} /></button>
    </div>
    <section className="komi-profile-group" aria-label="Restaurantes favoritos">
      <h2>Restaurantes favoritos <small className="koma-num">{journal.favoriteStores.length}/{MAX_FAVORITES}</small></h2>
      {places.length === 0 && <p className="komi-journey-muted">Registre uma visita para escolher seus favoritos.</p>}
      {places.map(id => {
        const place = getJournalStore(id);
        if (!place) return null;
        return <div className="komi-journey-row" key={id}>
          <button type="button" className="local-text-button" onClick={() => onOpen(place)}>{place.name}</button>
          {favoriteButton('favoriteStores', id, place.name)}
        </div>;
      })}
    </section>
    <section className="komi-profile-group" aria-label="Pratos favoritos">
      <h2>Pratos favoritos <small className="koma-num">{journal.favoriteDishes.length}/{MAX_FAVORITES}</small></h2>
      {dishes.length === 0 && <p className="komi-journey-muted">Inclua um prato do cardápio ao registrar a visita.</p>}
      {dishes.map(key => {
        const dish = getJournalDish(key);
        if (!dish) return null;
        return <div className="komi-journey-row" key={key}>
          <span><strong>{dish.item.name}</strong><small>{dish.restaurant.name}</small></span>
          {favoriteButton('favoriteDishes', key, dish.item.name)}
        </div>;
      })}
    </section>
    <section className="komi-profile-group komi-profile-saved" aria-label="Quero Provar">
      <h2 id="local-saved" tabIndex={-1}>Quero Provar ({savedIds.length})</h2>
      {savedBack && <button type="button" className="local-text-button" onClick={savedBack.run}>{savedBack.label}</button>}
      {savedIds.length === 0 && <p className="komi-journey-muted" role="status">Nenhum restaurante salvo.</p>}
      {savedIds.map(getJournalStore).filter((store): store is PrototypeRestaurant => Boolean(store)).map(store =>
        <div className="komi-journey-row" key={store.id}>
          <button type="button" className="local-text-button" aria-label={`${store.name}, ${store.city}`} onClick={() => onOpen(store)}>
            <span><strong>{store.name}</strong><small>{store.city}</small></span><KomaIcon name="arrow" size={16} />
          </button>
          <button type="button" className="local-icon-button" aria-label={`Remover ${store.name} de Quero Provar`} onClick={() => {
            onRemoveSaved(store.id);
            document.getElementById('local-saved')?.focus({ preventScroll: true });
          }}><KomaIcon name="bookmark" size={18} /></button>
        </div>)}
    </section>
  </>;
}
