'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Bookmark, ChevronDown, ChevronRight, Compass, MapPinned, Pencil, Plus, Route, Trash2 } from 'lucide-react';
import { discoveryMap } from '@koma-b2c/domain/discovery-feed';
import type { DiscoveryCollection } from '@koma-b2c/domain/discovery-state';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { normalizeExplore } from '@koma-b2c/domain/prototype-explore';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { LinkRow, Sheet, StoreArt } from './common';
import { Place, useExploreField } from './ExploreShared';
import { useKomi } from './context';
import { CoverArt, Sertao } from './ExploreArt';

function itinerary(stores: PrototypeRestaurant[], ids: string[]) {
  return ids.flatMap(id => stores.filter(store => store.id === id));
}

function editions(catalog: PrototypeRestaurant[]) {
  return [
    { id:'locals', title:'Almoço no Vale', stores:catalog.filter(s => ['Marmitaria','Regional'].includes(s.category)) },
    { id:'snack', title:'Da chapa ao copo', stores:catalog.filter(s => s.category === 'Hamburgueria') },
  ].filter(edition => edition.stores.length);
}

function MapArt({ points, stores, selected, select }: {
  points: ReturnType<typeof discoveryMap>; stores: PrototypeRestaurant[];
  selected: string; select: (id: string) => void;
}) {
  const line = points.map(p => [3.2*p.x,3.2*p.y].join(',')).join(' ');
  return <div className="kr-x-atlas" role="group" aria-label="Paradas no mapa">
    <svg aria-hidden="true" viewBox="0 0 320 320" preserveAspectRatio="none">
      <Sertao/>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points={line}
          stroke="var(--koma-r-cream)" strokeWidth="6"/>
        <polyline points={line}
          stroke="currentColor" strokeWidth="3.2" strokeDasharray="5 7"/>
      </g>
    </svg>
    <span className="kr-x-north" aria-hidden="true">N
      <svg width="26" height="28" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0 18 18 12 15 6 18ZM0 12 24 12 12 14Z"/>
        <path d="M12 4 12 14 16 16Z" fill="var(--koma-r-cream)"/>
      </svg>
    </span>
    {points.map((p, index) => <button key={p.id} onClick={() => select(p.id)}
      onKeyDown={event => {
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        event.preventDefault();
        const next = (index + step + points.length) % points.length;
        select(points[next].id);
        event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus({ preventScroll:true });
      }}
      style={{ left: p.x+'%', top: p.y+'%' }} aria-pressed={selected === p.id}
      data-side={p.x >= 50 ? 'left' : 'right'}>{index+1}
      <span>{stores.find(s => s.id === p.id)?.name}</span>
    </button>)}
  </div>;
}

