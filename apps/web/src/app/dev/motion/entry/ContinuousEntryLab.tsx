'use client';

import { useCallback, useState, type CSSProperties } from 'react';
import { EntryOpeningV2 } from '@/components/ds/EntryOpeningV2';
import { ENTRY_V2_DURATION_MS } from '@koma-b2c/domain/entry-v2';

export function ContinuousEntryLab({ integratedEnabled }: { integratedEnabled: boolean }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [width, setWidth] = useState(390);
  const [reduced, setReduced] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState<number | null>(null);
  const [cycles, setCycles] = useState(0);
  const [seek, setSeek] = useState<number | undefined>();
  const [status, setStatus] = useState('Pronto para reproduzir.');
  const finish = useCallback(() => { setRun(null); setStatus('Reprodução concluída.'); }, []);
  const stop = () => { setRun(null); setSeek(undefined); setStatus('Pronto para reproduzir.'); };

  return <section id="entry-continuous" className="entry-lab__continuous" aria-labelledby="entry-continuous-title">
    <h2 id="entry-continuous-title">V2 em camadas</h2>
    <p>O lettering original em camadas animadas. A viagem até o cabeçalho real pode ser testada na entrada QA.</p>
    <div className="entry-lab__grid">
      <div className="entry-lab__controls">
        <label>Tema da chegada V2
          <select value={theme} onChange={event => { stop(); setTheme(event.target.value === 'dark' ? 'dark' : 'light'); }}>
            <option value="light">Claro</option><option value="dark">Escuro</option>
          </select>
        </label>
        <label>Largura da prévia V2
          <select value={width} onChange={event => { stop(); setWidth(Number(event.target.value)); }}>
            {[320, 360, 390, 430].map(value => <option key={value} value={value}>{value} px</option>)}
          </select>
        </label>
        <label>Velocidade V2
          <select value={speed} onChange={event => { stop(); setSpeed(Number(event.target.value)); }}>
            <option value={1}>Normal</option><option value={.5}>Metade</option>
          </select>
        </label>
        <label>Movimento reduzido V2
          <input type="checkbox" checked={reduced} onChange={event => { stop(); setReduced(event.target.checked); }} />
        </label>
        <label>Posição na animação V2 <span aria-hidden="true">{seek ?? 0} ms</span>
          <input type="range" min={0} max={ENTRY_V2_DURATION_MS} step={10} value={seek ?? 0}
            aria-label="Posição na animação V2" onChange={event => {
              setRun(null); setSeek(Number(event.target.value)); setStatus('Prévia pausada no quadro escolhido.');
            }} />
        </label>
        <div className="entry-lab__actions">
          <button type="button" onClick={() => { setCycles(cycles + 1); setRun(cycles + 1); setSeek(undefined); setStatus('Reproduzindo uma vez.'); }}>
            Reproduzir V2
          </button>
          <button type="button" disabled={run === null && seek === undefined} onClick={stop}>Interromper V2</button>
        </div>
        <p role="status" aria-label="Estado da reprodução V2">{status}</p>
        <p>{ENTRY_V2_DURATION_MS / 1000} s a velocidade normal, sem repetição automática.</p>
        {integratedEnabled && <a href="/app?abertura=v2">Testar V2 no aplicativo</a>}
      </div>
      <section className="entry-lab__stage komi-consumer" data-koma-theme={theme}
        style={{ '--koma-entry-lab-width': `${width}px` } as CSSProperties} aria-label="Ensaio isolado V2">
        <span>Ensaio isolado</span>
        {(run !== null || seek !== undefined) && <EntryOpeningV2 key={run ?? 'scrub'} fullScreen={false} seekMs={seek} labTheme={theme} reduceMotion={reduced} speed={speed} onDone={finish} />}
      </section>
    </div>
  </section>;
}
