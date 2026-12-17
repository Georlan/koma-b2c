import { useLayoutEffect, useState } from 'react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { Save, Status, StoreArt } from './common';
import { useKomi, useSession } from './context';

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

export function Place({ store, detail }: { store: PrototypeRestaurant; detail?: string }) {
  const { go } = useKomi();
  return <div className="kr-x-place">
    <button className="kr-row" onClick={() => go('store', store.id)}>
      <StoreArt store={store}/>
      <span className="kr-x-place-name">
        <strong>{store.name}</strong>
        <small>{detail || store.neighborhood + ' · ' + store.category}</small>
        <Status store={store}/>
      </span>
    </button>
    <Save store={store}/>
  </div>;
}
