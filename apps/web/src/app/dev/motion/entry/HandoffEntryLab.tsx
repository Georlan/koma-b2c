'use client';

import { useCallback, useState, type CSSProperties } from 'react';
import { ENTRY_V2_WEB_DARK, ENTRY_V2_WEB_LIGHT, EntryOpeningV2 } from '@/components/ds/EntryOpeningV2';
import {
  ENTRY_V21_BEATS, ENTRY_V21_DEFAULTS, ENTRY_V21_DESTINATIONS, entryV21DurationMs,
  type EntryV21Beat, type EntryV21Destination, type EntryV21Settings,
} from '@koma-b2c/domain/entry-v21';

const destinations: Record<EntryV21Destination, string> = {
  home: 'Home com âncora', welcome: 'Boas-vindas', login: 'Login', city: 'Seleção de cidade', 'deep-link': 'Link direto',
};
const beats: Record<EntryV21Beat, string> = {
  spark: 'Centelha', smoke: 'Fumaça', face: 'Rosto', left: 'Letras à esquerda',
  right: 'Letras à direita', accents: 'Detalhes', dock: 'Encaixe',
};
type NumericSetting = {
  [K in keyof EntryV21Settings]: EntryV21Settings[K] extends number ? K : never;
}[keyof EntryV21Settings];

