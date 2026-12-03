'use client';

import { useState } from 'react';
import { Clock, Utensils, X } from 'lucide-react';
import type { PrototypeMenuItem } from '@koma-b2c/domain';
import { IngredientTag } from './IngredientTag';
import { QuantityStepper } from './QuantityStepper';

interface DishDetailProps {
  item: PrototypeMenuItem;
  restaurantName: string;
  onClose: () => void;
  onAdd: (payload: {
    id: string;
    name: string;
    unitPriceCents: number;
    qty: number;
    summary: string;
  }) => void;
}

export function DishDetail({ item, restaurantName, onClose, onAdd }: DishDetailProps) {
  const [selectedSizeId, setSelectedSizeId] = useState(item.sizes?.[0]?.id ?? '');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  const selectedSize = item.sizes?.find((s) => s.id === selectedSizeId);
  const addonDelta = (item.addons ?? [])
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((acc, a) => acc + a.priceDeltaCents, 0);
  const unitPriceCents = item.priceCents + (selectedSize?.priceDeltaCents ?? 0) + addonDelta;
  const totalCents = unitPriceCents * qty;

  function toggleAddon(id: string) {
    setSelectedAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleAdd() {
    if (submitting) return;
    setSubmitting(true);
    const parts: string[] = [];
    if (selectedSize) parts.push(selectedSize.label);
    const addonLabels = (item.addons ?? []).filter((a) => selectedAddons.includes(a.id)).map((a) => a.label);
    if (addonLabels.length) parts.push(`+ ${addonLabels.join(', ')}`);

    onAdd({
      id: `${item.id}-${selectedSizeId}-${selectedAddons.sort().join(',')}`,
      name: item.name,
      unitPriceCents,
      qty,
      summary: parts.join(' · '),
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
        zIndex: 60,
        background: 'rgba(6, 8, 7, 0.72)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
    >
      <div
        className="koma-sheet-in"
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'var(--koma-surface-panel)',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          border: '1px solid var(--koma-border-default)',
        }}
      >
        {/* Preserved Dish Photo */}
        <div style={{ position: 'relative', height: 185, background: 'var(--koma-surface-raised)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          ) : (
            <Utensils size={36} color="var(--koma-text-muted)" />
          )}
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 14,
              right: 14,
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: '1px solid var(--koma-border-default)',
              background: 'var(--koma-surface-panel)',
              color: 'var(--koma-text-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: 20, display: 'grid', gap: 16 }}>
          <div>
            <span className="koma-badge">{restaurantName}</span>
            <h2 style={{ fontSize: 22, margin: '8px 0 4px' }}>{item.name}</h2>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--koma-text-secondary)', lineHeight: 1.5 }}>{item.description}</p>
            <div className="koma-num" style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, fontSize: 13, color: 'var(--koma-text-muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Clock size={14} /> ~{item.prepMinutes} min
              </span>
              {item.clubPriceCents && (
                <span style={{ color: 'var(--koma-accent-text)', fontWeight: 700 }}>
                  Clube: R$ {(item.clubPriceCents / 100).toFixed(2)}
                </span>
              )}
            </div>
          </div>

          {/* Registered Ingredients Only */}
          {item.ingredients && item.ingredients.length > 0 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: 13 }}>Ingredientes cadastrados</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {item.ingredients.map((ing) => (
                  <IngredientTag key={ing} label={ing} />
                ))}
              </div>
            </div>
          )}

          {item.sizes && item.sizes.length > 0 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>Escolha o tamanho</strong>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 8 }}>
                {item.sizes.map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => setSelectedSizeId(sz.id)}
                    className={selectedSizeId === sz.id ? 'koma-btn' : 'koma-btn-secondary'}
                    style={{ justifyContent: 'space-between', fontSize: 13 }}
                  >
                    <span>{sz.label}</span>
                    {sz.priceDeltaCents > 0 && <span className="koma-num">+R$ {(sz.priceDeltaCents / 100).toFixed(2)}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {item.addons && item.addons.length > 0 && (
            <div style={{ display: 'grid', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>Adicionais</strong>
              {item.addons.map((ad) => {
                const checked = selectedAddons.includes(ad.id);
                return (
                  <label
                    key={ad.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      borderRadius: 12,
                      border: `1px solid ${checked ? 'var(--koma-action-bg)' : 'var(--koma-border-default)'}`,
                      background: 'var(--koma-surface-raised)',
                      cursor: 'pointer',
                      minHeight: 44,
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                      <input type="checkbox" checked={checked} onChange={() => toggleAddon(ad.id)} />
                      {ad.label}
                    </span>
                    <span className="koma-num" style={{ fontSize: 13, fontWeight: 600 }}>
                      +R$ {(ad.priceDeltaCents / 100).toFixed(2)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Sticky Bottom Action */}
          <div
            style={{
              position: 'sticky',
              bottom: 0,
              background: 'var(--koma-surface-panel)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 0 4px',
              borderTop: '1px solid var(--koma-border-subtle)',
            }}
          >
            <QuantityStepper
              qty={qty}
              itemName={item.name}
              onDecrement={() => setQty((q) => Math.max(1, q - 1))}
              onIncrement={() => setQty((q) => q + 1)}
            />
            <button type="button" className="koma-btn" style={{ flex: 1 }} disabled={submitting} onClick={handleAdd}>
              Adicionar · <span className="koma-num">R$ {(totalCents / 100).toFixed(2)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
