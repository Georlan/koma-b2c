'use client';

import { Sparkles } from 'lucide-react';

interface ClubStripProps {
  monthlyPriceLabel: string;
  onLearnMore: () => void;
}

export function ClubStrip({ monthlyPriceLabel, onLearnMore }: ClubStripProps) {
  return (
    <aside
      aria-label="Benefícios do KÔMA Clube"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        padding: '12px 14px',
        borderRadius: 'var(--koma-radius-lg)',
        background: 'var(--koma-surface-card)',
        border: '1px solid var(--koma-border-subtle)',
        boxShadow: 'var(--koma-shadow-card)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <span
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'var(--koma-accent-soft)',
            color: 'var(--koma-action-bg)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Sparkles size={18} />
        </span>
        <div style={{ minWidth: 0 }}>
          <strong style={{ fontSize: 13, display: 'block', color: 'var(--koma-text-primary)' }}>
            KÔMA Clube
          </strong>
          <span className="koma-num" style={{ fontSize: 12, color: 'var(--koma-text-muted)', display: 'block' }}>
            Vantagens em parceiros por {monthlyPriceLabel}/mês
          </span>
        </div>
      </div>

      <button
        type="button"
        className="koma-btn"
        style={{ minHeight: 38, padding: '6px 14px', fontSize: 12, borderRadius: 999, flexShrink: 0 }}
        onClick={onLearnMore}
      >
        Conhecer
      </button>
    </aside>
  );
}