export function HandoffEntryLab({ integratedEnabled }: { integratedEnabled: boolean }) {
  const [settings, setSettings] = useState(ENTRY_V21_DEFAULTS);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [width, setWidth] = useState(390);
  const [speed, setSpeed] = useState(1);
  const [reduced, setReduced] = useState(false);
  const [run, setRun] = useState<number | null>(null);
  const [cycles, setCycles] = useState(0);
  const [seek, setSeek] = useState<number | undefined>();
  const [status, setStatus] = useState('Pronto para reproduzir.');
  const duration = entryV21DurationMs(settings);
  const finish = useCallback(() => { setRun(null); setStatus('Reprodução concluída.'); }, []);
  const stop = () => { setRun(null); setSeek(undefined); setStatus('Pronto para reproduzir.'); };
  function change<K extends keyof EntryV21Settings>(key: K, value: EntryV21Settings[K]) {
    stop();
    setSettings(previous => ({...previous, [key]: value }));
  }
  function changeBeat(beat: EntryV21Beat, key: 'startMs' | 'durationMs', value: number) {
    stop();
    setSettings(previous => ({
      ...previous, beats: { ...previous.beats, [beat]: { ...previous.beats[beat], [key]: value } },
    }));
  }
  const range = (label: string, key: NumericSetting, min: number, max: number, step: number) => (
    <label>{label} <span aria-hidden="true">{settings[key]}</span>
      <input aria-label={label} type="range" value={settings[key]} min={min} max={max} step={step}
        onChange={event => change(key, Number(event.target.value))} />
    </label>
  );

  const simulatedAnchor = settings.destination === 'home';
  return <section id="entry-handoff" className="entry-lab__continuous" aria-labelledby="entry-handoff-title">
    <h2 id="entry-handoff-title">V2.1 · Encaixe na próxima tela</h2>
    <p>Compare a <strong>chegada coberta</strong>, que protege o banner durante a viagem, com a chegada gradual. Aqui só a âncora é simulada; nenhuma rota é aberta ao reproduzir.</p>
    <div className="entry-lab__grid">
      <div className="entry-lab__controls">
        <label>Tratamento V2.1
          <select value={settings.treatment} onChange={event => change('treatment', event.target.value === 'gradual' ? 'gradual' : 'covered')}>
            <option value="covered">Chegada coberta</option><option value="gradual">Chegada gradual</option>
          </select>
        </label>
        <label>Destino V2.1
          <select value={settings.destination} onChange={event => change('destination', event.target.value as EntryV21Destination)}>
            {ENTRY_V21_DESTINATIONS.map(id => <option key={id} value={id}>{destinations[id]}</option>)}
          </select>
        </label>
        <label>Tema da chegada V2.1
          <select value={theme} onChange={event => { stop(); setTheme(event.target.value === 'dark' ? 'dark' : 'light'); }}>
            <option value="light">Claro</option><option value="dark">Escuro</option>
          </select>
        </label>
        <label>Largura V2.1
          <select value={width} onChange={event => { stop(); setWidth(Number(event.target.value)); }}>
            {[320, 360, 390, 430].map(value => <option key={value} value={value}>{value} px</option>)}
          </select>
        </label>
        <label>Curva de movimento V2.1
          <select value={settings.easing} onChange={event => change('easing', event.target.value as EntryV21Settings['easing'])}>
            <option value="natural">Natural</option><option value="glide">Deslizante</option><option value="precise">Precisa</option>
          </select>
        </label>
        <label>Velocidade V2.1
          <select value={speed} onChange={event => { stop(); setSpeed(Number(event.target.value)); }}>
            <option value={1}>Normal</option><option value={.5}>Metade</option>
          </select>
        </label>
        <label>Reduzir movimento V2.1
          <input type="checkbox" checked={reduced} onChange={event => { stop(); setReduced(event.target.checked); }} />
        </label>
        <label>Posição na animação V2.1 <span aria-hidden="true">{seek ?? 0} ms</span>
          <input type="range" min={0} max={duration} step={5} value={seek ?? 0} aria-label="Posição na animação V2.1"
            onChange={event => {setRun(null); setSeek(Number(event.target.value)); setStatus('Prévia pausada no instante escolhido.');}} />
        </label>
        <div className="entry-lab__actions">
          <button type="button" onClick={() => {setCycles(cycles + 1); setRun(cycles + 1); setSeek(undefined); setStatus('Reproduzindo uma vez.');}}>
            Reproduzir V2.1
          </button>
          <button type="button" disabled={run === null && seek === undefined} onClick={stop}>Interromper V2.1</button>
        </div>
        <p role="status" aria-label="Estado da reprodução V2.1">{status}</p>
        <p>Duração no ajuste atual: {(duration / speed / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} s.</p>
        <details className="entry-lab__advanced">
          <summary>Composição e tempos V2.1</summary>
          <div className="entry-lab__controls">
            <label>Fundo V2.1 <input type="color" value={settings.background} onChange={event => change('background', event.target.value)} /></label>
            <label>Letras V2.1 <input type="color" value={settings.letterColor} onChange={event => change('letterColor', event.target.value)} /></label>
            {range('Intensidade da centelha', 'sparkIntensity', 0, 1.2, .01)}
            {range('Permanência da marca (ms)', 'holdMs', 0, 550, 5)}
            {range('Saída (ms)', 'exitMs', 110, 550, 5)}
            {range('Posição X inicial', 'startX', -.28, .28, .01)}
            {range('Posição Y inicial', 'startY', -.27, .27, .01)}
            {range('Escala inicial', 'startScale', .65, 1.3, .01)}
            <fieldset disabled={!simulatedAnchor}>
              <legend>Âncora simulada (só Home)</legend>
              {range('Posição X final', 'endX', -.04, .34, .01)}
              {range('Posição Y final', 'endY', -.02, .34, .01)}
              {range('Escala final', 'endScale', .65, 1.5, .01)}
            </fieldset>
            <fieldset className="entry-lab__beat-controls">
              <legend>Movimentos por camada</legend>
              {ENTRY_V21_BEATS.map(id => {
                const label = beats[id];
                return <div key={id} className="entry-lab__beat">
                  <strong>{label}</strong>
                  <label>{id === 'dock' ? 'Espera' : 'Início'} (ms)
                    <input type="number" min={0} max={id === 'dock' ? 320 : 2400} step={5}
                      aria-label={id === 'dock' ? 'Espera do encaixe' : 'Início: ' + label}
                      value={settings.beats[id].startMs} onChange={event => changeBeat(id, 'startMs', event.target.valueAsNumber || 0)} />
                  </label>
                  <label>Duração (ms)
                    <input type="number" min={id === 'dock' ? 220 : 80} max={id === 'dock' ? 1100 : 1400} step={5}
                      aria-label={'Duração: ' + label}
                      value={settings.beats[id].durationMs} onChange={event => changeBeat(id, 'durationMs', event.target.valueAsNumber || 0)} />
                  </label>
                </div>;
              })}
            </fieldset>
            <button type="button" onClick={() => { stop(); setSettings(ENTRY_V21_DEFAULTS); }}>Restaurar configuração V2.1</button>
          </div>
        </details>
        {integratedEnabled && <a href="/app?abertura=v2.1">Testar V2.1 na Home real</a>}
      </div>

      <section className="entry-lab__stage entry-lab__handoff-stage komi-consumer" data-koma-theme={theme}
        style={{ '--koma-entry-lab-width': `${width}px` } as CSSProperties} aria-label="Ensaio isolado V2.1">
        <div className="entry-lab__simulated-surface" aria-hidden="true">
          {simulatedAnchor && <span className="entry-lab__simulated-mark" data-entry-v21-lab-anchor
            style={{
              top: `${(0.029 + settings.endY) * 100}%`,
              left: `${(0.04 + settings.endX) * 100}%`,
              width: `${0.23 * settings.endScale * 100}%`,
              backgroundImage: `url(${theme === 'dark' ? ENTRY_V2_WEB_DARK : ENTRY_V2_WEB_LIGHT})`,
            }} />}
          <div className="entry-lab__simulated-search" />
          <div className="entry-lab__simulated-campaign" />
          <div className="entry-lab__simulated-row" />
          <div className="entry-lab__simulated-row" />
        </div>
        <span className="entry-lab__simulated-caption">{simulatedAnchor ? 'Âncora de teste' : 'Destino sem âncora'}</span>
        {(run !== null || seek !== undefined) &&
          <EntryOpeningV2 key={run ?? 'scrub'} fullScreen={false} seekMs={seek} labTheme={theme}
            settingsV21={settings} reduceMotion={reduced} speed={speed} onDone={finish} />}
      </section>
    </div>
  </section>;
}
