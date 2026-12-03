'use client';

import { KomaIcon } from './KomaIcon';

export function ClubStrip({ monthlyPriceLabel, onLearnMore }: { monthlyPriceLabel: string; onLearnMore: () => void }) {
  return (
    <aside className="local-club" aria-label="Benefícios do KÔMA Clube">
      <KomaIcon name="club" size={43} />
      <div>
        <strong>KÔMA Clube</strong>
        <span className="koma-num">{monthlyPriceLabel}/mês · Em demonstração</span>
      </div>
      <button type="button" className="local-text-button" onClick={onLearnMore}>
        Conhecer <KomaIcon name="arrow" size={17} />
      </button>
    </aside>
  );
}
