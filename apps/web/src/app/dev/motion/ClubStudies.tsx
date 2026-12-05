'use client';

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { CLUB_STUDIES, CLUB_STUDY_MS, CLUB_STUDY_TRACKS, clubStudyFrames, type ClubStudyId } from './club-study-data';
import './club-studies.css';

const stillFrame = 100;
type ClubTheme = 'light' | 'dark';

function ClubStudyIcon({ study, theme, size }: {study: ClubStudyId; theme: ClubTheme; size: number}) {
  const accent = 'var(--koma-study-accent)';
  const ink = 'var(--koma-study-ink)';
  const paper = 'var(--koma-study-spot)';
  const frame = useId();
  const mark = theme === 'light' ? '/brand/komi/komi-icon-light.png' : '/brand/komi/komi-icon-dark.png';
  return <svg aria-hidden="true" data-club-study={study} viewBox="0 0 72 72" width={size} height={size} className="komi-study-icon">
    {study === 'mesa' && <>
      <ellipse data-club-layer="contact" cx="35" cy="60" rx="19" ry="3" fill={accent} fillOpacity=".22" opacity=".8" />
      <path d="M12 52h46m-42 1c4 4 10 7 20 7 9 0 15-3 19-7" fill="none" stroke={accent} strokeWidth="2.9" strokeLinecap="round" />
      <defs><clipPath id={frame} clipPathUnits="objectBoundingBox">
        <rect x=".013" y=".013" width=".974" height=".974" rx=".245" />
      </clipPath></defs>
      <g data-club-layer="mark">
        <image x="17" y="14" width="38" height="38" href={mark} clipPath={`url(#${frame})`} />
      </g>
      <path data-club-layer="wisp" d="M9 36q-4-4 0-8m-3 15q-3-3-2-5" fill="none" stroke={accent}
        strokeWidth="2.7" strokeLinecap="round" opacity="0" />
      <path data-club-layer="glint" d="M62 23v5m-3-2.5h6" fill="none" stroke={accent}
        strokeWidth="2.7" strokeLinecap="round" opacity="0" />
    </>}
    {study === 'vale' && <>
      <g data-club-layer="back">
        <path d="M7 22l9-7h20v42H17L7 50v-8a6 6 0 0 0 0-12z"
          stroke={accent} strokeWidth="3" strokeLinejoin="round" fill={paper} />
        <path d="M18 31h9m-9 8h9" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <path data-club-layer="face" d="M35 15h20l10 7v8a6 6 0 0 0 0 12v8l-10 7H35z"
        stroke={accent} strokeWidth="3" strokeLinejoin="round" fill={paper} />
      <path data-club-layer="fold" d="M35 21v30" fill="none" stroke={accent} strokeWidth="2"
        strokeLinecap="round" strokeDasharray="2 5" opacity=".72" />
      <path data-club-layer="sign" d="M43 35l5 5 8-10" fill="none" stroke={ink} strokeWidth="3.4"
        strokeLinecap="round" strokeLinejoin="round" />
    </>}
    {study === 'encaixe' && <>
      <path data-club-layer="upper" d="M12 33C13 20 23 12 37 12c12 0 19 5 23 13l-6 4c-4-7-10-10-17-10-10 0-17 5-19 14z" fill={accent} />
      <path data-club-layer="lower" d="M12 40h7c3 9 9 13 18 13 10 0 17-6 19-15h7c-3 13-13 22-26 22-14 0-22-7-25-20z" fill={accent} />
      <g data-club-layer="insert">
        <path d="M24 37c1 7 6 12 13 12s12-5 13-12z" fill={ink} />
        <path d="M25 34q12-6 24 0" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <path data-club-layer="spark" d="M36 24v5m-3-2.5h6" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
    </>}
  </svg>;
}

