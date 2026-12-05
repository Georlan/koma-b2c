'use client';

import { useState, type CSSProperties } from 'react';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { HomeEditorialBanner } from '@/components/ds/HomeEditorialBanner';
import '../../app/consumer.css';
import '../../app/komi-brand.css';
import '../../app/komi-home-feed.css';
import './campaign-study.css';

export function CampaignStudies({ theme, reduced, width }: { theme: 'light' | 'dark'; reduced: boolean; width: number }) {
  const [autoplay, setAutoplay] = useState(false);
  const [target, setTarget] = useState('');
  const [cycles, setCycles] = useState(0);
  const palette = KOMI_TOKENS[theme];
  return <section aria-labelledby="komi-campaign-study-title" className="komi-campaign-study" style={{
    color: palette.textPrimary, background: palette.page,
    '--koma-text-muted': palette.textMuted, '--koma-text-primary': palette.textPrimary,
    '--koma-border-default': palette.border, '--koma-focus-ring': palette.accentText,
    '--koma-accent-text': palette.accentText, '--koma-surface-raised': palette.raised,
  } as CSSProperties}>
    <h2 id="komi-campaign-study-title">Campanhas: composição comparada</h2>
    <p>Prévia interna, sem oferta. Escolha a mesma campanha nos dois trilhos.</p>
    <div className="komi-campaign-study-controls">
      <label><input type="checkbox" checked={autoplay} onChange={event => setAutoplay(event.target.checked)} /> Rodar automaticamente</label>
      <button type="button" onClick={() => { setCycles(turn => turn + 1); setTarget(''); }}>Reiniciar estudo</button>
    </div>
    <div className="komi-campaign-study-grid">
      {(['full', 'peek'] as const).map(layout => <section key={layout} style={{ width: Math.round(width * .912), maxWidth: '100%' }} aria-label={layout === 'full' ? 'A: largura integral' : 'B: prévia lateral'}>
        <h3>{layout === 'full' ? 'A · Largura integral' : 'B · Próxima peça, 20 px'}</h3>
        <div className="komi-consumer komi-market-home">
          <HomeEditorialBanner key={cycles} city="Limoeiro do Norte" categories={['Hamburgueria']} study={{ layout, reduced, autoplay }}
            onExplore={intent => setTarget(intent.occasion === 'lanche' ? 'Guia · Hora do lanche' : 'Guia · Restaurantes')}
            onClub={() => setTarget('Clube · Prévia')} />
        </div>
      </section>)}
    </div>
    <output aria-live="polite">{target && `Destino da ação: ${target}`}</output>
  </section>;
}
