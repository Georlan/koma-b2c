'use client';

import { useRef } from 'react';
import { KomaIcon } from './KomaIcon';

export function KomiSearchField({ value, onChange, label, placeholder, menu = false }: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  menu?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return <div className={menu ? 'komi-search-field komi-store-search' : 'komi-search-field local-search'}>
    <KomaIcon name="search" size={menu ? 18 : 20} />
    <input ref={input} type="search" aria-label={label} placeholder={placeholder} value={value}
      onChange={event => onChange(event.target.value)} />
    {value.length > 0 && <button type="button" className="local-icon-button komi-search-clear"
      aria-label={menu ? 'Limpar busca no cardápio' : 'Limpar busca'} onClick={() => {
        onChange('');
        input.current?.focus();
      }}><KomaIcon name="close" size={18} /></button>}
  </div>;
}
