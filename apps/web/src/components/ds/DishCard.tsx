'use client';

import { Plus } from 'lucide-react';
import type { PrototypeMenuItem } from '@koma-b2c/domain';

interface DishCardProps {
  item: PrototypeMenuItem;
  restaurantName: string;
  onOrder: () => void;
}

export function DishCard({ item, restaurantName, onOrder }: DishCardProps) {
  return (
    <div
      style={{
        background: 'var(--koma-surface-card)',
        border: '1px solid var(--koma-border-subtle)',
        borderRadius: 'var(--koma-radius-lg)',
        boxShadow: 'var(--koma-shadow-card)',
        padding: 12,
        display: 'grid',
        gap: 8,
      }}
    >
      {item.imageUrl && (
        <div style={{ height: 112, borderRadius: 12, overflow: 'hidden', background: 'var(--koma-surface-raised)' }}>
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      )}

      <div>
        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--koma-text-primary)', lineHeight: 1.25 }}>
          {item.name}
        </div>
        <div style={{ fontSize: 12, color: 'var(--koma-text-muted)', marginTop: 2 }}>{restaurantName}</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
        <strong className="koma-num" style={{ fontSize: 15, color: 'var(--koma-text-primary)' }}>
          R$ {(item.priceCents / 100).toFixed(2)}
        </strong>
        <button
          type="button"
          aria-label={`Pedir ${item.name}`}
          onClick={onOrder}
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: 'none',
            background: 'var(--koma-action-bg)',
            color: 'var(--koma-action-text)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  );
}
