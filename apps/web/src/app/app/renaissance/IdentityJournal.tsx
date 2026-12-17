import { useRef, useState, type FormEvent } from 'react';
import { BookOpen, Camera, Heart, MapPin, PencilLine, Plus, RotateCcw, Star, Trash2 } from 'lucide-react';
import {
  BADGES, FLAVORS, deleteVisit, saveVisit, type Award, type VisitDetail,
} from '@koma-b2c/domain/identity-engine';
import {
  formatVisitDate, getJournalStore, getJournalVisitName, journalDishKey, localVisitDate,
  type JournalEntry,
} from '@koma-b2c/domain/prototype-journal';
import { useKomi } from './context';
import { LinkRow, Sheet } from './common';
import { BadgeArt } from './IdentityProgress';
import { playCue } from './IdentitySound';

function Visit({ entry }: { entry: JournalEntry }) {
  const { identity, setIdentity, go, favorite, notify } = useKomi();
  const [confirm, setConfirm] = useState(false);
  const detail = identity.details[entry.id];
  const date = new Date(entry.date + 'T12:00:00');
  const store = getJournalStore(entry.restaurantId);
  const place = getJournalVisitName(entry);
  return <article className="ki-entry">
    <time dateTime={entry.date}>
      <strong>{date.getDate()}</strong>
      {date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}<br/>{date.getFullYear()}
    </time>
    <div className="ki-entry-body">
      <h2>{entry.dishName || place}</h2>
      {entry.dishName && <p>{place}</p>}
      {(detail?.city || store) && <small className="kr-row"><MapPin size={14}/>{store?.city || detail?.city}</small>}
      {detail?.photo && <img loading="lazy" alt={'Registro de ' + (entry.dishName || place)} src={detail.photo}/>}
      {(entry.rating || detail?.repeat) && <span className="kr-row ki-accent">
        {entry.rating && <><Star size={16} fill="currentColor"/>{entry.rating}/5</>}
        {detail?.repeat && <><RotateCcw size={16}/>Repetiria</>}
      </span>}
      {entry.note && <p className="ki-note">{entry.note}</p>}
      <small>{[...(detail?.flavors ?? []), detail?.regional ? 'Regional' : '', 'Não verificado'].filter(Boolean).join(' · ')}</small>
      <div className="ki-actions">
        <button className="kr-icon" aria-label={'Editar registro de ' + place}
          onClick={() => go('register', undefined, undefined, entry.id)}><PencilLine size={19}/></button>
        {store && <button className="kr-icon" aria-label={'Favoritar lugar ' + place}
          aria-pressed={identity.favoriteStores.includes(store.id)} onClick={() => favorite(store.id)}>
          <Heart size={18} fill={identity.favoriteStores.includes(store.id) ? 'currentColor' : 'none'}/>Lugar
        </button>}
        {entry.itemId && store && <button className="kr-icon" aria-label={'Favoritar prato ' + entry.dishName}
          aria-pressed={identity.favoriteDishes.includes(journalDishKey(entry))} onClick={() => favorite(store.id, entry.itemId)}>
          <Heart size={18} fill={identity.favoriteDishes.includes(journalDishKey(entry)) ? 'currentColor' : 'none'}/>Prato
        </button>}
        <button className="kr-icon" aria-label={'Excluir registro de ' + place}
          onClick={() => setConfirm(true)}><Trash2 size={18}/></button>
      </div>
      {store && <button className="ki-text-btn" onClick={() => go('store', store.id)}>Ver restaurante</button>}
    </div>
    {confirm && <Sheet title="Excluir registro?" close={() => setConfirm(false)}>
      <p>A experiência de {formatVisitDate(entry.date)} em {place} e a foto serão apagadas deste perfil. As insígnias conquistadas ficam.</p>
      <button className="kr-btn" onClick={() => {
        setConfirm(false);
        if (setIdentity(deleteVisit(identity, entry.id))) notify('Registro excluído');
      }}>Excluir registro</button>
      <button className="kr-btn secondary" onClick={() => setConfirm(false)}>Cancelar</button>
    </Sheet>}
  </article>;
}

