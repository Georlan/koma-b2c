'use client';

import { Fragment, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Bookmark, ChevronRight, Compass, MapPinned, Pencil, Plus, Route, Trash2 } from 'lucide-react';
import { discoveryMap } from '@koma-b2c/domain/discovery-feed';
import type { DiscoveryCollection } from '@koma-b2c/domain/discovery-state';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { normalizeExplore } from '@koma-b2c/domain/prototype-explore';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { LinkRow, Sheet, StoreArt } from './common';
import { Place, useExploreField } from './ExploreShared';
import { useKomi } from './context';

function itinerary(stores: PrototypeRestaurant[], ids: string[]) {
  return ids.flatMap(id => stores.filter(store => store.id === id));
}

function MapArt({ points, stores, selected, select }: {
  points: ReturnType<typeof discoveryMap>; stores: PrototypeRestaurant[];
  selected: string; select: (id: string) => void;
}) {
  return <div className="kr-x-atlas">
    <svg aria-hidden="true" viewBox="0 0 320 320" preserveAspectRatio="none">
      <defs>
        <pattern id="kr-cross" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 16H32M16 0V32" stroke="currentColor" strokeWidth=".45" opacity=".4"/>
          <circle cx="16" cy="16" r="1.65" fill="currentColor" opacity=".3"/>
        </pattern>
      </defs>
      <rect width="320" height="320" fill="url(#kr-cross)"/>
      {[0,1,2,3,4,5,6].map(i => <Fragment key={i}>
        <path d="M-7 188 Q-16 129 51 124 C142 121 112 36 190 40 Q235 38 235 -19"
          stroke="currentColor" opacity=".16" strokeWidth="1.6" fill="none" transform={'translate(' + (-8*i) + ',' + (-7*i) + ')'}/>
        <circle cx="266" cy="306" r={48+10*i} fill="none" stroke="currentColor" opacity=".13" strokeWidth="1.6"/>
      </Fragment>)}
      <polyline points={points.map(p => [3.2*p.x,3.2*p.y].join(',')).join(' ')} stroke="currentColor"
        strokeWidth="2.8" fill="none" strokeDasharray="4 7" strokeLinecap="round"/>
    </svg>
    <span className="kr-x-north"><ArrowUp size={16}/> N</span>
    {points.map((p, index) => <button key={p.id} onClick={() => select(p.id)}
      style={{ left: p.x+'%', top: p.y+'%' }} aria-pressed={selected === p.id}
      data-side={p.x >= 50 ? 'left' : 'right'}>{index+1}
      <span>{stores.find(s => s.id === p.id)?.name}</span>
    </button>)}
  </div>;
}

const views = [['all','Todos'],['saved','Quero Provar'],['visited','Já provei']] as const;
export function MapView() {
  const { route, city, catalog, saved, identity, discovery, go } = useKomi();
  const [mode, setMode] = useExploreField('mode', route.id || 'all');
  const [selected, select] = useExploreField('pin', route.id === 'all' ? (route.item || '') : '');
  const active = route.id === 'collection' ? discovery.collections.find(c => c.id === route.item) : undefined;
  const region = catalog.filter(store => store.city === city);
  const sequence = mode === 'saved' ? saved : mode === 'visited' ? getVisitedStores(identity.entries) :
    mode === 'collection' && active ? active.storeIds : region.map(store => store.id);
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
    <div><span className="kr-label">Mapa · {city}</span>
      <h1 className="kr-title">{mode === 'collection' && active ? active.name : 'Sabores por perto'}</h1>
    </div>
    <div className="kr-x-chips">
      {views.map(([key, label]) => <button key={key} aria-pressed={key === mode}
        onClick={() => { setMode(key); select(''); }}>{label}</button>)}
      {active && <button aria-pressed={mode === 'collection'} onClick={() => setMode('collection')}>Minha rota</button>}
    </div>
    {store ? <>
      <div className="kr-x-map">
        <MapArt points={points} stores={subset} selected={store.id} select={select}/>
        <div className="kr-stack">
          <div className="kr-row kr-spread">
            <span className="kr-label">{points.length > 1 ? 'Roteiro · ' + points.length + ' paradas' : 'Uma parada'}</span>
            {links.length > 0 && <strong>≈ {km.toFixed(1).replace('.',',')} km</strong>}
          </div>
          <small className="kr-muted">Coordenadas simuladas. Distâncias em linha reta, sem orientação de trânsito.</small>
          <Place store={store}/>
          {points.length > 1 && <ol className="kr-x-stops">
            {points.map((p,i) => <li key={p.id}>
              <button onClick={() => select(p.id)} aria-pressed={p.id === store.id}>
                <span>{i+1}</span>{subset.find(s => s.id === p.id)?.name}<ChevronRight size={17}/>
              </button>
            </li>)}
          </ol>}
        </div>
      </div>
      <button className="kr-x-route" onClick={() => go('collections')}><Route size={20}/>Organizar minhas coleções<ArrowRight size={18}/></button>
    </> : <div className="kr-x-empty kr-stack">
      <Compass size={46}/>
      <h2>{mode === 'visited' ? 'Sem visitas mapeadas' : 'Sem pontos neste recorte'}</h2>
      <p>{mode === 'visited' ? 'Só entram no mapa locais do Diário com coordenadas nesta cidade.' :
        'Escolha outra cidade ou salve lugares pelo Guia.'}</p>
      <button className="kr-btn" onClick={() => go(region.length ? 'guide' : 'city')}>
        {region.length ? 'Ver Guia' : 'Escolher cidade'}
      </button>
    </div>}
    {(mode === 'visited' || mode === 'saved' || mode === 'collection') && sequence.some(id => !region.some(s => s.id === id)) &&
      <LinkRow to="city">Ver pontos de outras cidades</LinkRow>}
  </section>;
}

