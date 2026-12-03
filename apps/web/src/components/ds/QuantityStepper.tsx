'use client';

import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  qty: number;
  itemName: string;
  onDecrement: () => void;
  onIncrement: () => void;
  compact?: boolean;
}

export function QuantityStepper({ qty, itemName, onDecrement, onIncrement, compact = false }: QuantityStepperProps) {
  const btnSize = compact ? 36 : 44;
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: compact ? 6 : 10,
        border: '1px solid var(--koma-border-default)',
        background: 'var(--koma-surface-panel)',
        borderRadius: 999,
        padding: compact ? '2px 4px' : '2px 6px',
      }}
    >
      <button
        type="button"
        aria-label={`Diminuir ${itemName}`}
        onClick={onDecrement}
        style={{
          width: btnSize,
          height: btnSize,
          borderRadius: '50%',
          border: 'none',
          background: 'transparent',
          color: 'var(--koma-text-primary)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        <Minus size={14} />
      </button>
      <strong className="koma-num" style={{ minWidth: 18, textAlign: 'center', fontSize: 13 }}>
        {qty}
      </strong>
      <button
        type="button"
        aria-label={`Aumentar ${itemName}`}
        onClick={onIncrement}
        style={{
          width: btnSize,
          height: btnSize,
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
        <Plus size={14} />
      </button>
    </div>
  );
}
