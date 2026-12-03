'use client';

import { KomaIcon, type KomaIconName } from './KomaIcon';

const categoryIcons: Record<string, KomaIconName> = {
  Todas: 'restaurant',
  Hamburgueria: 'burger',
  Pizzaria: 'pizza',
  Marmitaria: 'marmita',
  Regional: 'regional',
  Cafeteria: 'drink',
  Doceria: 'dessert',
};

export function CategoryItem({ id, label, active, onSelect }: {
  id: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button type="button" className="local-category" aria-pressed={active} onClick={onSelect}>
      <span><KomaIcon name={categoryIcons[id] ?? 'restaurant'} size={26} /></span>
      {label}
    </button>
  );
}