export function Journal() {
  const { identity, go } = useKomi();
  const [filter, setFilter] = useState<'all'|'repeat'|'rated'>('all');
  const entries = identity.entries.filter(entry =>
    filter === 'all' || (filter === 'repeat' ? identity.details[entry.id]?.repeat : !!entry.rating)
  ).sort((a, b) => b.date.localeCompare(a.date));
  return <div className="kr-stack">
    <div className="kr-row kr-spread"><h1 className="kr-title">Diário</h1>
      <button className="kr-btn" onClick={() => go('register')}><Plus size={19}/>Registrar</button>
    </div>
    {identity.entries.length > 0 ? <>
      <div className="ki-chips" role="group" aria-label="Filtrar registros">
        {(['all', 'repeat', 'rated'] as const).map((key, index) =>
          <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{['Todos', 'Repetiria', 'Com nota'][index]}</button>)}
      </div>
      <div>{entries.length ? entries.map(entry => <Visit entry={entry} key={entry.id}/>) :
        <div className="ki-empty"><p>Nenhum registro neste filtro.</p>
          <button className="ki-text-btn" onClick={() => setFilter('all')}>Mostrar todos</button></div>}</div>
    </> : <section className="ki-empty ki-first">
      <BadgeArt id="page"/><h2>Sua primeira página</h2>
      <p>De um café em casa à feira da cidade. Guarde o prato, uma foto ou a lembrança de quem estava junto.</p>
    </section>}
    <div>
      <LinkRow to="badges" icon={<BadgeArt id="spice"/>}>Insígnias</LinkRow>
      <LinkRow to="passport" icon={<BookOpen/>}>Passaporte</LinkRow>
    </div>
    <small className="kr-muted">Diário privado neste dispositivo. Sua nota não altera avaliações do Guia.</small>
  </div>;
}

// Redraw in memory so the copy contains pixels only. No originals, metadata or remote image URLs.
async function makePhoto(file: File) {
  if (file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error();
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const factor = Math.min(1, 640 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * factor));
    canvas.height = Math.max(1, Math.round(image.height * factor));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error();
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const photo = canvas.toDataURL('image/jpeg', .76);
    if (photo.length >= 240000) throw new Error();
    return photo;
  } finally {
    image.close();
  }
}

