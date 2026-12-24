import { guideStore as getJournalStore, visitName as getJournalVisitName } from '@koma-b2c/domain/renaissance-catalog';
import { useMemo, useRef, useState, useLayoutEffect, type FormEvent } from 'react';
import { matchesCatalogFields, normalizeExplore } from '@koma-b2c/domain/prototype-explore';
import { BookOpen, CalendarDays, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, Ellipsis, Heart, MapPin, PencilLine, RotateCcw, Search, Star, Store, Trash2, X } from 'lucide-react';
import {
  BADGES, CASHEW, FLAVORS, deleteVisit, saveVisit, type Award, type VisitDetail,
} from '@koma-b2c/domain/identity-engine';
import {
  formatVisitDate, journalDishKey, localVisitDate,
  type JournalEntry,
} from '@koma-b2c/domain/prototype-journal';
import { useKomi } from './context';
import { LinkRow, Sheet } from './common';
import { BadgeArt } from './IdentityProgress';
import { playCue } from './IdentitySound';
import { Sketchbook } from './IdentityPrint';
import { yearInReview } from '@koma-b2c/domain/year-in-review';
import { printCover } from './IdentityYearPrint';

function Visit({ entry }: { entry: JournalEntry }) {
  const { identity, setIdentity, go, favorite, notify } = useKomi();
  const [panel, setPanel] = useState<'options' | 'confirm' | null>(null);
  const detail = identity.details[entry.id];
  const date = new Date(entry.date + 'T12:00:00');
  const store = getJournalStore(entry.restaurantId);
  const place = getJournalVisitName(entry);
  const lovedStore = !!store && identity.favoriteStores.includes(store.id);
  const lovedDish = identity.favoriteDishes.includes(journalDishKey(entry));
  return <article className="ki-entry">
    <time dateTime={entry.date}>
      <strong>{date.getDate()}</strong>
      {date.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}<br/>{date.getFullYear()}
    </time>
    <div className="ki-entry-body">
      <div className="kr-row kr-spread ki-entry-title">
        <h2>{entry.dishName || place}</h2>
        <button className="kr-icon" aria-label={'Opções do registro de ' + place} aria-haspopup="dialog"
          onClick={() => setPanel('options')}><Ellipsis/></button>
      </div>
      {entry.dishName && <p>{place}</p>}
      {(detail?.city || store) && <small className="kr-row"><MapPin size={14}/>{store?.city || detail?.city}</small>}
      {detail?.photo && <figure className="ki-journal-photo"><img loading="lazy" alt={'Registro de ' + (entry.dishName || place)} src={detail.photo}/><figcaption>{place} · {formatVisitDate(entry.date)}</figcaption></figure>}
      {(entry.rating || detail?.repeat) && <span className="kr-row ki-accent">
        {entry.rating && <><Star size={16} fill="currentColor"/>{entry.rating}/5</>}
        {detail?.repeat && <><RotateCcw size={16}/>Repetiria</>}
      </span>}
      {entry.note && <p className="ki-note">{entry.note}</p>}
      <small>{[...(detail?.flavors ?? []), detail?.regional ? 'Regional' : '', 'Não verificado'].filter(Boolean).join(' · ')}</small>
    </div>
    {panel === 'options' && <Sheet title={entry.dishName || place} close={() => setPanel(null)}>
      <div>
        <LinkRow icon={<PencilLine/>} onClick={() => go('register', undefined, undefined, entry.id)}>Editar registro</LinkRow>
        {store && <LinkRow icon={<Store/>} onClick={() => go('store', store.id)}>Ver restaurante</LinkRow>}
        {store && <LinkRow icon={<Heart fill={lovedStore ? 'currentColor' : 'none'}/>}
          onClick={() => { setPanel(null); favorite(store.id); }}>
          {lovedStore ? 'Retirar lugar dos favoritos' : 'Favoritar lugar'}
        </LinkRow>}
        {entry.itemId && store && <LinkRow icon={<Heart fill={lovedDish ? 'currentColor' : 'none'}/>}
          onClick={() => { setPanel(null); favorite(store.id, entry.itemId); }}>
          {lovedDish ? 'Retirar prato dos favoritos' : 'Favoritar prato'}
        </LinkRow>}
        <LinkRow icon={<Trash2/>} onClick={() => setPanel('confirm')}>Excluir registro</LinkRow>
      </div>
    </Sheet>}
    {panel === 'confirm' && <Sheet title="Excluir registro?" close={() => setPanel(null)}>
      <p>{place} · {formatVisitDate(entry.date)}. Você perderá o registro{detail?.photo && ' e a foto'}. As insígnias ficam.</p>
      <button className="kr-btn" onClick={() => {
        setPanel(null);
        if (setIdentity(deleteVisit(identity, entry.id))) notify('Registro excluído');
      }}>Excluir registro</button>
      <button className="kr-btn secondary" onClick={() => setPanel(null)}>Cancelar</button>
    </Sheet>}
  </article>;
}

