'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KOMI_MOTIONS, type KomiCue } from '@koma-b2c/design-tokens/komi-motion';
import { FoldMark, useKomiMotion } from '@/components/ds/KomiMotion';
import { ClubStudies } from './ClubStudies';
import { RestaurantStudies } from './RestaurantStudies';
import { CampaignStudies } from './CampaignStudies';
import { GuideCampaignStudies } from './GuideCampaignStudies';
import { CampaignManifestStudy } from './CampaignManifestStudy';
import { KomaIcon } from '@/components/ds/KomaIcon';

export default function MotionLab() {
  const [cue, setCue] = useState<KomiCue>('fold');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [width, setWidth] = useState(390);
  const [speed, setSpeed] = useState(1);
  const [reduced, setReduced] = useState(false);
  const [state, setState] = useState('ativo');
  const [loop, setLoop] = useState(false);
  const specimen = useRef<HTMLSpanElement>(null);
  const { play, stop } = useKomiMotion();
  const club = cue === 'fold' || cue === 'stamp';
  const palette = KOMI_TOKENS[theme];
  const ready = state === 'ativo' || state === 'sucesso';
  useEffect(() => {
    stop();
    if (!loop || !ready) return;
    const run = () => play(specimen.current, cue, { speed, reduced });
    run();
    const id = window.setInterval(run, Math.max(1300, 2 * KOMI_MOTIONS[cue].duration / speed));
    return () => { clearInterval(id); stop(); };
  }, [cue, loop, play, ready, reduced, speed, stop, theme, width]);
  return <main className="koma-container" style={{ maxWidth: 900, padding: 16 }}>
    <h1>KÔMI Motion Lab</h1>
    <p>Somente desenvolvimento. Os estados são exemplos, não ofertas ou avisos reais.</p>
    <p><Link href="/dev/motion/entry">Abrir KÔMI Entry Lab</Link></p>
    <p><Link href="/dev/motion/symbols">Comparar símbolos e microanimações</Link></p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'end' }}>
      <label>Movimento <select value={cue} onChange={e => setCue(e.target.value as KomiCue)}>{Object.entries(KOMI_MOTIONS).map(([id, v]) => <option key={id} value={id}>{v.label}</option>)}</select></label>
      <label>Tema <select aria-label="Tema" value={theme} onChange={e => setTheme(e.target.value === 'dark' ? 'dark' : 'light')}><option value="light">Claro</option><option value="dark">Escuro</option></select></label>
      <label>Largura <select value={width} onChange={e => setWidth(Number(e.target.value))}>{[320,360,390,430].map(v => <option key={v}>{v}</option>)}</select></label>
      <label>Velocidade <select value={speed} onChange={e => setSpeed(Number(e.target.value))}><option value={1}>Normal</option><option value={.5}>Metade</option></select></label>
      <label>Estado <select value={state} onChange={e => setState(e.target.value)}>{['ativo','inativo','sucesso','erro'].map(v => <option key={v}>{v}</option>)}</select></label>
      <label><input type="checkbox" checked={reduced} onChange={e => setReduced(e.target.checked)} /> Reduzir movimento</label>
      <label><input type="checkbox" checked={loop} onChange={e => setLoop(e.target.checked)} /> Repetir</label>
      <button type="button" disabled={!ready} onClick={() => play(specimen.current, cue, { speed, reduced })}>Reproduzir</button>
      <button type="button" onClick={() => { setLoop(false); stop(); }}>Interromper</button>
    </div>
    <section className="komi-consumer" data-koma-theme={theme} aria-label="Prévia isolada" style={{ maxWidth: '100%', width, borderRadius: 12, minHeight: 200, marginTop: 20, padding: 20, display: 'grid', placeItems: 'center', background: palette.page, color: palette.textPrimary, border: `1px solid ${palette.border}` }}>
      <span ref={specimen} data-specimen={cue} style={{ transformOrigin: '50% 65%', display: 'inline-flex', color: palette.accentText }}>
        {club ? <FoldMark size={88} /> : <KomaIcon name={cue === 'notice' ? 'notifications' : cue === 'menu' ? 'restaurant' : cue === 'tap' ? 'arrow' : 'bookmark'} size={66} />}
      </span>
      <strong aria-live="polite">{KOMI_MOTIONS[cue].label} · {state}</strong>
    </section>
    <ClubStudies theme={theme} reduced={reduced} />
    <RestaurantStudies theme={theme} reduced={reduced} width={width} />
    <CampaignStudies theme={theme} reduced={reduced} width={width} />
    <GuideCampaignStudies theme={theme} reduced={reduced} width={width} speed={speed} />
    <CampaignManifestStudy theme={theme} reduced={reduced} width={width} />
  </main>;
}
