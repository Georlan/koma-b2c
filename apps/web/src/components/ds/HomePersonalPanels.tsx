'use client';

import { useState, type ReactNode } from 'react';
import {
  DELIVERY_CITIES, EMPTY_DELIVERY_DRAFT, deliveryAddressLine, readDeliveryAddress, removeDeliveryAddress, saveDeliveryAddress,
  type DeliveryDraft, type HomeNotice, type HomePersonal,
} from '@koma-b2c/domain/prototype-home-personal';
import type { ClubBenefitCardData } from '@koma-b2c/domain/prototype-club-home';
import { LocalDialog } from './LocalDialog';
import { KomaIcon } from './KomaIcon';
import { formatMoney } from './formatMoney';

function Panel({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <LocalDialog label={title} onClose={onClose} className="komi-home-panel" dismissOnBackdrop>
    <header><h2>{title}</h2><button type="button" className="local-icon-button" aria-label="Fechar" onClick={onClose}><KomaIcon name="close" size={20} /></button></header>
    {children}
  </LocalDialog>;
}

export function HomeAddressPanel({ personal, city, onUpdate, onClose }: {
  personal: HomePersonal; city: string; onUpdate: (change: (previous: HomePersonal) => HomePersonal) => void; onClose: () => void;
}) {
  const [draft, setDraft] = useState<DeliveryDraft | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [confirmRemoval, setConfirmRemoval] = useState<string | null>(null);
  const [error, setError] = useState('');
  const selectedCity = DELIVERY_CITIES.find(option => option === city) ?? DELIVERY_CITIES[0];

  return <Panel title="Endereço de entrega" onClose={onClose}>
    <p>Salvo neste dispositivo para a simulação de entrega.</p>
    {draft ? <form onSubmit={event => {
      event.preventDefault();
      const id = editing ?? globalThis.crypto?.randomUUID?.() ?? String(Date.now());
      const address = readDeliveryAddress({ ...draft, id });
      if (!address) { setError('Preencha o apelido, a rua e o número.'); return; }
      onUpdate(previous => saveDeliveryAddress(previous, address));
      setDraft(null);
      setError('');
    }}>
      <label>Apelido<input required maxLength={32} value={draft.label} onChange={e => setDraft({ ...draft, label: e.target.value })} /></label>
      <label>Cidade do endereço<select value={draft.city} onChange={e => setDraft({ ...draft, city: e.target.value as DeliveryDraft['city'] })}>
        {DELIVERY_CITIES.map(option => <option key={option}>{option}</option>)}
      </select></label>
      <label>Rua<input required maxLength={100} value={draft.street} onChange={e => setDraft({ ...draft, street: e.target.value })} /></label>
      <label>Número<input required maxLength={16} value={draft.number} onChange={e => setDraft({ ...draft, number: e.target.value })} /></label>
      <label>Complemento (opcional)<input maxLength={100} value={draft.complement} onChange={e => setDraft({ ...draft, complement: e.target.value })} /></label>
      {error && <p role="alert">{error}</p>}
      <div className="home-panel-actions"><button className="koma-btn" type="submit">Salvar endereço</button><button className="local-text-button" type="button" onClick={() => { setDraft(null); setError(''); }}>Cancelar</button></div>
    </form> : <>
      {personal.addresses.length === 0 && <p>Nenhum endereço salvo.</p>}
      {personal.addresses.map(address => <div key={address.id} className="home-address-entry">
        <button type="button" className="home-address-pick" aria-pressed={personal.activeAddressId === address.id}
          onClick={() => { onUpdate(previous => ({ ...previous, activeAddressId: address.id })); onClose(); }}>
          <strong>{address.label}</strong><small>{deliveryAddressLine(address)}</small>
          {personal.activeAddressId === address.id && <KomaIcon name="checked" size={19} />}
        </button>
        {confirmRemoval === address.id
          ? <div className="home-panel-actions"><button type="button" className="local-text-button" onClick={() => {
            onUpdate(previous => removeDeliveryAddress(previous, address.id)); setConfirmRemoval(null);
          }}>Confirmar remoção</button><button type="button" className="local-text-button" onClick={() => setConfirmRemoval(null)}>Cancelar</button></div>
          : <div className="home-panel-actions"><button type="button" className="local-text-button" aria-label={`Editar ${address.label}`} onClick={() => {
            setEditing(address.id); setDraft(address);
          }}>Editar</button><button type="button" className="local-text-button" aria-label={`Remover ${address.label}`} onClick={() => setConfirmRemoval(address.id)}>Remover</button></div>}
      </div>)}
      <button type="button" className="koma-btn" onClick={() => { setEditing(null); setDraft({ ...EMPTY_DELIVERY_DRAFT, city: selectedCity }); }}>Novo endereço</button>
    </>}
  </Panel>;
}

export function HomeNoticePanel({ notices, enabled, onToggle, onOpen, onClose }: {
  notices: HomeNotice[]; enabled: boolean; onToggle: (value: boolean) => void; onOpen: (notice: HomeNotice) => void; onClose: () => void;
}) {
  return <Panel title="Avisos" onClose={onClose}>
    <label className="home-notice-preference"><input type="checkbox" checked={enabled} onChange={event => onToggle(event.target.checked)} /> Avisos de ofertas</label>
    {notices.length === 0 && <p>Nenhum aviso por aqui.</p>}
    {notices.map(notice => <button key={notice.id} type="button" className="home-address-pick home-notice-item" onClick={() => onOpen(notice)}>
      <strong>{notice.title}</strong><small>{notice.detail}</small>{notice.unread && <span className="home-unread">Novo</span>}
    </button>)}
  </Panel>;
}

export function HomeOfferPanel({ offer, onDish, onClose }: { offer: ClubBenefitCardData; onDish: () => void; onClose: () => void }) {
  return <Panel title="Condições da oferta" onClose={onClose}>
    <p className="home-demo-label">Demonstração · Clube KÔMI</p>
    <h3>{offer.dish}</h3><p>{offer.restaurant} · {offer.city}</p>
    <div className="home-offer-price koma-num"><s>{formatMoney(offer.price.normalCents)}</s><strong>{formatMoney(offer.price.memberCents)}</strong></div>
    <p>Exemplo para membro ativo. {offer.conditions}</p>
    <p>A simulação do pedido usa o preço do cardápio.</p>
    <button type="button" className="koma-btn" onClick={onDish}>Ver prato</button>
  </Panel>;
}
