import { useLayoutEffect, useState } from 'react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { Save, Status, StoreArt } from './common';
import { useKomi, useSession } from './context';
import { KomaIcon, komaCategoryIcon } from '@/components/ds/KomaIcon';

// Keep private search terms and filters in memory only. History receives an opaque index.
// A new account, a reload or a new history entry never inherits another profile's search.
const snapshots = new WeakMap<object, Map<string, unknown>>();
let sequence = 0;
export function useExploreField<T>(field: string, initial: T | (() => T)) {
  const { member } = useSession();
  const { route, city } = useKomi();
  const prefix = city + ':' + route.screen + ':' + field + ':';
  const [value, setValue] = useState<T>(() => {
    const previous = snapshots.get(member)?.get(prefix + history.state?.krExplore);
    return previous !== undefined ? previous as T : typeof initial === 'function' ? (initial as () => T)() : initial;
  });
  useLayoutEffect(() => {
    let id = history.state?.krExplore;
    if (!id) {
      id = Date.now() + '-' + (++sequence);
      history.replaceState({ ...history.state, krExplore: id }, '');
    }
    const entries = snapshots.get(member) || new Map<string, unknown>();
    if (entries.size >= 96) entries.delete(entries.keys().next().value!);
    entries.set(prefix + id, value);
    snapshots.set(member, entries);
  }, [member, prefix, value]);
  return [value, setValue] as const;
}

function GuidePhoto({ source, store, eager }: { source: string; store: PrototypeRestaurant; eager: boolean }) {
  const [failed, fail] = useState(false);
  if (!failed && source) return <img className="kr-guide-art" src={source} alt=""
    loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => fail(true)}/>;
  const icon = komaCategoryIcon(store.category);
  const initials = store.name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toLocaleUpperCase('pt-BR');
  return <span className="kr-guide-art kr-guide-monogram" aria-hidden="true" data-kind={icon}>
    <strong>{initials}</strong><KomaIcon name={icon} size={15} treatment="outline"/>
  </span>;
}
export function GuideArt({ store, eager = false }: { store: PrototypeRestaurant; eager?: boolean }) {
  const source = store.heroImageUrl || store.menu.find(item => item.imageUrl?.startsWith('/images/'))?.imageUrl || '';
  return <GuidePhoto key={store.id + ':' + source} store={store} source={source} eager={eager}/>;
}

export function GuideClubBadge() {
  return <small className="kr-guide-benefit"><KomaIcon name="club-pass" size={14}/>Clube</small>;
}

export function Place({ store, detail, editorial, club }: {
  store: PrototypeRestaurant; detail?: string; editorial?: boolean; club?: boolean;
}) {
  const { go } = useKomi();
  return <div className="kr-x-place">
    <button className="kr-row" onClick={() => go('store', store.id)}>
      {editorial ? <GuideArt store={store}/> : <StoreArt store={store}/>}
      <span className="kr-x-place-name">
        <strong>{store.name}</strong>
        <small>{detail || store.neighborhood + ' · ' + store.category}</small>
        <Status store={store}/>
        {club && <GuideClubBadge/>}
      </span>
    </button>
    <Save store={store}/>
  </div>;
}
