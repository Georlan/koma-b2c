import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { KOMI_CAMPAIGN_INKS as KOMA_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { BUNDLED_HOME_CAMPAIGNS, CAMPAIGN_ARTWORK, EMPTY_HOME_CAMPAIGNS, nextHomeCampaignBoundary, resolveHomeCampaigns, type HomeCampaignManifest } from '@koma-b2c/domain/home-campaign-manifest';
import type { GuideIntent } from '@koma-b2c/domain/prototype-home-personal';
import { KOMI_CAMPAIGN_GEOMETRY, KOMI_CAMPAIGN_COMPOSITION, HOME_EDITORIAL_VIEWBOX, KOMI_GUIDE_CAMPAIGN_FRAME, KOMI_NATAL_CAMPAIGN_GEOMETRY, KOMI_NATAL_CAMPAIGN_FRAME } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { campaignIndex, campaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { BURGER_EXIT_TRACKS, BURGER_MOTION_MS, BURGER_OUT_MS, BURGER_REVEAL_MS, BURGER_TRACKS, EDITORIAL_MOTION, resolveCampaignChoreography } from '@koma-b2c/domain/prototype-home-campaign-motion';
import { playCampaignTracks, showStaticCampaignTracks } from './campaign-motion';
import { KomaIcon } from './KomaIcon';
import { MULTI_CAMPAIGN_PREVIEW } from './multi-campaign-preview';

const QA_CAMPAIGNS = process.env.NEXT_PUBLIC_KOMI_QA_CAMPAIGNS === '1';

export function HomeEditorialBanner({ city, categories, onExplore, onClub, blocked = false, hideClub = false, autoRotate = true, manifest = BUNDLED_HOME_CAMPAIGNS, study }: {
  city: string; categories: readonly string[]; onExplore: (intent: GuideIntent) => void; onClub: () => void; blocked?: boolean; hideClub?: boolean; autoRotate?: boolean;
  manifest?: HomeCampaignManifest;
  study?: { layout: 'full' | 'peek'; reduced: boolean; autoplay: boolean; at?: Date; previewArt?: { campaignId: string; url: string } };
}) {
  const [clock, setClock] = useState<Date | null>(null);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const [failedFallback, setFailedFallback] = useState<string | null>(null);
  const [selection, setSelection] = useState<{ id: string; direction: number } | null>(null);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [systemReduced, setReduced] = useState(true);
  const reduced = study?.reduced ?? systemReduced;
  const [qaMode, setQaMode] = useState(false);
  const [qaEmpty, setQaEmpty] = useState(false);
  const [qaMulti, setQaMulti] = useState(false);
  const multiPreview = qaMulti && !study;
  const source = qaEmpty && !study ? EMPTY_HOME_CAMPAIGNS : multiPreview ? MULTI_CAMPAIGN_PREVIEW : manifest;
  const [hover, setHover] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [touching, setTouching] = useState(false);
  const root = useRef<HTMLElement>(null);
  const revealPlayers = useRef<Animation[]>([]);
  const canReveal = useRef(false);
  const gesture = useRef<{ id: number; x: number; y: number; swipe: boolean; axis: 'horizontal' | 'vertical' | null } | null>(null);
  const suppressClick = useRef(false);
  const slides = resolveHomeCampaigns(source, { city, categories, at: study?.at ?? clock, hideClub, multiPreview });
  const index = Math.max(0, slides.findIndex(({ id }) => id === selection?.id));
  const slide = slides[index];
  const autoplay = study?.autoplay !== false && !blocked && focused && inView && !reduced && autoRotate && !hover && !keyboard && !touching && slides.length > 1;
  const next = slides[campaignIndex(index, 1, slides.length)];
  const nextId = next?.id;
  const nextProduct = next?.product;
  const nextArtwork = nextProduct && ('local' in nextProduct ? CAMPAIGN_ARTWORK[nextProduct.local] : nextProduct.url);
  const product = slide?.product;
  // Object URLs are only passed by the guarded dev Lab after inspecting real file bytes.
  const uploaded = study?.previewArt;
  const photo = uploaded?.campaignId === slide?.id && uploaded?.url.startsWith('blob:')
    ? uploaded.url : product && ('local' in product ? CAMPAIGN_ARTWORK[product.local] : product.url);
  const fallback = slide && CAMPAIGN_ARTWORK[slide.fallback];
  const revision = slide && slide.id + ':' + slide.contentVersion + (slide.choreography ? ':' + slide.choreography : '');
  const photoKey = revision + ':' + photo;
  const artworkSrc = failedSource === photoKey ? fallback : photo;
  const activeHold = slide?.holdMs;
  const fullArt = slide?.presentation === 'full-art';
  const preset = fullArt ? undefined : slide?.motionPreset;
  const authored = fullArt ? undefined : resolveCampaignChoreography(slide?.choreography);
  const natal = Boolean(authored && slide?.choreography === 'camadas-natal');
  const tone = slide?.tone;
  const direction = selection?.direction ?? 1;
  const isPilot = tone === 'brasa';
  const allowReveal = !blocked && focused && inView && !reduced;

  useEffect(() => {
    if (QA_CAMPAIGNS || process.env.NODE_ENV === 'development') {
      const params = new URLSearchParams(window.location.search);
      if (QA_CAMPAIGNS) setQaMode(params.get('qa-campanhas') === '1');
      setQaMulti(process.env.NODE_ENV === 'development' && QA_CAMPAIGNS && params.get('qa-campanhas') === 'varias');
      setQaEmpty(params.get('qa-sem-campanhas') === '1');
    }
  }, []);
  useEffect(() => {
    if (study?.at) return;
    let timer = 0;
    const update = () => {
      window.clearTimeout(timer);
      const now = new Date();
      setClock(now);
      const boundary = nextHomeCampaignBoundary(source, now.getTime());
      if (boundary !== null) timer = window.setTimeout(update, Math.min(2_000_000_000, boundary - now.getTime()));
    };
    update();
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, [source, study?.at]);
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
    for (const player of revealPlayers.current) {
      if (!allowReveal && player.playState === 'running') player.pause();
      else if (allowReveal && player.playState === 'paused') player.play();
    }
  }, [allowReveal]);
  useLayoutEffect(() => {
    if (!preset || !root.current) return;
    const { progress: _progress, ...burgerReveal } = BURGER_TRACKS;
    const motion = authored ?? (preset === 'brasa' ? { tracks: burgerReveal, duration: BURGER_REVEAL_MS } : EDITORIAL_MOTION[preset]);
    const tracks = Object.fromEntries(Object.entries(motion.tracks).filter(([name]) => name !== 'progress'));
    if (reduced) return authored ? showStaticCampaignTracks(root.current, tracks) : undefined;
    const players = playCampaignTracks(root.current, tracks, motion.duration, 0, direction);
    revealPlayers.current = players;
    if (!canReveal.current) players.forEach((player) => player.pause());
    return () => {
      revealPlayers.current = [];
      players.forEach((player) => player.cancel());
    };
  }, [preset, reduced, direction, revision, authored]);
  useEffect(() => {
    if (!focused || !inView || !nextArtwork) return;
    const img = new window.Image();
    img.decoding = 'async';
    img.src = nextArtwork;
  }, [focused, inView, nextArtwork]);
  useEffect(() => {
    if (!autoplay || !nextId || !activeHold) return;
    const duration = qaMode && !fullArt ? (preset === 'brasa' && !authored ? BURGER_MOTION_MS : HOME_CAMPAIGN_HOLD_MS) : activeHold;
    const marker = root.current?.querySelector('[data-motion-layer="progress"]');
    const progress = marker?.animate?.([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration, fill: 'forwards', easing: 'linear' });
    if (progress) progress.id = 'komi-campaign:progress';
    const exit = qaMode && !authored && preset === 'brasa' && root.current
      ? playCampaignTracks(root.current, BURGER_EXIT_TRACKS, BURGER_OUT_MS, duration - BURGER_OUT_MS)
      : [];
    const timer = window.setTimeout(() => setSelection({ id: nextId, direction: 1 }), duration);
    return () => { window.clearTimeout(timer); progress?.cancel(); exit.forEach(player => player.cancel()); };
  }, [autoplay, nextId, selection, preset, qaMode, activeHold, revision, fullArt, authored]);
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
  const inks = KOMA_CAMPAIGN_INKS.tiles[natal ? 'clube' : slide.tone];
  const geometry = natal ? KOMI_NATAL_CAMPAIGN_GEOMETRY : KOMI_CAMPAIGN_GEOMETRY[slide.tone];
  const guideFrame = natal ? KOMI_NATAL_CAMPAIGN_FRAME : slide.tone === 'territorio' ? KOMI_GUIDE_CAMPAIGN_FRAME : null;
  const peek = study?.layout === 'peek' && slides.length > 1 && next;
  const takeAction = slide.cta.to === 'club' ? onClub : () => onExplore({ occasion: slide.cta.occasion });
  const badge = slide.promotion?.status === 'demo' ? 'Promoção local · Exemplo' : slide.badge;

  return (
    <aside ref={root} className="local-campaign" data-study-layout={study?.layout} aria-label="Destaque editorial da cidade" aria-roledescription="carrossel"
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
      <div className="local-campaign-stage" key={revision} style={{
        '--koma-campaign-brand': inks.brand,
        '--koma-campaign-paper': inks.paper,
        '--koma-campaign-mint': inks.mint,
        '--koma-campaign-shadow': KOMA_CAMPAIGN_INKS.shadow,
        '--koma-campaign-button': inks.button,
        '--koma-campaign-button-ink': inks.buttonText,
        '--koma-campaign-button-hover': inks.hover,
      } as CSSProperties} data-campaign={slide.tone} data-choreography={slide.choreography} data-presentation={slide.presentation} data-composition={KOMI_CAMPAIGN_COMPOSITION[slide.tone]} data-pilot={isPilot ? "true" : undefined} data-direction={selection?.direction === -1 ? 'back' : 'forward'}>
        {fullArt ? <>
          <div className="local-campaign-full-art-image">
            <h2 className={failedFallback === photoKey ? undefined : 'local-campaign-full-art-a11y'}
              aria-label={slide.accessibleText}>{slide.title}</h2>
            {artworkSrc && failedFallback !== photoKey &&
              <img key={artworkSrc} src={artworkSrc} alt="" decoding="async" data-testid="campaign-full-art-image"
                onError={() => {
                  if (artworkSrc !== fallback) setFailedSource(photoKey);
                  else setFailedFallback(photoKey);
                }} />}
          </div>
          <div className="local-campaign-full-art-footer">
            <p className="local-campaign-badge">{slide.demo ? 'Demonstração' : badge}</p>
            <button className="local-campaign-cta" type="button" onClick={takeAction}>
              {slide.cta.label} <KomaIcon name="arrow" size={14} />
            </button>
          </div>
        </> : <>
        <div className="local-campaign-copy">
          <div className="local-campaign-heading">
            {badge && <p className="local-campaign-badge" data-motion-layer="benefit">{badge}</p>}
            <h2 data-motion-layer="title" aria-label={slide.accessibleText === slide.title ? undefined : slide.accessibleText}>{slide.title}</h2>
            {slide.subtitle && <p className="local-campaign-subtitle" data-motion-layer="subtitle">{slide.subtitle}</p>}
          </div>
          <button className="local-campaign-cta" data-motion-layer="cta" type="button" onClick={takeAction}>
            {slide.cta.label} <KomaIcon name="arrow" size={14} />
          </button>
        </div>
        <div className={`local-campaign-art local-campaign-art--${slide.artwork}`} aria-hidden="true">
          {isPilot ? (
            <>
              <svg data-motion-layer="backdrop" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.block} fill={inks.panel} fillOpacity={guideFrame?.panelOpacity} />
              </svg>
              <svg data-motion-layer="arc" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.arc} fill={inks.arc} fillOpacity={guideFrame?.arcOpacity} />
              </svg>
              <svg data-motion-layer="matte" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={KOMI_CAMPAIGN_GEOMETRY.brasa.matte} fill={inks.edge} fillOpacity=".38" />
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
                <path d={geometry.block} fill={inks.panel} fillOpacity={guideFrame?.panelOpacity} />
              </svg>
              <svg data-motion-layer="arc" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.arc} fill={inks.arc} fillOpacity={guideFrame?.arcOpacity} />
              </svg>
              <svg data-motion-layer="rule" className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
                <path d={geometry.edge} fill="none" stroke={inks.edge} strokeOpacity={guideFrame?.lineOpacity ?? .68} strokeWidth={guideFrame?.lineWidth ?? 1.2} />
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
          <span className="local-campaign-contact-shadow" data-motion-layer={authored ? "foreground" : undefined} />
          {artworkSrc && <img key={artworkSrc} data-motion-layer="food" src={artworkSrc} alt="" decoding="async"
            onError={event => { if (photo && artworkSrc === photo && artworkSrc !== fallback) setFailedSource(photoKey); else event.currentTarget.hidden = true; }} />}
        </div>
        </>}
      </div>
      {peek && <div className="komi-campaign-study-next" aria-hidden="true"
        style={{ '--koma-campaign-next': KOMA_CAMPAIGN_INKS.tiles[peek.tone].brand,
          '--koma-campaign-next-panel': KOMA_CAMPAIGN_INKS.tiles[peek.tone].panel } as CSSProperties}>
        <svg viewBox="0 0 20 160" preserveAspectRatio="none" focusable="false">
          <path d="M0 36L20 12V160H0Z" fill="var(--koma-campaign-next-panel)" />
        </svg>
      </div>}
      {slides.length > 1 && (
        <div className="local-campaign-pages" role="group" aria-label="Escolher campanha" onKeyDown={handleKeys}>
          {slides.map((entry, i) => (
            <button type="button" data-page key={entry.id} aria-label={`${i + 1} de ${slides.length}: ${entry.title}`}
              aria-current={index === i ? 'true' : undefined} onClick={() => select(i, i > index ? 1 : -1)}>
              <span>{index === i && autoplay && <i data-motion-layer="progress" aria-hidden="true" />}</span>
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
