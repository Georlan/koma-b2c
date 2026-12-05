'use client';

import { KomaIcon } from './KomaIcon';
import { formatMoney } from './formatMoney';

interface FloatingCartProps {
  totalCount: number;
  totalCents: number;
  pulseKey: number;
  restaurantName: string;
  onOpenCart: () => void;
}

export function FloatingCart({ totalCount, totalCents, pulseKey, restaurantName, onOpenCart }: FloatingCartProps) {
  if (totalCount <= 0) return null;

  return (
    <div
      className="local-cart-shortcut"
      style={{
        position: 'fixed',
        bottom: 'calc(94px + env(safe-area-inset-bottom))',
        left: 16,
        right: 16,
        zIndex: 25,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <button
        type="button"
        onClick={onOpenCart}
        className="koma-btn"
        style={{
          pointerEvents: 'auto',
          width: '100%',
          maxWidth: 420,
          justifyContent: 'space-between',
          borderRadius: 999,
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.24)',
          padding: '10px 18px',
        }}
      >
        <span key={pulseKey} className="koma-cart-pulse" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <KomaIcon name="bag" size={21} />
          <span style={{ minWidth: 0, textAlign: 'left' }}>
            <strong style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{restaurantName}</strong>
            <span className="koma-num" style={{ fontSize: 11 }}>{totalCount} {totalCount === 1 ? 'item' : 'itens'} na sacola</span>
          </span>
        </span>
        <strong className="koma-num" style={{ flexShrink: 0 }}>{formatMoney(totalCents)}</strong>
      </button>
    </div>
  );
}
