'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KOMI_SYMBOLS, type KomiSymbol } from '@koma-b2c/design-tokens/komi-symbols';
import { KomiSymbolMark, useKomiSymbolMotion } from '@/components/ds/KomiSymbol';
import './symbols.css';

function Study({ name, px, speed, reduced }: { name: KomiSymbol; px: number; speed: number; reduced: boolean }) {
  const icon = useRef<SVGSVGElement>(null);
  const { play, stop } = useKomiSymbolMotion(icon);
  const { title, detail, duration } = KOMI_SYMBOLS[name];
  useEffect(stop, [stop, name, px, speed, reduced]);
  return <article data-study={name} className="komi-symbol-study">
    <div className="komi-symbol-specimen"><KomiSymbolMark target={icon} name={name} size={px} detail="var(--koma-symbol-detail)" /></div>
    <div className="komi-symbol-study-copy">
      <h2>{title}</h2>
      <p>{detail}</p>
      <span>{duration} ms · {KOMI_SYMBOLS[name].layers.length} camadas</span>
      <div className="komi-symbol-actions">
        <button type="button" aria-label={`Reproduzir ${title}`} disabled={reduced} onClick={() => play(name, { speed, reduced })}>Reproduzir</button>
        <button type="button" aria-label={`Interromper ${title}`} onClick={stop}>Interromper</button>
      </div>
    </div>
  </article>;
}

export function SymbolStudies() {
  const [dark, setDark] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [systemReduced, setSystemReduced] = useState(false);
  const [size, setSize] = useState(28);
  const [speed, setSpeed] = useState(1);
  const p = KOMI_TOKENS[dark ? 'dark' : 'light'];
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setSystemReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return <main className="komi-symbol-lab" data-theme={dark ? 'dark' : 'light'} style={{
    '--koma-symbol-page': p.page, '--koma-symbol-panel': p.panel, '--koma-symbol-border': p.border,
    '--koma-symbol-copy': p.textPrimary, '--koma-symbol-muted': p.textSecondary, '--koma-symbol-ink': p.accentText,
    '--koma-symbol-spot': p.accentSoft, '--koma-symbol-detail': dark ? p.warmAccent : p.accentText,
    '--koma-symbol-action': p.actionBg, '--koma-symbol-action-copy': p.actionText,
  } as CSSProperties}>
    <header className="komi-symbol-header">
      <Link href="/dev/motion">Motion Lab</Link>
      <h1>Símbolos do KÔMI</h1>
      <p>Estudos isolados da Etapa 07. Nenhum estudo representa desconto, aviso ou benefício real.</p>
    </header>
    <div className="komi-symbol-controls">
      <label>Tema <select value={dark ? 'dark' : 'light'} onChange={e => setDark(e.target.value === 'dark')}><option value="light">Claro</option><option value="dark">Escuro</option></select></label>
      <label>Escala <select value={size} onChange={e => setSize(Number(e.target.value))}><option value={28}>28 px (uso)</option><option value={80}>80 px (estudo)</option></select></label>
      <label>Velocidade <select value={speed} onChange={e => setSpeed(Number(e.target.value))}><option value={1}>Normal</option><option value={.5}>Metade</option></select></label>
      <label><input type="checkbox" checked={reduced} onChange={e => setReduced(e.target.checked)} /> Reduzir movimento</label>
    </div>
    <section aria-label="Camadas e movimentos" className="komi-symbol-studies">
      {(Object.keys(KOMI_SYMBOLS) as KomiSymbol[]).map(name => <Study key={name} name={name} px={size} speed={speed} reduced={reduced || systemReduced} />)}
    </section>
  </main>;
}