function YearInReview({ close }: { close: () => void }) {
  const { identity } = useKomi();
  const [selection, setSelection] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const root = useRef<HTMLDivElement>(null);
  const running = useRef(false);
  const { year, years, entries, repeats, taste, card } = yearInReview(identity, selection);
  async function download() {
    if (!card || !root.current || running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    try {
      const file = await printCover(card, root.current);
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch {
      setError('Não foi possível gerar o cartão. Tente de novo.');
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return <Sheet title="Meu ano à mesa" close={close}>
    <div ref={root} className="kr-stack ki-almanac">
      <p className="kr-muted">Seu Almanaque, a partir dos registros do Diário.</p>
      {years.length > 0 && <>
        <label className="ki-field">Ano<select disabled={busy} value={year} onChange={e => setSelection(e.target.value)}>
          {years.map(value => <option key={value}>{value}</option>)}
        </select></label>
        <dl>
          <div><dt>Registros</dt><dd>{entries.length}</dd></div>
          <div><dt>Lugares</dt><dd>{taste.places}</dd></div>
          <div><dt>Repetiria</dt><dd>{repeats}</dd></div>
        </dl>
      </>}
      {card ? <>
        <p className="kr-muted">O cartão não inclui nomes dos lugares, fotos, notas ou comentários.</p>
        <button className="kr-btn" disabled={busy} onClick={() => void download()}>{busy ? 'Gerando cartão…' : 'Baixar cartão do ano'}</button>
      </> : <p>Faça pelo menos dois registros no mesmo ano para liberar o cartão.</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  </Sheet>;
}

function JournalCalendar({ entries, month, day, selectMonth, selectDay }: {
  entries: JournalEntry[]; month: string; day: string;
  selectMonth: (month: string) => void; selectDay: (day: string) => void;
}) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const counts = new Map<string, number>();
  for (const entry of entries) counts.set(entry.date, (counts.get(entry.date) ?? 0) + 1);
  const months = [...new Set(entries.map(entry => entry.date.slice(0, 7)))].sort();
  const index = months.indexOf(month);
  const date = new Date(month + '-01T12:00:00');
  const total = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return <section className="ki-calendar" aria-label="Calendário de registros">
    <div className="ki-calendar-top">
      <button className="kr-icon" disabled={index <= 0} aria-label="Mês anterior com registros" onClick={() => selectMonth(months[index-1])}><ChevronLeft/></button>
      <label className="ki-month"><span className="ki-calendar-caption">Folhear o diário</span>
        <select value={month} aria-label="Mês do Diário" onChange={event => selectMonth(event.target.value)}>
          {months.map(m => <option value={m} key={m}>{new Date(m+'-01T12:00:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric'})}</option>)}
        </select>
      </label>
      <button className="kr-icon" disabled={index >= months.length - 1} aria-label="Próximo mês com registros" onClick={() => selectMonth(months[index+1])}><ChevronRight/></button>
    </div>
    <div className="ki-calendar-switch">
      <span className="ki-calendar-caption">Dias com memória</span>
      <button className="ki-text-btn" aria-expanded={calendarOpen} aria-controls="ki-calendar-days" onClick={()=>setCalendarOpen(open=>!open)}>{calendarOpen?'Ocultar calendário':'Ver calendário'} <ChevronDown size={14}/></button>
    </div>
    <div id="ki-calendar-days" className={calendarOpen?'ki-days':'ki-day-strip'}>
      {!calendarOpen && [...counts.entries()].filter(([key])=>key.startsWith(month)).sort(([a],[b])=>a.localeCompare(b)).map(([key,count])=><button key={key} data-count={count>2?'many':count} aria-pressed={day===key}
        aria-label={new Date(key+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})+' · '+count+(count===1?' registro':' registros')}
        onClick={()=>selectDay(day===key?'':key)}>{new Date(key+'T12:00:00').getDate()}<i aria-hidden="true"/></button>)}
      {calendarOpen && <>
      {['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(d => <span className="ki-weekday" key={d}>{d}</span>)}
      {Array.from({length:(date.getDay()+6)%7},(_,i)=><span key={'pad'+i}/>)}
      {Array.from({length:total},(_,i) => {
        const key = month+'-'+String(i+1).padStart(2,'0');
        const count = counts.get(key) ?? 0;
        return count ? <button key={key} data-count={count>2?'many':count} aria-pressed={day===key}
          aria-label={new Date(key+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})+' · '+count+(count===1?' registro':' registros')}
          onClick={()=>selectDay(day===key?'':key)}>{i+1}<i aria-hidden="true"/></button>
          : <span className="ki-day-empty" key={key}>{i+1}</span>;
      })}</>}
    </div>
    <div className="ki-calendar-legend"><span><i/>Dia com registro</span>{day&&<button className="ki-text-btn" onClick={()=>selectDay('')}>Ver mês inteiro</button>}</div>
  </section>;
}

export function Journal() {
  const { identity, route, catalog, go } = useKomi();
  const [panel, setPanel] = useState<'options' | 'year' | null>(null);
  const savedView = typeof window !== 'undefined' ? history.state?.krJournal : undefined;
  const [filter, setFilter] = useState<'all'|'repeat'|'rated'>(() => ['repeat','rated'].includes(savedView?.filter) ? savedView.filter : 'all');
  const [search, setSearch] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(() => typeof savedView?.month === 'string' ? savedView.month : '');
  const [day, setDay] = useState(() => typeof savedView?.day === 'string' ? savedView.day : '');
  useLayoutEffect(() => {
    history.replaceState({...history.state, krJournal:{filter,month:selectedMonth,day}},'');
  },[filter,selectedMonth,day]);
  const searchInput = useRef<HTMLInputElement>(null);
  const place = route.id ? catalog.find(store => store.id === route.id) : undefined;
  const placeEntries = useMemo(() => identity.entries
    .filter(entry => !place || entry.restaurantId === place.id)
    .sort((a, b) => b.date.localeCompare(a.date)), [identity.entries, place]);
  const term = normalizeExplore(search);
  const latestMonth = placeEntries[0]?.date.slice(0,7) ?? '';
  const month = selectedMonth && placeEntries.some(entry => entry.date.startsWith(selectedMonth)) ? selectedMonth : latestMonth;
  function selectMonth(next: string) { setSelectedMonth(next); setDay(''); setSearch(''); }
  const entries = placeEntries.filter(entry =>
    (term || (entry.date.startsWith(month) && (!day || day.slice(0,7)!==month || entry.date===day))) &&
    (filter === 'all' || (filter === 'repeat' ? identity.details[entry.id]?.repeat : !!entry.rating)) &&
    matchesCatalogFields(term, [getJournalVisitName(entry), entry.dishName ?? '',
      identity.details[entry.id]?.city ?? getJournalStore(entry.restaurantId)?.city ?? ''])
  );
  return <div className="kr-stack">
    <div className="kr-row kr-spread ki-journal-head">
      <h1 className="kr-title">Diário</h1>
      <button className="kr-icon" aria-label="Mais opções do Diário" aria-haspopup="dialog" onClick={() => setPanel('options')}><Ellipsis/></button>
    </div>
    <p className="ki-journal-deck">Lugares, sabores e histórias que ficam.</p>
    {place && <div className="kr-row kr-spread ki-journal-placement">
      <strong>{place.name}</strong>
      <button className="ki-text-btn" onClick={() => go('journal')}>Todas as visitas</button>
    </div>}
    {placeEntries.length > 0 ? <>
      <JournalCalendar entries={placeEntries} month={month} day={day} selectMonth={selectMonth} selectDay={next=>{setDay(next);setSearch('')}}/>
      <div className="ki-journal-search">
        <label className="kr-find"><Search size={18} aria-hidden="true"/>
          <input ref={searchInput} type="search" value={search} maxLength={120} aria-label="Buscar no Diário"
            placeholder="Lugar, prato ou cidade" onChange={event => setSearch(event.target.value)}/>
        </label>
        {search && <button className="kr-icon" aria-label="Limpar busca" onClick={() => {
          setSearch(''); searchInput.current?.focus();
        }}><X size={18} aria-hidden="true"/></button>}
      </div>
      <div className="ki-filter" role="group" aria-label="Filtrar registros">
        {(['all', 'repeat', 'rated'] as const).map((key, index) =>
          <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{['Todos', 'Repetiria', 'Com nota'][index]}</button>)}
      </div>
      <div className="ki-journal-entries"><p className="ki-calendar-caption" role="status">{term ? 'Resultados em todo o Diário' : day ? formatVisitDate(day) : 'Registros do mês'} · {entries.length} {entries.length===1?'registro':'registros'}</p>{entries.length ? entries.map(entry => <Visit entry={entry} key={entry.id}/>) :
        <div className="ki-empty"><p role="status">{term ? 'Nenhuma visita encontrada.' : 'Nenhum registro neste filtro.'}</p>
          {filter !== 'all' && <button className="ki-text-btn" onClick={() => setFilter('all')}>Mostrar todos</button>}</div>}</div>
    </> : <section className="ki-leaf">
      <div className="ki-landscape"><Sketchbook/><BadgeArt id="page"/></div>
      <h2>{place ? 'Nenhuma visita nesta casa' : 'Primeira página'}</h2>
      <p>Que sabor você quer lembrar? O seu Diário cresce com as suas próprias visitas.</p>
    </section>}
    {panel === 'options' && <Sheet title="Diário" close={() => setPanel(null)}>
      <div>
        <LinkRow to="badges" icon={<BadgeArt id="spice"/>}>Insígnias</LinkRow>
        <LinkRow to="passport" icon={<BookOpen/>}>Passaporte</LinkRow>
        <LinkRow onClick={() => setPanel('year')} icon={<CalendarDays/>}>Meu ano à mesa</LinkRow>
      </div>
      <small>Registros locais e privados. Suas notas são somente suas.</small>
    </Sheet>}
    {panel === 'year' && <YearInReview close={() => setPanel(null)}/>}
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
  const [restaurantId, setRestaurantId] = useState(original?.restaurantId ?? (route.id === 'flavors' ? '' : route.id ?? ''));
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
  const [gained, setGained] = useState<(Award | {id:'caju'})[] | null>(null);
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
    const added: (Award | {id:'caju'})[] = next.awards.slice(identity.awards.length);
    if ((next.seasons?.length ?? 0) > (identity.seasons?.length ?? 0)) added.unshift({id:'caju'});
    if (sound) playCue(added.length ? 'award' : 'save');
    if (added.length) setGained(added);
    else {
      go('journal');
      notify(original ? 'Registro atualizado' : 'Registro salvo');
    }
  }
  const firstAward = [CASHEW,...BADGES].find(b => b.id === gained?.[0]?.id);
  if (gained) return <section className="ki-empty kr-stack" aria-live="polite">
    <div className="ki-saved-stamp" aria-hidden="true"><Check size={30}/><span>Página guardada</span></div>
    <span className="kr-label">Diário privado</span>
    <h1 className="kr-title">{original ? 'Registro atualizado' : 'Registro salvo'}</h1>
    <p>{original ? 'Sua página foi atualizada.' : 'Uma nova página no seu Diário.'} {store ? store.name : place} · {formatVisitDate(date)}</p>
    {firstAward && <p>Você conquistou <strong>{firstAward.name}</strong>{gained.length > 1 ? ' e mais ' + (gained.length - 1) : ''}.</p>}
    <button className="kr-btn" autoFocus onClick={() => go('journal')}>Ver Diário</button>
    {firstAward && <button className="ki-text-btn" onClick={() => go('badges', firstAward.id)}>Ver conquista</button>}
  </section>;
  return <form className="kr-stack ki-form" onSubmit={submit}>
    <div className="kr-row kr-spread ki-form-head">
      <div><span className="kr-label">Diário privado</span><h1 className="kr-title">{original ? 'Editar registro' : 'Registrar'}</h1></div>
      <label className="ki-field ki-date-stamp"><span><CalendarDays size={13} aria-hidden="true"/> <span aria-hidden="true">Data da visita</span><span className="ki-reader">Quando?</span></span>
        <input type="date" required max={localVisitDate()} value={date} onChange={e => setDate(e.target.value)}/>
      </label>
    </div>
    <p className="ki-memory-boundary">{store?.isPartner ? "Uma visita ao parceiro. Sua nota e suas impressões ficam só no seu Diário." : store ? "Memória de um lugar do Guia. Sua nota e suas impressões ficam só no seu Diário." : "Memória pessoal. Registre o que viveu em casa ou em outro lugar, sem incluir esse local no Guia."}</p>
    {catalog.length > 0 && <label className="ki-field ki-place-select"><span>Lugar do Guia</span>
      <select value={restaurantId} onChange={event => { setRestaurantId(event.target.value); setItemId(''); }}>
        <option value="">Em casa ou outro lugar</option>
        {catalog.map(item => <option key={item.id} value={item.id}>{item.name} · {item.city}</option>)}
      </select>
    </label>}
    {!store && <div className="ki-where">
      <label className="ki-field">Onde você comeu?
        <input required maxLength={100} value={place} onChange={e => setPlace(e.target.value)} placeholder="Feira da praça"/>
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
    <fieldset className="ki-field ki-rating">
      <legend>Nota pessoal {rating && '· ' + rating + '/5'}</legend>
      <div className="ki-stars">
        {[1, 2, 3, 4, 5].map(n => <button type="button" key={n} aria-pressed={rating === n} aria-label={'Nota ' + n + ' de 5'}
          onClick={() => setRating(rating === n ? null : n)}><Star size={24} fill={n <= (rating ?? 0) ? 'currentColor' : 'none'}/></button>)}
      </div>
    </fieldset>
    <label className="ki-field ki-note-paper">Impressões
      <textarea rows={2} maxLength={400} placeholder="Que detalhe você quer lembrar?" value={note}
        onChange={e => setNote(e.target.value)}/>
    </label>
    <details className="ki-extra" open={route.id === 'flavors' || !!prior?.flavors?.length || prior?.regional || prior?.repeat}>
      <summary>Sabores e preferências<ChevronDown size={19}/></summary>
      <fieldset className="ki-field"><legend className="ki-reader">Sabores que marcaram</legend>
        <div className="ki-chips">{FLAVORS.map(flavor => <button type="button" key={flavor} aria-pressed={flavors.includes(flavor)}
          onClick={() => setDetail({ ...detail, flavors: flavors.includes(flavor) ? flavors.filter(f => f !== flavor) : [...flavors, flavor] })}>{flavor}</button>)}</div>
      </fieldset>
      <div className="ki-checks">
        <label><input type="checkbox" checked={detail.regional ?? false} onChange={e => setDetail({ ...detail, regional: e.target.checked })}/>Cozinha regional</label>
        <label><input type="checkbox" checked={detail.repeat ?? false} onChange={e => setDetail({ ...detail, repeat: e.target.checked })}/>Repetiria</label>
      </div>
    </details>
    {detail.photo && <div className="ki-form-photo"><figure className="ki-polaroid"><img src={detail.photo} alt="Foto selecionada"/><figcaption>{store?.name || place || "Minha lembrança"} · {formatVisitDate(date)}</figcaption></figure>
      <button type="button" disabled={busy} className="ki-text-btn" onClick={() => setDetail({ ...detail, photo: undefined })}>Remover foto</button>
    </div>}
    {error && <p role="alert">{error}</p>}
    <div className="ki-form-footer">
      <div className="kr-row ki-camera">
        <label className="ki-photo ki-photo-control" title={detail.photo ? 'Trocar foto' : 'Adicionar foto'}>
          <Camera size={20}/><span>{busy ? 'Preparando foto…' : detail.photo ? 'Trocar foto' : 'Adicionar foto'}</span>
          <input type="file" aria-describedby="ki-photo-note" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={async event => {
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
        <small id="ki-photo-note">{busy ? 'Preparando foto…' : 'Use foto de teste sem dados pessoais.'}<br/>Registro local, sem verificação.</small>
      </div>
      <button disabled={busy} className="kr-btn ki-submit">Salvar registro</button>
    </div>
  </form>;
}