export function ClubStudies({ theme, reduced }: { theme: ClubTheme; reduced: boolean }) {
  const [speed, setSpeed] = useState(1);
  const [enlarged, setEnlarged] = useState(true);
  const [systemReduced, setSystemReduced] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const readout = useRef<HTMLOutputElement>(null);
  const players = useRef<Animation[]>([]);
  const raf = useRef(0);
  const progressId = useId();
  const palette = KOMI_TOKENS[theme];
  const noMotion = reduced || systemReduced;

  const report = useCallback((value: number) => {
    const percent = String(Math.max(0, Math.min(value, 100)));
    if (range.current) range.current.value = percent;
    if (readout.current) readout.current.value = `${percent}%`;
  }, []);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    for (const player of players.current) player.cancel();
    players.current = [];
    report(stillFrame);
  }, [report]);

  const arrange = useCallback((duration: number) => {
    if (!stage.current) return [];
    return Array.from(stage.current.querySelectorAll<SVGSVGElement>('svg[data-club-study]')).flatMap(icon => {
      const tracks = CLUB_STUDY_TRACKS[icon.dataset.clubStudy as ClubStudyId];
      return Array.from(icon.querySelectorAll<SVGElement>('[data-club-layer]')).flatMap(piece => {
        const track = tracks[piece.dataset.clubLayer ?? ''];
        return track && typeof piece.animate === 'function'
          ? [piece.animate(clubStudyFrames(track), { duration, fill: 'both' })] : [];
      });
    });
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setSystemReduced(query.matches);
      if (query.matches) stop();
    };
    const onVisibility = () => { if (document.hidden) stop(); };
    update();
    query.addEventListener('change', update);
    document.addEventListener('visibilitychange', onVisibility);
    const observer = new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); });
    if (stage.current) observer.observe(stage.current);
    return () => {
      query.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', onVisibility);
      observer.disconnect();
      stop();
    };
  }, [stop]);

  useEffect(() => { stop(); }, [theme, enlarged, noMotion, speed, stop]);

  function play() {
    if (noMotion || document.hidden) return;
    stop();
    const duration = CLUB_STUDY_MS / speed;
    const group = arrange(duration);
    if (!group.length) return;
    players.current = group;
    const tick = () => {
      if (players.current !== group) return;
      const time = Number(group[0].currentTime ?? 0);
      report(Math.round(100 * time / duration));
      if (group[0].playState === 'finished') stop();
      else raf.current = requestAnimationFrame(tick);
    };
    report(0);
    raf.current = requestAnimationFrame(tick);
  }

  function seek(value: number) {
    if (noMotion) return;
    stop();
    players.current = arrange(CLUB_STUDY_MS);
    for (const player of players.current) {
      player.pause();
      player.currentTime = CLUB_STUDY_MS * value / 100;
    }
    report(value);
  }

  return <section aria-label="Estudos de movimento do Clube KÔMI" className="komi-club-studies"
    style={{ '--koma-study-accent': palette.accentText, '--koma-study-spot': palette.accentSoft,
      '--koma-study-ink': palette.textPrimary, '--koma-study-muted': palette.textMuted,
      '--koma-study-panel': palette.panel, '--koma-study-border': palette.border } as CSSProperties}>
    <h2>Clube KÔMI: três estudos de movimento</h2>
    <p>Compare os mesmos quadros. Conceitos internos, sem benefícios ou estado comercial reais.</p>
    <div className="komi-study-controls">
      <button type="button" onClick={play} disabled={noMotion}>Comparar os três</button>
      <button type="button" onClick={stop}>Interromper comparação</button>
      <label>Velocidade da comparação
        <select value={speed} onChange={event => setSpeed(Number(event.target.value))}>
          <option value={1}>Normal</option><option value={.5}>Metade</option>
        </select>
      </label>
      <label>Escala dos ícones
        <select value={enlarged ? 'large' : 'actual'} onChange={event => setEnlarged(event.target.value === 'large')}>
          <option value="large">Ampliado (104 px)</option><option value="actual">Tamanho de uso (32 px)</option>
        </select>
      </label>
    </div>
    <div className="komi-study-scrub">
      <label htmlFor={progressId}>{noMotion ? 'Movimento reduzido: quadro estático' : 'Quadro da comparação'}</label>
      <input ref={range} type="range" id={progressId} min={0} max={100} defaultValue={stillFrame}
        disabled={noMotion} onChange={event => seek(event.target.valueAsNumber)} />
      <output aria-live="off" htmlFor={progressId} ref={readout}>100%</output>
    </div>
    <div ref={stage} className="komi-study-grid">
      {CLUB_STUDIES.map(study => <article className="komi-study-tile" key={study.id}>
        <div className="komi-study-stage">
          <ClubStudyIcon study={study.id} size={enlarged ? 104 : 32} theme={theme} />
        </div>
        <h3>{study.title}</h3>
        <p>{study.detail}</p>
      </article>)}
    </div>
  </section>;
}
