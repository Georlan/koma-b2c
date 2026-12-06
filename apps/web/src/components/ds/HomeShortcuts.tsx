'use client';

import { useLayoutEffect, useRef } from 'react';
import { KomaIcon, type KomaIconName } from './KomaIcon';

export type HomeShortcut = 'club' | 'saved' | 'settings' | 'preferences';
const options = [
  { key: 'club', label: 'Clube KÔMI', icon: 'club' },
  { key: 'saved', label: 'Quero Provar', detail: 'Restaurantes salvos', icon: 'bookmark' },
  { key: 'preferences', label: 'Preferências gastronômicas', icon: 'search' },
  { key: 'settings', label: 'Configurações', detail: 'Aparência', icon: 'profile' },
] as const satisfies ReadonlyArray<{ key: HomeShortcut; label: string; detail?: string; icon: KomaIconName }>;

export function HomeShortcuts({ onClose, onSelect, autoRotate, onRotationChange }: {
  autoRotate: boolean; onRotationChange: (enabled: boolean) => void;
  onClose: () => void; onSelect: (value: HomeShortcut) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const trigger = document.activeElement;
    element.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      element.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} id="local-home-shortcuts" aria-labelledby="local-home-shortcuts-title" className="local-home-drawer"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="local-drawer-content">
        <div className="local-drawer-heading">
          <div className="local-drawer-profile">
            <span aria-hidden="true"><KomaIcon name="profile" size={19} /></span>
            <div><h2 id="local-home-shortcuts-title">Seus atalhos</h2><p>Modo visitante</p></div>
          </div>
          <button type="button" className="local-icon-button" aria-label="Fechar atalhos" autoFocus onClick={onClose}>
            <KomaIcon name="close" size={21} />
          </button>
        </div>
        <div role="group" aria-label="Atalhos da Home">
          {options.map((option) => (
            <button type="button" key={option.key} className="local-drawer-link" onClick={() => onSelect(option.key)}>
              <KomaIcon name={option.icon} size={21} />
              <span><strong>{option.label}</strong>{'detail' in option && <small>{option.detail}</small>}</span>
              <KomaIcon name="arrow" size={16} />
            </button>
          ))}
          <button type="button" role="switch" aria-checked={autoRotate} className="local-drawer-link"
            onClick={() => onRotationChange(!autoRotate)}>
            <KomaIcon name="arrow" size={21} />
            <span><strong>Rotação automática dos banners</strong><small>{autoRotate ? 'Ativada' : 'Desativada'}</small></span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
