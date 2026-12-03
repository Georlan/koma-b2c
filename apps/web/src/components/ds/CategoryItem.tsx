'use client';

import { komaCategoryIcon } from './KomaIcon';
import { KomaVitrine25d } from './KomaVitrine25d';

export function CategoryItem({ id, label, active, onSelect }: {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button type="button" className="local-category" aria-pressed={active} onClick={onSelect}>
      <span><KomaVitrine25d name={komaCategoryIcon(id)} size={39} /></span>
      {label}
    </button>
  );
}
