'use client';

import { KomaIcon, komaCategoryIcon } from './KomaIcon';

export function CategoryItem({ id, label, active, onSelect }: {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button type="button" className="local-category" aria-pressed={active} onClick={onSelect}>
      <span><KomaIcon name={komaCategoryIcon(id)} size={26} /></span>
      {label}
    </button>
  );
}