export function Register() {
  const { route, identity, setIdentity, catalog, go, notify, sound } = useKomi();
  const original = identity.entries.find(entry => entry.id === route.query);
  const prior = original && identity.details[original.id];
  const [restaurantId, setRestaurantId] = useState(original?.restaurantId ?? route.id ?? '');
  const store = catalog.find(item => item.id === restaurantId);
  const [place, setPlace] = useState(original?.restaurantName ?? '');
  const [itemId, setItemId] = useState(original?.itemId ?? route.item ?? '');
  const [dishName, setDishName] = useState(original?.itemId ? '' : original?.dishName ?? '');
  const [date, setDate] = useState(original?.date ?? localVisitDate());
  const [rating, setRating] = useState<number | null>(original?.rating ?? null);
  const [note, setNote] = useState(original?.note ?? '');
  const [detail, setDetail] = useState<VisitDetail>(prior ?? {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [gained, setGained] = useState<Award[] | null>(null);
  const saving = useRef(false);
  const flavors = detail.flavors ?? [];
  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || saving.current) return;
    if (route.query && !original) return setError('Este registro não está mais disponível.');
    if ((!store && !place.trim()) || !date) return setError('Informe o lugar e a data da experiência.');
    const next = saveVisit(identity, {
      restaurantId, restaurantName: place, itemId, dishName, date, rating, note,
    }, { ...detail, city: store?.city || detail.city }, original?.id ?? crypto.randomUUID());
    if (!next) return setError('Confira a loja, o prato e a data. Use hoje ou uma data anterior.');
    saving.current = true;
    if (!setIdentity(next)) { saving.current = false; return; }
    const added = next.awards.slice(identity.awards.length);
    setGained(added);
    if (sound) playCue(added.length ? 'award' : 'save');
  }
  const firstAward = BADGES.find(b => b.id === gained?.[0]?.id);
  if (gained) return <section className="ki-empty kr-stack" aria-live="polite">
    {firstAward && <div className="ki-celebrate"><BadgeArt id={firstAward.id}/></div>}
    <span className="kr-label">Diário privado</span>
    <h1 className="kr-title">{original ? 'Registro atualizado' : 'Registro salvo'}</h1>
    {firstAward && <p>Você conquistou <strong>{firstAward.name}</strong>{gained.length > 1 ? ' e mais ' + (gained.length - 1) : ''}.</p>}
    <button className="kr-btn" autoFocus onClick={() => go('journal')}>Ver Diário</button>
    {firstAward && <button className="kr-btn secondary" onClick={() => go('badges', firstAward.id)}>Ver conquista</button>}
  </section>;
  return <form className="kr-stack ki-form" onSubmit={submit}>
    <div><span className="kr-label">Diário privado</span><h1 className="kr-title">{original ? 'Editar registro' : 'Registrar'}</h1></div>
    {catalog.length > 0 && <label className="ki-field">Lugar do Guia
      <select value={restaurantId} onChange={event => { setRestaurantId(event.target.value); setItemId(''); }}>
        <option value="">Outro lugar ou em casa</option>
        {catalog.map(item => <option key={item.id} value={item.id}>{item.name} · {item.city}</option>)}
      </select>
    </label>}
    {!store && <div className="ki-columns">
      <label className="ki-field">Onde você comeu?
        <input required maxLength={100} value={place} onChange={e => setPlace(e.target.value)} placeholder="Ex. Feira da praça"/>
      </label>
      <label className="ki-field">Cidade
        <input maxLength={80} value={detail.city ?? ''} onChange={e => setDetail({ ...detail, city: e.target.value })} placeholder="Opcional"/>
      </label>
    </div>}
    {!!store?.menu.length && <label className="ki-field">No cardápio
      <select value={itemId} onChange={e => setItemId(e.target.value)}>
        <option value="">Outro prato</option>
        {store.menu.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>}
    {!itemId && <label className="ki-field">Prato ou bebida
      <input maxLength={100} value={dishName} onChange={e => setDishName(e.target.value)} placeholder="Ex. Tapioca com queijo"/>
    </label>}
    <div className="ki-columns">
      <label className="ki-field">Quando?
        <input type="date" required max={localVisitDate()} value={date} onChange={e => setDate(e.target.value)}/>
      </label>
      <fieldset className="ki-field"><legend>Nota pessoal {rating ? '· ' + rating + '/5' : '· opcional'}</legend>
        <div className="ki-stars">
          {[1, 2, 3, 4, 5].map(n => <button type="button" key={n} aria-pressed={rating === n} aria-label={'Nota ' + n + ' de 5'}
            onClick={() => setRating(rating === n ? null : n)}><Star size={24} fill={n <= (rating ?? 0) ? 'currentColor' : 'none'}/></button>)}
        </div>
      </fieldset>
    </div>
    <label className="ki-field">Impressões
      <textarea rows={3} maxLength={400} placeholder="Que detalhe você quer lembrar?" value={note}
        onChange={e => setNote(e.target.value)}/>
    </label>
    <fieldset className="ki-field"><legend>Sabores que marcaram</legend>
      <div className="ki-chips">{FLAVORS.map(flavor => <button type="button" key={flavor} aria-pressed={flavors.includes(flavor)}
        onClick={() => setDetail({ ...detail, flavors: flavors.includes(flavor) ? flavors.filter(f => f !== flavor) : [...flavors, flavor] })}>{flavor}</button>)}</div>
    </fieldset>
    <div className="ki-checks">
      <label><input type="checkbox" checked={detail.regional ?? false} onChange={e => setDetail({ ...detail, regional: e.target.checked })}/>Cozinha regional</label>
      <label><input type="checkbox" checked={detail.repeat ?? false} onChange={e => setDetail({ ...detail, repeat: e.target.checked })}/>Repetiria</label>
    </div>
    {detail.photo && <div className="kr-row"><img className="ki-thumb" src={detail.photo} alt="Foto selecionada"/>
      <button type="button" disabled={busy} className="ki-text-btn" onClick={() => setDetail({ ...detail, photo: undefined })}>Remover foto</button>
    </div>}
    <label className="ki-photo kr-btn secondary">
      <Camera size={20}/>{busy ? 'Preparando foto…' : detail.photo ? 'Trocar foto' : 'Adicionar foto'}
      <input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={async event => {
        const image = event.target.files?.[0];
        if (!image) return;
        event.target.value = '';
        setBusy(true);
        try {
          const photo = await makePhoto(image);
          setDetail(current => ({ ...current, photo }));
        } catch { notify('Use uma foto menor em JPEG, PNG ou WebP de até 5 MB.'); }
        finally { setBusy(false); }
      }}/>
    </label>
    <small>Apenas neste dispositivo. Use uma imagem de teste, sem dados pessoais. Nenhum consumo será verificado.</small>
    {error && <p role="alert">{error}</p>}
    <button disabled={busy} className="kr-btn">Salvar registro</button>
  </form>;
}