const views = [['all','Todos'],['saved','Quero Provar'],['visited','Já provei']] as const;
export function MapView() {
  const { route, city, catalog, saved, identity, discovery, go } = useKomi();
  const initial = route.id === 'collection' || route.id === 'edition' ? route.id + ':' + route.item : route.id || 'all';
  const [mode, setMode] = useExploreField('mode', initial);
  const [selected, select] = useExploreField('pin', route.id === 'all' ? (route.item || '') : '');
  const personal = discovery.collections.map(c => ({ ...c, key:'collection:' + c.id }));
  const editorial = editions(catalog).map(c => ({
    name:c.title, key:'edition:' + c.id, storeIds:c.stores.map(s => s.id),
  }));
  const active = [...personal, ...editorial].find(c => c.key === mode);
  const showing = active?.key || views.find(([key]) => key === mode)?.[0] || 'all';
  const region = catalog.filter(store => store.city === city);
  const sequence = mode === 'saved' ? saved : mode === 'visited' ? getVisitedStores(identity.entries) :
    active?.storeIds || region.map(store => store.id);
  const subset = itinerary(region, sequence);
  const points = discoveryMap(subset);
  const current = points.find(p => p.id === selected) || points[0];
  const store = subset.find(s => s.id === current?.id);
  const links = points.slice(1).map((to, i) => {
    const from = points[i];
    return 111.2 * Math.hypot(to.latitude-from.latitude,
      (to.longitude-from.longitude)*Math.cos((from.latitude+to.latitude)*Math.PI/360));
  });
  const km = links.reduce((acc, n) => acc+n, 0);
  return <section className="kr-page kr-stack">
    <div className="kr-row kr-spread kr-x-map-title">
      <h1 className="kr-title kr-x-edition">{active ? active.name : <>Rotas <em>locais</em></>}</h1>
      <label className="kr-row">
        {views.find(([key]) => key === showing)?.[1] || 'Roteiro'}<ChevronDown size={16}/>
        <select aria-label="Mostrar no mapa" value={showing} onChange={e => { setMode(e.target.value); select(''); }}>
          {views.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          {personal.length > 0 && <optgroup label="Minhas listas">
            {personal.map(c => <option key={c.key} value={c.key}>{c.name}</option>)}
          </optgroup>}
          <optgroup label="Cadernos de sabores">
            {editorial.map(c => <option key={c.key} value={c.key}>{c.name}</option>)}
          </optgroup>
        </select>
      </label>
    </div>
    {store ? <>
      <div className="kr-x-map">
        <MapArt points={points} stores={subset} selected={store.id} select={select}/>
        <div>
          <div className="kr-row kr-spread kr-x-distance">
            <span className="kr-label">{points.length > 1 ? points.length + ' paradas' : '1 parada'}</span>
            <small>Simulação{links.length > 0 && ' · ≈ ' + km.toFixed(1).replace('.',',') + ' km em linha reta'}</small>
          </div>
          <div aria-live="polite" aria-atomic="true"><Place store={store}/></div>
          {points.length > 1 && <details className="kr-x-itinerary">
            <summary><Route size={18}/>Ordem das paradas<ChevronDown size={18}/></summary>
            <ol className="kr-x-stops">
              {points.map((p,i) => <li key={p.id}>
                <button onClick={() => select(p.id)} aria-pressed={p.id === store.id}>
                  <span>{i+1}</span>{subset.find(s => s.id === p.id)?.name}<ChevronRight size={17}/>
                </button>
              </li>)}
            </ol>
          </details>}
          <LinkRow icon={<MapPinned size={19}/>} to="collections">Organizar coleções</LinkRow>
        </div>
      </div>
    </> : <div className="kr-x-empty kr-stack">
      <Compass size={46}/>
      <h2>{mode === 'visited' ? 'Sem visitas mapeadas' : 'Sem pontos nesta cidade'}</h2>
      {mode === 'visited' && region.length ? <button className="kr-btn" onClick={() => go('register')}>Registrar visita</button>
        : region.length && !active ? <button className="kr-btn" onClick={() => go('guide')}>Ver Guia</button>
        : <button className="kr-btn" onClick={() => go('city')}>Escolher cidade</button>}
    </div>}
    {store && sequence.some(id => !region.some(s => s.id === id)) &&
      <LinkRow to="city">Ver pontos de outras cidades</LinkRow>}
  </section>;
}

export function CollectionForm({ edit, done, initialStops }: { edit?: DiscoveryCollection; done: () => void; initialStops?:string[] }) {
  const { discovery, setDiscovery, notify, catalog, saved } = useKomi();
  const [name, rename] = useState(edit?.name || '');
  const [selection, change] = useState(edit?.storeIds || initialStops || []);
  const [error, setError] = useState('');
  const [confirm, ask] = useState(false);
  function commit(collections: DiscoveryCollection[], text: string) {
    if (!setDiscovery({ ...discovery, collections })) { setError('Falha ao salvar. Tente novamente.'); return; }
    notify(text);
    done();
  }
  function move(index: number, by: number) {
    const next = [...selection];
    [next[index],next[index+by]] = [next[index+by],next[index]];
    change(next);
  }
  return <Sheet key={String(confirm)} title={confirm ? 'Excluir coleção' : edit ? 'Editar coleção' : 'Nova coleção'} close={done}>
    {confirm && edit ? <>
      <p>Excluir “{edit.name}”? Seus registros e Quero Provar permanecem.</p>
      <button className="kr-btn" onClick={() => commit(discovery.collections.filter(c => c.id !== edit.id), 'Coleção excluída.')}>Excluir coleção</button>
      <button className="kr-btn secondary" onClick={() => ask(false)}>Cancelar</button>
    </> : <form className="kr-stack" onChange={() => setError('')} onSubmit={e => {
      e.preventDefault();
      if (!name.trim()) return setError('Escolha um nome para a coleção.');
      if (!selection.length) return setError('Selecione pelo menos um restaurante.');
      if (discovery.collections.some(c => c.id !== edit?.id && normalizeExplore(c.name) === normalizeExplore(name))) {
        return setError('Você já tem uma coleção com esse nome.');
      }
      const next = { name: name.trim(), id: edit?.id || crypto.randomUUID(), storeIds: selection };
      commit(edit ? discovery.collections.map(c => c.id === edit.id ? next : c) : [next, ...discovery.collections], 'Coleção salva.');
    }}>
      <label>Nome da coleção
        <input value={name} onChange={e => rename(e.target.value)} maxLength={48} placeholder="Por exemplo, almoço de domingo"/>
      </label>
      <fieldset className="kr-x-filter"><legend>Paradas do roteiro</legend>
        {itinerary(catalog, [...selection, ...catalog.filter(s => !selection.includes(s.id)).map(s => s.id)]).map(s => {
          const index = selection.indexOf(s.id);
          return <div key={s.id} className="kr-x-options">
            <label><input type="checkbox" checked={index >= 0}
              onChange={e => change(e.target.checked ? [...selection,s.id] : selection.filter(id => id !== s.id))}/>
              <span>{s.name}<small>{s.city}{saved.includes(s.id) && ' · Quero Provar'}</small></span>
            </label>
            {index > 0 && <button aria-label={'Subir ' + s.name} type="button" onClick={() => move(index,-1)}><ArrowUp size={17}/></button>}
            {index >= 0 && index < selection.length-1 && <button aria-label={'Descer ' + s.name} type="button" onClick={() => move(index,1)}><ArrowDown size={17}/></button>}
          </div>;
        })}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <button className="kr-btn">Salvar coleção</button>
      {edit && <button type="button" className="kr-row" onClick={() => { setError(''); ask(true); }}><Trash2 size={18}/>Excluir</button>}
    </form>}
    {confirm && error && <p role="alert">{error}</p>}
  </Sheet>;
}

export function Collections() {
  const { catalog, discovery, saved, go, city } = useKomi();
  const [draft, setDraft] = useState<DiscoveryCollection | 'new'>();
  const [open, setOpen] = useExploreField('open','');
  const series = editions(catalog);
  const edition = series.find(c => c.id === open);
  return <section className="kr-page kr-stack">
    <h1 className="kr-title kr-x-edition">Cadernos <em>de sabores</em></h1>
    <div className="kr-x-covers">
      {series.map((c,i) => <button key={c.id} onClick={() => setOpen(open === c.id ? '' : c.id)} aria-expanded={open === c.id}>
        <span aria-hidden="true">KÔMI <i/> Nº 0{i+1}</span>
        <CoverArt snack={c.id === 'snack'}/>
        <strong>{c.title}</strong>
        <small>{c.stores.length} {c.stores.length === 1 ? 'lugar' : 'lugares'} <ChevronDown size={16}/></small>
      </button>)}
    </div>
    {edition && <div>
      <LinkRow icon={<MapPinned size={19}/>} onClick={() => go('map','edition',edition.id)}>Ver no mapa</LinkRow>
      {edition.stores.map(s => <Place key={s.id} store={s} detail={s.city}/>)}
    </div>}
    <div className="kr-row kr-spread">
      <h2>Minhas listas</h2>
      <button className="kr-btn kr-x-add" aria-label="Nova coleção" title="Nova coleção" onClick={() => setDraft('new')}><Plus size={21}/></button>
    </div>
    <div>
      <LinkRow icon={<Bookmark size={21}/>} to="saved" detail={saved.length ? saved.length+' '+(saved.length===1?'lugar':'lugares') : 'Ainda vazia'}>Quero Provar</LinkRow>
      {discovery.collections.map(collection => {
        const stores = itinerary(catalog, collection.storeIds);
        const expanded = open === collection.id;
        return <div key={collection.id} className="kr-x-list">
          <button onClick={() => setOpen(expanded ? '' : collection.id)} aria-expanded={expanded} className="kr-row kr-x-summary">
            {stores[0] && <StoreArt store={stores[0]}/>}
            <span>{collection.name}<small>{stores.length} {stores.length === 1 ? 'parada' : 'paradas'}</small></span>
            <ChevronRight size={18}/>
          </button>
          {expanded && <div>
            <div className="kr-row">
              <button className="kr-btn secondary" onClick={() => setDraft(collection)}><Pencil size={16}/>Editar</button>
              {stores.some(s => s.city === city) ?
                <button className="kr-btn secondary" onClick={() => go('map','collection',collection.id)}><MapPinned size={17}/>Ver rota local</button> :
                <button className="kr-btn secondary" onClick={() => go('city')}>Trocar cidade</button>}
            </div>
            {stores.map(s => <Place key={s.id} store={s} detail={s.city}/>)}
          </div>}
        </div>;
      })}
      <LinkRow icon={<Compass size={20}/>} to="creator">Conhecer criadores</LinkRow>
    </div>
    {draft && <CollectionForm edit={draft === 'new' ? undefined : draft} done={() => setDraft(undefined)}/>}
  </section>;
}
