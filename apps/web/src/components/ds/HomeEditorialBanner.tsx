import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { KOMI_CAMPAIGN_INKS as KOMA_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, listHomeEditorial, localEditorialMinute, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import type { GuideIntent } from '@koma-b2c/domain/prototype-home-personal';
import { KOMI_CAMPAIGN_GEOMETRY, HOME_EDITORIAL_VIEWBOX } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { campaignIndex, campaignIndicatorLabel, campaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS, HOME_PUBLIC_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { BURGER_EXIT_TRACKS, BURGER_MOTION_MS, BURGER_OUT_MS, BURGER_REVEAL_MS, BURGER_TRACKS, EDITORIAL_MOTION } from '@koma-b2c/domain/prototype-home-campaign-motion';
import { playCampaignTracks } from './campaign-motion';
import { KomaIcon } from './KomaIcon';

const QA_CAMPAIGNS = process.env.NEXT_PUBLIC_KOMI_QA_CAMPAIGNS === '1';

const artwork: Record<EditorialArtwork, string> = {
  cuscuz: '/images/sabores-da-terra-recorte.webp',
  burger: '/images/koma-campanha-burger.webp',
  cafe: '/images/komi-clube-cartao.webp',
};

export function HomeEditorialBanner({ city, categories, onExplore, onClub, blocked = false, hideClub = false }: {
  city: string; categories: readonly string[]; onExplore: (intent: GuideIntent) => void; onClub: () => void; blocked?: boolean; hideClub?: boolean;
}) {
  const [minute, setMinute] = useState<number | null>(null);
  const [selection, setSelection] = useState<{ id: string; direction: number } | null>(null);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [qaMode, setQaMode] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [touching, setTouching] = useState(false);
  const root = useRef<HTMLElement>(null);
  const revealPlayers = useRef<Animation[]>([]);
  const canReveal = useRef(false);
  const settleReveal = useRef(false);
  const gesture = useRef<{ id: number; x: number; y: number; swipe: boolean; axis: 'horizontal' | 'vertical' | null } | null>(null);
  const suppressClick = useRef(false);
  const slides = listHomeEditorial(hideClub ? HOME_EDITORIAL_HIGHLIGHTS.filter(entry => entry.cta.to !== 'club') : HOME_EDITORIAL_HIGHLIGHTS, { city, categories, localMinute: minute });
  const index = Math.max(0, slides.findIndex(({ id }) => id === selection?.id));
  const slide = slides[index];
  const autoplay = !blocked && focused && inView && !reduced && !paused && !hover && !keyboard && !touching && slides.length > 1;
  const next = slides[campaignIndex(index, 1, slides.length)];
  const nextId = next?.id;
  const nextArtwork = next?.artwork;
  const tone = slide?.tone;
  const direction = selection?.direction ?? 1;
  const isPilot = tone === 'brasa';
  const allowReveal = !blocked && focused && inView && !reduced && !paused && !touching;

  useEffect(() => {
    if (QA_CAMPAIGNS) setQaMode(new URLSearchParams(window.location.search).get('qa-campanhas') === '1');
  }, []);
  useEffect(() => {
    if (!HAS_TIMED_HOME_EDITORIAL) return;
    const update = () => setMinute(localEditorialMinute(new Date()));
    update();
    const timer = window.setInterval(update, 30_000);
    window.addEventListener('focus', update);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); };
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setReduced(media.matches);
    const syncFocus = () => setFocused(!document.hidden && document.hasFocus());
    const blur = () => { setFocused(false); setHover(false); gesture.current = null; setTouching(false); };
    syncMotion();
    syncFocus();
    media.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncFocus);
    window.addEventListener('focus', syncFocus);
    window.addEventListener('blur', blur);
    return () => {
      media.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncFocus);
      window.removeEventListener('focus', syncFocus);
      window.removeEventListener('blur', blur);
    };
  }, []);
  const hasSlide = Boolean(slide);
  useEffect(() => {
    if (!hasSlide || !root.current) return;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => setInView((entry?.intersectionRatio ?? 0) >= .55), { threshold: .55 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [hasSlide]);
  useLayoutEffect(() => {
    canReveal.current = allowReveal;
    settleReveal.current = paused;
    for (const player of revealPlayers.current) {
      if (paused) player.finish();
      else if (!allowReveal && player.playState === 'running') player.pause();
      else if (allowReveal && player.playState === 'paused') player.play();
    }
  }, [allowReveal, paused]);
  useLayoutEffect(() => {
    if (!tone || reduced || !root.current) return;
    const { progress: _progress, ...burgerReveal } = BURGER_TRACKS;
    const motion = tone === 'brasa' ? { tracks: burgerReveal, duration: BURGER_REVEAL_MS } : EDITORIAL_MOTION[tone];
    const players = playCampaignTracks(root.current, motion.tracks, motion.duration, 0, direction);
    revealPlayers.current = players;
    // A manually paused campaign remains readable when selecting another slide.
    if (settleReveal.current) players.forEach((player) => player.finish());
    else if (!canReveal.current) players.forEach((player) => player.pause());
    return () => {
      revealPlayers.current = [];
      players.forEach((player) => player.cancel());
    };
  }, [tone, reduced, direction]);
  useEffect(() => {
    if (!focused || !inView || !nextArtwork) return;
    const img = new window.Image();
    img.decoding = 'async';
    img.src = artwork[nextArtwork];
  }, [focused, inView, nextArtwork]);
  useEffect(() => {
    if (!autoplay || !nextId) return;
    const duration = qaMode ? (isPilot ? BURGER_MOTION_MS : HOME_CAMPAIGN_HOLD_MS) : HOME_PUBLIC_CAMPAIGN_HOLD_MS;
    const players = qaMode && isPilot && root.current ? [
      ...playCampaignTracks(root.current, { progress: BURGER_TRACKS.progress }, duration),
      ...playCampaignTracks(root.current, BURGER_EXIT_TRACKS, BURGER_OUT_MS, duration - BURGER_OUT_MS),
    ] : [];
    const timer = window.setTimeout(() => setSelection({ id: nextId, direction: 1 }), duration);
    return () => { window.clearTimeout(timer); players.forEach((player) => player.cancel()); };
  }, [autoplay, nextId, selection, isPilot, qaMode]);
  if (!slide) return null;

  function select(next: number, dir: number) {
    const entry = slides[next];
    if (entry && next !== index) setSelection({ id: entry.id, direction: dir });
  }
  function offsetBy(dir: number) {
    select(campaignIndex(index, dir, slides.length), dir);
  }
  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-page]'));
    const focused = controls.findIndex(control => control === event.target);
    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const next = direction ? campaignIndex(focused >= 0 ? focused : index, direction, slides.length)
      : event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    select(next, direction || (next > index ? 1 : -1));
    controls[next]?.focus();
  }
  function startPointer(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    if (blocked || slides.length < 2) return;
    const stage = (event.target as HTMLElement).closest('.local-campaign-stage');
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, swipe: Boolean(stage), axis: null };
    setTouching(true);
    if (stage && !(event.target as HTMLElement).closest('button')) event.currentTarget.setPointerCapture?.(event.pointerId);
  }
  function movePointer(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (!start?.swipe || start.id !== event.pointerId || start.axis) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    if (dy >= 12 && dy > dx) start.axis = 'vertical';
    else if (dx >= 12 && dx >= 1.35 * dy) {
      start.axis = 'horizontal';
      suppressClick.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
  }
  function endPointer(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;
    setTouching(false);
    if (!start.swipe || start.axis !== 'horizontal' || event.type !== 'pointerup') return;
    const direction = campaignSwipeDirection(event.clientX - start.x, event.clientY - start.y);
    if (direction) offsetBy(direction);
  }
  const inks = KOMA_CAMPAIGN_INKS.tiles[slide.tone];
  const geometry = KOMI_CAMPAIGN_GEOMETRY[slide.tone];
  const badge = slide.promotion?.status === 'demo' ? 'Promoção local · Exemplo' : slide.badge;

  return (
    <aside ref={root} className="local-campaign" aria-label="Destaque editorial da cidade" aria-roledescription="carrossel"
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(true); }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setHover(false);
        if (gesture.current && !event.currentTarget.hasPointerCapture?.(event.pointerId)) endPointer(event);
      }}
      onPointerDown={startPointer} onPointerMove={movePointer} onPointerUp={endPointer} onPointerCancel={endPointer} onLostPointerCapture={(event) => { if (event.target === event.currentTarget) endPointer(event); }}
      onClickCapture={(event) => {
        if (!suppressClick.current || event.detail === 0) return;
        suppressClick.current = false;
        event.preventDefault();
        event.stopPropagation();
      }}
      onFocus={(event) => setKeyboard(event.target.matches(':focus-visible'))}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboard(false); }}>
      <div className="local-campaign-stage" key={slide.id} style={{
        '--koma-campaign-brand': inks.brand,
        '--koma-campaign-paper': inks.paper,
        '--koma-campaign-mint': inks.mint,
        '--koma-campaign-shadow': KOMA_CAMPAIGN_INKS.shadow,
        '--koma-campaign-button': inks.button,
        '--koma-campaign-button-ink': inks.buttonText,
        '--koma-campaign-button-hover': inks.hover,
      } as CSSProperties} data-campaign={slide.tone} data-pilot={isPilot ? "true" : undefined} data-direction={selection?.direction === -1 ? 'back' : 'forward'}>
        <div className="local-campaign-copy">
          <div className="local-campaign-heading">
            {badge && <p className="local-campaign-badge" data-motion-layer="benefit">{badge}</p>}
            <h2 data-motion-layer="title">{slide.title}</h2>
            {slide.subtitle && <p className="local-campaign-subtitle" data-motion-layer="subtitle">{slide.subtitle}</p>}
          </div>
          <button className="local-campaign-cta" data-motion-layer="cta" type="button" onClick={slide.cta.to === 'club' ? onClub : () => onExplore({ occasion: slide.cta.occasion })}>
            {slide.cta.label} <KomaIcon name="arrow" size={14} />
          </button>
        </div>
        <div className={`local-campaign-art local-campaign-art--${slide.artwork}`} aria-hidden="true">
          {isPilot ? (
            <>
              <svg data-motion-layer="backdrop" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.block} fill={inks.panel} />
              </svg>
              <svg data-motion-layer="arc" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.arc} fill={inks.arc} />
              </svg>
              <svg data-motion-layer="rule" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.edge} fill="none" stroke={inks.edge} strokeOpacity=".7" strokeWidth="1.2" />
              </svg>
              <svg data-motion-layer="accent" className="local-campaign-sparks" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.accent} stroke={inks.edge} strokeWidth="2.5" strokeLinecap="round" fill="none" />
              </svg>
            </>
          ) : (
            <>
              <svg data-motion-layer="backdrop" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.block} fill={inks.panel} />
              </svg>
              <svg data-motion-layer="arc" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.arc} fill={inks.arc} />
              </svg>
              <svg data-motion-layer="rule" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.edge} fill="none" stroke={inks.edge} strokeOpacity=".68" strokeWidth="1.2" />
              </svg>
              {slide.tone === 'clube'
                ? <span data-motion-layer="accent" className="komi-clube-seal">
                    <img src="/brand/komi/komi-icon-dark.png" width={39} height={39} alt="" />
                  </span>
                : <svg data-motion-layer="accent" className="local-campaign-sparks" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                    <path d={geometry.accent} stroke={inks.edge} strokeWidth="2" strokeLinecap="square" fill="none" />
                  </svg>}
            </>
          )}
          <span className="local-campaign-contact-shadow" />
          <img data-motion-layer="food" src={artwork[slide.artwork]} alt="" decoding="async" />
        </div>
      </div>
      {slides.length > 1 && (
        <div className="local-campaign-pages" role="group" aria-label="Escolher campanha" onKeyDown={handleKeys}>
          {slides.map((entry, i) => {
            const current = index === i;
            const control = !qaMode && !reduced && current ? (paused ? 'resume' : 'pause') : null;
            const label = campaignIndicatorLabel(i, slides.length, entry.title, control);
            return (
              <button type="button" data-page key={entry.id} aria-label={label}
                aria-current={current ? 'true' : undefined}
                title={control === 'pause' ? 'Pausar rotação automática' : control === 'resume' ? 'Retomar rotação automática' : undefined}
                onClick={() => { if (control) setPaused(!paused); else select(i, i > index ? 1 : -1); }}>
                {control ? (
                  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="var(--koma-accent-text)">
                    <path d={paused ? 'M5.5 3.5 13 8l-7.5 4.5z' : 'M4.5 4h2.5v8H4.5zm4.5 0h2.5v8H9z'} />
                  </svg>
                ) : (
                  <span>{current && isPilot && qaMode && !reduced && <i data-motion-layer="progress" />}</span>
                )}
              </button>
            );
          })}
          {qaMode && !reduced && <button type="button" className="local-campaign-play" aria-label={paused ? 'Retomar rotação' : 'Pausar rotação'}
            onClick={() => {
              if (paused) setKeyboard(false); // Explicit resume wins over focus on this control.
              setPaused(!paused);
            }}>
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
              {paused ? <path d="M6 3.5 13 8l-7 4.5z" /> : <path d="M5 4h2v8H5zm4 0h2v8H9z" />}
            </svg>
          </button>}
        </div>
      )}
    </aside>
  );
}
