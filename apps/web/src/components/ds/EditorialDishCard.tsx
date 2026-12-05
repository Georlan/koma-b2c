'use client';

import { KomaIcon } from './KomaIcon';
import { DishArt } from './DishCard';
import { formatMoney } from './formatMoney';
import { getPrototypeQuantityLimit, type PrototypeMenuItem } from '@koma-b2c/domain';
import { QuantityStepper } from './QuantityStepper';

interface EditorialDishCardProps {
  item: PrototypeMenuItem;
  cartQty: number;
  orderingAvailable: boolean;
  layout?: 'grid' | 'list';
  onOpenDetail: () => void;
  onQuickAdd: () => void;
  onDecrement: () => void;
  onIncrement: () => void;
}

export function EditorialDishCard({
  item,
  cartQty,
  orderingAvailable,
  layout = 'grid',
  onOpenDetail,
  onQuickAdd,
  onDecrement,
  onIncrement,
}: EditorialDishCardProps) {
  const unavailable = getPrototypeQuantityLimit(item) <= 0 || !orderingAvailable;
  const needsConfig = Boolean(item.requiresConfiguration || item.sizes?.length || item.addons?.length);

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
        background: layout === 'list' ? 'transparent' : 'var(--koma-surface-card)',
        border: layout === 'list' ? '0' : '1px solid var(--koma-border-subtle)',
        borderBottom: layout === 'list' ? '1px solid var(--koma-border-default)' : undefined,
        borderRadius: layout === 'list' ? 0 : 'var(--koma-radius-lg)',
        boxShadow: layout === 'list' ? 'none' : 'var(--koma-shadow-card)',
        padding: layout === 'list' ? '5px 0' : 12,
        display: layout === 'list' ? 'flex' : 'grid',
        alignItems: layout === 'list' ? 'center' : undefined,
        gap: 12,
        minWidth: layout === 'grid' ? 180 : undefined,
        width: layout === 'grid' ? 210 : undefined,
      }}
    >
      <button
        type="button"
        onClick={onOpenDetail}
        className="local-dish-art"
        aria-label={`Ver detalhes de ${item.name}`}
        style={{
          padding: 0,
          border: 'none',
          background: 'var(--koma-surface-raised)',
          borderRadius: 12,
          overflow: 'hidden',
          width: layout === 'list' ? 66 : '100%',
          height: layout === 'list' ? 66 : 124,
          flexShrink: 0,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <DishArt item={item} />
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
            minHeight: 44,
            cursor: 'pointer',
            color: 'var(--koma-text-primary)',
          }}
        >
          <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.25 }}>{item.name}</div>
          {layout === 'list' && (
            <div style={{ fontSize: 12, color: 'var(--koma-text-muted)', marginTop: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.description}</div>
          )}
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
          <div>
            <strong className="koma-num" style={{ fontSize: 15, color: 'var(--koma-text-primary)' }}>
              {formatMoney(item.priceCents)}
            </strong>

          </div>

          {unavailable ? (
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--koma-text-muted)' }}>{orderingAvailable ? 'Indisponível' : 'Sem pedidos agora'}</span>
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
                flexShrink: 0,
              }}
            >
              <KomaIcon name="plus" size={21} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
