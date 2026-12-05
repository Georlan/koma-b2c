'use client';

import { useEffect, useRef } from 'react';
import { KomaIcon } from './KomaIcon';
import { formatMoney } from './formatMoney';

interface PaymentConfirmationProps {
  orderCode: string;
  totalCents: number;
  modality: 'delivery' | 'retirada' | 'presencial';
  operationalStatus: string;
  restaurantName?: string;
  onOpenMenu?: () => void;
  onBackToHome: () => void;
}

export function PaymentConfirmation({
  orderCode,
  totalCents,
  modality,
  operationalStatus,
  restaurantName,
  onOpenMenu,
  onBackToHome,
}: PaymentConfirmationProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <section
      aria-label="Confirmação simulada do pedido"
      className="koma-card koma-confirm-pop"
      style={{
        display: 'grid',
        gap: 14,
        textAlign: 'center',
        padding: '28px 20px',
        borderColor: 'var(--koma-action-bg)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <span
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'var(--koma-accent-soft)',
            color: 'var(--koma-action-bg)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <KomaIcon name="checked" size={34} />
        </span>
      </div>

      <span className="koma-badge" style={{ margin: '0 auto' }}>
        Simulação demonstrativa · sem cobrança real
      </span>

      <div>
        {restaurantName && <p className="komi-journey-muted">{restaurantName}</p>}
        <div className="koma-num" style={{ fontSize: 30, fontWeight: 800, color: 'var(--koma-text-primary)' }}>
          {formatMoney(totalCents)}
        </div>
        <h2 ref={heading} tabIndex={-1} style={{ margin: '6px 0 4px', fontSize: 18 }}>Pedido #{orderCode} registrado</h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--koma-text-muted)' }}>
          Modalidade: <strong>{modality.toUpperCase()}</strong> · Pagamento: <strong>simulado (não liquidado)</strong>
        </p>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--koma-accent-text)', fontWeight: 600 }}>
          Status operacional: {operationalStatus}
        </p>
      </div>

      <div className="komi-confirm-actions">
        <button type="button" className="koma-btn-secondary" onClick={onBackToHome}>
          <KomaIcon name="back" size={18} /> Voltar ao início
        </button>
        {onOpenMenu && <button type="button" className="local-text-button" onClick={onOpenMenu}>Ver cardápio</button>}
      </div>
    </section>
  );
}
