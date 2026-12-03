'use client';

import { Plus, Utensils } from 'lucide-react';
import type { PrototypeMenuItem } from '@koma-b2c/domain';
import { QuantityStepper } from './QuantityStepper';

interface EditorialDishCardProps {
  item: PrototypeMenuItem;
  cartQty: number;
  layout?: 'grid' | 'list';
  onOpenDetail: () => void;
  onQuickAdd: () => void;
  onDecrement: () => void;
  onIncrement: () => void;
}

export function EditorialDishCard({
  item,
  cartQty,
  layout = 'grid',
  onOpenDetail,
  onQuickAdd,
  onDecrement,
  onIncrement,
}: EditorialDishCardProps) {
  const unavailable = item.available === false;
  const needsConfig = Boolean(item.requiresConfiguration || (item.addons && item.addons.length > 0));

  function handlePrimaryAction() {
    if (unavailable) return;
    if (needsConfig) {
      onOpenDetail();
    } else {
      onQuickAdd();
    }
  }

  return (
    <article
      style={{
        background: 'var(--koma-surface-card)',
        border: '1px solid var(--koma-border-subtle)',
        borderRadius: 'var(--koma-radius-lg)',
        boxShadow: 'var(--koma-shadow-card)',
        padding: 12,
        display: layout === 'list' ? 'flex' : 'grid',
        alignItems: layout === 'list' ? 'center' : undefined,
        gap: 12,
        opacity: unavailable ? 0.55 : 1,
        minWidth: layout === 'grid' ? 168 : undefined,
      }}
    >
      <button
        type="button"
        onClick={onOpenDetail}
        aria-label={`Ver detalhes de ${item.name}`}
        style={{
          padding: 0,
          border: 'none',
          background: 'var(--koma-surface-raised)',
          borderRadius: 12,
          overflow: 'hidden',
          width: layout === 'list' ? 84 : '100%',
          height: layout === 'list' ? 84 : 124,
          flexShrink: 0,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <Utensils size={24} color="var(--koma-text-muted)" />
        )}
      </button>

      <div style={{ display: 'grid', gap: 6, flex: 1, minWidth: 0 }}>
        <button
          type="button"
          onClick={onOpenDetail}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            textAlign: 'left',
            cursor: 'pointer',
            color: 'var(--koma-text-primary)',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.25 }}>{item.name}</div>
          {layout === 'list' && (
            <div style={{ fontSize: 12, color: 'var(--koma-text-muted)', marginTop: 2 }}>{item.description}</div>
          )}
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
          <div>
            <strong className="koma-num" style={{ fontSize: 15, color: 'var(--koma-text-primary)' }}>
              R$ {(item.priceCents / 100).toFixed(2)}
            </strong>
            {item.clubPriceCents && (
              <div className="koma-num" style={{ fontSize: 11, fontWeight: 600, color: 'var(--koma-accent-text)' }}>
                Clube R$ {(item.clubPriceCents / 100).toFixed(2)}
              </div>
            )}
          </div>

          {unavailable ? (
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--koma-text-muted)' }}>Indisponível</span>
          ) : cartQty > 0 && !needsConfig ? (
            <QuantityStepper
              compact
              qty={cartQty}
              itemName={item.name}
              onDecrement={onDecrement}
              onIncrement={onIncrement}
            />
          ) : (
            <button
              type="button"
              aria-label={`Adicionar ${item.name}`}
              onClick={handlePrimaryAction}
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: 'none',
                background: 'var(--koma-action-bg)',
                color: 'var(--koma-action-text)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              <Plus size={17} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
