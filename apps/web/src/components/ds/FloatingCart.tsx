'use client';

import { ShoppingBag } from 'lucide-react';

interface FloatingCartProps {
  totalCount: number;
  totalCents: number;
  pulseKey: number;
  onOpenCart: () => void;
}

export function FloatingCart({ totalCount, totalCents, pulseKey, onOpenCart }: FloatingCartProps) {
  if (totalCount <= 0) return null;

  return (
    <div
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
        key={pulseKey}
        type="button"
        onClick={onOpenCart}
        className="koma-btn koma-cart-pulse"
        aria-label={`Abrir sacola com ${totalCount} ${totalCount === 1 ? 'item' : 'itens'}`}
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
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <ShoppingBag size={17} />
          <span className="koma-num">
            {totalCount} {totalCount === 1 ? 'item' : 'itens'} na sacola
          </span>
        </span>
        <strong className="koma-num">Ver · R$ {(totalCents / 100).toFixed(2)}</strong>
      </button>
    </div>
  );
}