function CollectionForm({ edit, done }: { edit?: DiscoveryCollection; done: () => void }) {
  const { discovery, setDiscovery, notify, catalog, saved } = useKomi();
  const [name, rename] = useState(edit?.name || '');
  const [selection, change] = useState(edit?.storeIds || []);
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
  return <Sheet title={edit ? 'Editar coleção' : 'Nova coleção'} close={done}>
    {confirm && edit ? <>
      <p>Excluir “{edit.name}”? Seus registros e Quero Provar permanecem.</p>
      <button className="kr-btn" onClick={() => commit(discovery.collections.filter(c => c.id !== edit.id), 'Coleção excluída.')}>Excluir coleção</button>
      <button className="kr-btn secondary" onClick={() => ask(false)}>Cancelar</button>
    </> : <form className="kr-stack" onSubmit={e => {
      e.preventDefault();
      if (!name.trim()) return setError('Escolha um nome para a coleção.');
      if (!selection.length) return setError('Selecione pelo menos um restaurante.');
      if (discovery.collections.some(c => c.id !== edit?.id && normalizeExplore(c.name) === normalizeExplore(name))) {
        return setError('Você já tem uma coleção com esse nome.');
      }
      const next = { name: name.trim(), id: edit?.id || crypto.randomUUID(), storeIds: selection };
      commit(edit ? discovery.collections.map(c => c.id === edit.id ? next : c) : [next, ...discovery.collections], 'Coleção salva neste perfil.');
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
      <button className="kr-btn">Salvar coleção</button>
      {edit && <button type="button" className="kr-row" onClick={() => ask(true)}><Trash2 size={18}/>Excluir</button>}
    </form>}
    {error && <p role="alert">{error}</p>}
  </Sheet>;
}

export function Collections() {
  const { catalog, discovery, saved, go, city } = useKomi();
  const [draft, setDraft] = useState<DiscoveryCollection | 'new'>();
  const [open, setOpen] = useExploreField('open','');
  const series = [
    { id:'locals', title:'Almoço no Vale', poster:'raiz', stores:catalog.filter(s => ['Marmitaria','Regional'].includes(s.category)) },
    { id:'snack', title:'Da chapa ao copo', poster:'brasa', stores:catalog.filter(s => s.category === 'Hamburgueria') },
  ].filter(edition => edition.stores.length);
  const edition = series.find(c => c.id === open);
  return <section className="kr-page kr-stack">
    <div><span className="kr-label">Seleção editorial</span><h1 className="kr-title">Coleções</h1></div>
    <div className="kr-x-covers">
      {series.map(c => <button key={c.id} onClick={() => setOpen(open === c.id ? '' : c.id)} aria-expanded={open === c.id}>
        <img src={'/renaissance/media/' + c.poster + '.jpg'} alt=""/>
        <span><strong>{c.title}</strong><small>{c.stores.length} {c.stores.length === 1 ? 'lugar' : 'lugares'} · CE</small></span>
      </button>)}
    </div>
    {edition && <div>
      {edition.stores.map(s => <Place key={s.id} store={s} detail={s.city}/>)}
    </div>}
    <div className="kr-row kr-spread kr-x-mine">
      <h2>Minhas listas</h2>
      <button className="kr-btn secondary" onClick={() => setDraft('new')}><Plus size={18}/>Nova coleção</button>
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
      {!discovery.collections.length && <p className="kr-muted kr-x-hint">Junte lugares em uma coleção privada e defina a ordem das paradas.</p>}
    </div>
    <LinkRow icon={<Compass size={20}/>} to="creator">Conhecer criadores</LinkRow>
    {draft && <CollectionForm edit={draft === 'new' ? undefined : draft} done={() => setDraft(undefined)}/>}
  </section>;
}
