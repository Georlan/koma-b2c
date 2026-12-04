'use client';

import { useState } from 'react';
import { Clock, Minus, Plus, X } from 'lucide-react';
import type { PrototypeMenuItem } from '@koma-b2c/domain';

interface DishDetailSheetProps {
  item: PrototypeMenuItem;
  restaurantName: string;
  onClose: () => void;
  onAdd: (payload: { id: string; name: string; unitPriceCents: number; qty: number; summary: string }) => void;
}

export function DishDetailSheet({ item, restaurantName, onClose, onAdd }: DishDetailSheetProps) {
  const [selectedSizeId, setSelectedSizeId] = useState<string>(item.sizes?.[0]?.id ?? '');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [qty, setQty] = useState(1);

  const sizeDelta = item.sizes?.find((s) => s.id === selectedSizeId)?.priceDeltaCents ?? 0;
  const addonsDelta = (item.addons ?? [])
    .filter((a) => selectedAddonIds.includes(a.id))
    .reduce((acc, a) => acc + a.priceDeltaCents, 0);

  const unitPriceCents = item.priceCents + sizeDelta + addonsDelta;
  const totalCents = unitPriceCents * qty;

  function toggleAddon(id: string) {
    setSelectedAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleConfirm() {
    const sizeLabel = item.sizes?.find((s) => s.id === selectedSizeId)?.label;
    const addonLabels = (item.addons ?? []).filter((a) => selectedAddonIds.includes(a.id)).map((a) => a.label);
    const summary = [sizeLabel, ...addonLabels].filter(Boolean).join(' + ');
    onAdd({
      id: `${item.id}-${selectedSizeId}-${selectedAddonIds.join(',')}`,
      name: item.name,
      unitPriceCents,
      qty,
      summary,
    });
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: 'rgba(0, 0, 0, 0.68)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '90dvh',
          overflowY: 'auto',
          background: 'var(--koma-surface-card)',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          border: '1px solid var(--koma-border-default)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div style={{ position: 'relative', height: 220, flexShrink: 0, background: 'var(--koma-surface-raised)' }}>
          {item.imageUrl && (
            <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          )}
          <button
            type="button"
            aria-label="Fechar detalhes do prato"
            onClick={onClose}
            className="koma-btn-secondary"
            style={{ position: 'absolute', top: 12, right: 12, width: 44, padding: 0, borderRadius: '50%' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 20, display: 'grid', gap: 16 }}>
          <div>
            <span className="koma-badge">{restaurantName}</span>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, marginTop: 8 }}>
              <h2 style={{ margin: 0, fontSize: 22 }}>{item.name}</h2>
              <strong className="koma-num" style={{ fontSize: 20, color: 'var(--koma-accent-text)' }}>
                R$ {(item.priceCents / 100).toFixed(2)}
              </strong>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--koma-text-secondary)', lineHeight: 1.5 }}>{item.description}</p>
            <div className="koma-num" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 12, color: 'var(--koma-text-muted)' }}>
              <Clock size={13} /> Preparo médio {item.prepMinutes} min
              {item.clubPriceCents ? ` · Clube KÔMI: R$ ${(item.clubPriceCents / 100).toFixed(2)}` : ''}
            </div>
          </div>

          {item.sizes && item.sizes.length > 0 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>Escolha o tamanho</strong>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                {item.sizes.map((s) => {
                  const active = s.id === selectedSizeId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSizeId(s.id)}
                      className={active ? 'koma-btn' : 'koma-btn-secondary'}
                      style={{ justifyContent: 'space-between' }}
                    >
                      <span>{s.label}</span>
                      {s.priceDeltaCents > 0 && <span className="koma-num">+R$ {(s.priceDeltaCents / 100).toFixed(2)}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {item.addons && item.addons.length > 0 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>Adicionais opcionais</strong>
              {item.addons.map((a) => {
                const checked = selectedAddonIds.includes(a.id);
                return (
                  <label
                    key={a.id}
                    style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      minHeight: 44, padding: '8px 12px', borderRadius: 12,
                      background: 'var(--koma-surface-raised)', cursor: 'pointer', fontSize: 14,
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <input type="checkbox" checked={checked} onChange={() => toggleAddon(a.id)} />
                      {a.label}
                    </span>
                    <span className="koma-num" style={{ color: 'var(--koma-accent-text)', fontWeight: 600 }}>
                      +R$ {(a.priceDeltaCents / 100).toFixed(2)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Sticky footer action bar */}
        <div
          style={{
            position: 'sticky',
            bottom: 0,
            background: 'var(--koma-surface-panel)',
            borderTop: '1px solid var(--koma-border-default)',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button type="button" className="koma-btn-secondary" style={{ width: 44, padding: 0 }} aria-label="Diminuir quantidade" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              <Minus size={16} />
            </button>
            <strong className="koma-num" style={{ minWidth: 24, textAlign: 'center' }}>{qty}</strong>
            <button type="button" className="koma-btn-secondary" style={{ width: 44, padding: 0 }} aria-label="Aumentar quantidade" onClick={() => setQty((q) => q + 1)}>
              <Plus size={16} />
            </button>
          </div>
          <button type="button" className="koma-btn" style={{ flex: 1 }} onClick={handleConfirm}>
            <span className="koma-num">Adicionar · R$ {(totalCents / 100).toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
