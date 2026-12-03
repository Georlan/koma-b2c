'use client';

import { KomaIcon } from './KomaIcon';

interface QuantityStepperProps {
  qty: number;
  itemName: string;
  onDecrement: () => void;
  onIncrement: () => void;
  compact?: boolean;
  decrementDisabled?: boolean;
  incrementDisabled?: boolean;
}

export function QuantityStepper({ qty, itemName, onDecrement, onIncrement, compact = false, decrementDisabled, incrementDisabled }: QuantityStepperProps) {
  const btnSize = 44;
  return (
    <div
      className="local-stepper"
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
        disabled={decrementDisabled}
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
        <KomaIcon name="minus" size={17} />
      </button>
      <strong className="koma-num" style={{ minWidth: 18, textAlign: 'center', fontSize: 13 }}>
        {qty}
      </strong>
      <button
        type="button"
        aria-label={`Aumentar ${itemName}`}
        onClick={onIncrement}
        disabled={incrementDisabled}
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
        <KomaIcon name="plus" size={17} />
      </button>
    </div>
  );
}
