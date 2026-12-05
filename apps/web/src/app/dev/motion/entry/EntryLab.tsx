'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import { ENTRY_V1_DEFAULTS, entryV1Timeline, type EntryV1Settings } from '@koma-b2c/domain/entry-v1';
import { ENTRY_V1_WEB_SOURCE, EntryV1Player } from '@/components/ds/EntryOpeningV1';
import { decodeLocalEntry, releaseLocalSource } from './decode-local';
import { ContinuousEntryLab } from './ContinuousEntryLab';
import { HandoffEntryLab } from './HandoffEntryLab';
import './entry-lab.css';

type LocalSource = Awaited<ReturnType<typeof decodeLocalEntry>>;
type Run = { tick: number; settings: EntryV1Settings; source: typeof ENTRY_V1_WEB_SOURCE };

export function EntryLab({ integratedEnabled, continuousEnabled }: { integratedEnabled: boolean; continuousEnabled: boolean }) {
  const [settings, setSettings] = useState<EntryV1Settings>(ENTRY_V1_DEFAULTS);
  const [width, setWidth] = useState(390);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [source, setSource] = useState<LocalSource | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [status, setStatus] = useState('Pronto para reproduzir.');
  const counter = useRef(0);
  const selection = useRef(0);
  const finish = useCallback(() => { setRun(null); setStatus('Reprodução concluída.'); }, []);
  useEffect(() => () => releaseLocalSource(source), [source]);
  useEffect(() => () => { selection.current += 1; }, []);
  const set = <K extends keyof EntryV1Settings>(key: K, value: EntryV1Settings[K]) => {
    setRun(null);
    setSettings(previous => ({ ...previous, [key]: value }));
    setStatus('Pronto para reproduzir.');
  };
  async function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const request = ++selection.current;
    setRun(null);
    setStatus('Lendo os quadros somente neste navegador.');
    try {
      const replacement = await decodeLocalEntry(file);
      if (selection.current !== request) { releaseLocalSource(replacement); return; }
      setSource(replacement);
      setStatus(file.name + ' pronto para reproduzir.');
    } catch (error) {
      if (selection.current === request) setStatus(error instanceof Error ? error.message : 'Não foi possível ler o arquivo.');
    }
  }
  const range = (label: string, key: 'durationMs' | 'speed' | 'scale' | 'offsetX' | 'offsetY' | 'holdMs' | 'exitMs', min: number, max: number, step: number, unit = '') => (
    <label>{label} <output>{settings[key]}{unit}</output>
      <input type="range" name={key} aria-label={label} value={settings[key]} min={min} max={max} step={step}
        onChange={event => set(key, Number(event.target.value))} />
    </label>
  );
  const composition = entryV1Timeline(settings);
  return (
    <main className="koma-container entry-lab">
      <header><Link href="/dev/motion">Voltar ao Motion Lab</Link><h1>KÔMI Entry Lab</h1>
        <p>Estudo da abertura V1. Tudo fica neste navegador; nenhum arquivo é enviado.</p>
        <p><a href="#entry-continuous">V2</a> · <a href="#entry-handoff">V2.1 e comparativos</a></p>
      </header>
      <div className="entry-lab__grid">
        <div className="entry-lab__controls">
          <label>Arquivo da animação
            <input type="file" accept="image/gif,image/webp,image/png,image/jpeg" onChange={chooseFile} />
          </label>
          <button type="button" onClick={() => {
            selection.current += 1;
            setRun(null);
            setSource(null);
            setStatus('V1 aprovada selecionada.');
          }}>Restaurar V1 aprovada</button>
          <a href="/brand/entry-v1/KOMI-abertura-v1.gif" download>Baixar GIF original para comparação</a>
          {range('Duração base', 'durationMs', 1500, 2500, 10, ' ms')}
          {range('Velocidade', 'speed', .5, 2, .05, '×')}
          {range('Tamanho da marca', 'scale', .6, 1.5, .05, '×')}
          {range('Posição horizontal', 'offsetX', -.25, .25, .01)}
          {range('Posição vertical', 'offsetY', -.25, .25, .01)}
          {range('Permanência da marca', 'holdMs', 200, 950, 10, ' ms')}
          {range('Transição de saída', 'exitMs', 0, 550, 10, ' ms')}
          <label className="entry-lab__inline">Cor de fundo
            <input type="color" value={settings.background} onChange={event => set('background', event.target.value)} />
          </label>
          <label className="entry-lab__inline">Abertura ativa
            <input type="checkbox" checked={settings.enabled} onChange={event => set('enabled', event.target.checked)} />
          </label>
          <label className="entry-lab__inline">Movimento reduzido
            <input type="checkbox" checked={settings.reducedMotion} onChange={event => set('reducedMotion', event.target.checked)} />
          </label>
          <label className="entry-lab__inline">Tema da chegada
            <select value={theme} onChange={event => setTheme(event.target.value === 'dark' ? 'dark' : 'light')}>
              <option value="light">Claro</option><option value="dark">Escuro</option>
            </select>
          </label>
          <label className="entry-lab__inline">Largura
            <select value={width} onChange={event => setWidth(Number(event.target.value))}>
              {[320, 360, 390, 430].map(value => <option key={value} value={value}>{value} px</option>)}
            </select>
          </label>
          <p>Tempo efetivo: {Math.round(composition.totalMs)} ms. O fundo externo não recolore o arquivo.</p>
          <div className="entry-lab__actions">
            <button type="button" disabled={!settings.enabled}
              onClick={() => { setStatus('Reproduzindo uma vez.'); setRun({tick: ++counter.current, settings, source: source ?? ENTRY_V1_WEB_SOURCE}); }}>Reproduzir uma vez</button>
            <button type="button" disabled={!run} onClick={() => { setRun(null); setStatus('Reprodução interrompida.'); }}>Interromper</button>
          </div>
          <p role="status" aria-label="Estado da reprodução">{status}</p>
          {integratedEnabled && <a href="/app?abertura=v1">Testar na entrada do aplicativo</a>}
        </div>
        <section className="entry-lab__stage komi-consumer" data-koma-theme={theme}
          style={{'--koma-entry-lab-width': `${width}px`} as CSSProperties} aria-label="Enquadramento da abertura">
          <span>Simulação de chegada</span>
          {run && <EntryV1Player key={run.tick} settings={run.settings} source={run.source} onDone={finish} />}
        </section>
      </div>
      <ContinuousEntryLab integratedEnabled={continuousEnabled} />
      <HandoffEntryLab integratedEnabled={continuousEnabled} />
    </main>
  );
}
