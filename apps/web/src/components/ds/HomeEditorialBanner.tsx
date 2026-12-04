import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { KOMA_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/editorial';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, listHomeEditorial, localEditorialMinute, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import { HOME_EDITORIAL_GEOMETRY, HOME_EDITORIAL_VIEWBOX } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { campaignIndex, campaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { KomaIcon } from './KomaIcon';

const artwork: Record<EditorialArtwork, string> = {
  cuscuz: '/images/sabores-da-terra-recorte.webp',
  burger: '/images/koma-campanha-burger.webp',
  cafe: '/images/koma-campanha-cafe.webp',
};

export function HomeEditorialBanner({ city, categories, onExplore, onClub, blocked = false }: {
  city: string; categories: readonly string[]; onExplore: () => void; onClub: () => void; blocked?: boolean;
}) {
  const [minute, setMinute] = useState<number | null>(null);
  const [selection, setSelection] = useState<{ id: string; direction: number } | null>(null);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [touching, setTouching] = useState(false);
  const root = useRef<HTMLElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number; swipe: boolean } | null>(null);
  const slides = listHomeEditorial(HOME_EDITORIAL_HIGHLIGHTS, { city, categories, localMinute: minute });
  const index = Math.max(0, slides.findIndex(({ id }) => id === selection?.id));
  const slide = slides[index];
  const autoplay = !blocked && focused && inView && !reduced && !paused && !hover && !keyboard && !touching && slides.length > 1;
  const nextId = slides[campaignIndex(index, 1, slides.length)]?.id;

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
  useEffect(() => {
    if (!autoplay || !nextId) return;
    const timer = window.setTimeout(() => setSelection({ id: nextId, direction: 1 }), HOME_CAMPAIGN_HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [autoplay, nextId, selection]);
  if (!slide) return null;

  function select(next: number, dir: number) {
    const entry = slides[next];
    if (entry) setSelection({ id: entry.id, direction: dir });
  }
  function offsetBy(dir: number) {
    select(campaignIndex(index, dir, slides.length), dir);
  }
  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const next = direction ? campaignIndex(index, direction, slides.length)
      : event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    select(next, direction || (next > index ? 1 : -1));
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-page]')[next]?.focus();
  }
  function startPointer(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || slides.length < 2) return;
    const swipe = Boolean((event.target as HTMLElement).closest('.local-campaign-stage')) &&
      !(event.target as HTMLElement).closest('button');
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, swipe };
    setTouching(true);
    if (swipe) event.currentTarget.setPointerCapture?.(event.pointerId);
  }
  function endPointer(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;
    setTouching(false);
    if (!start.swipe || event.type !== 'pointerup') return;
    const direction = campaignSwipeDirection(event.clientX - start.x, event.clientY - start.y);
    if (direction) offsetBy(direction);
  }
  const inks = KOMA_CAMPAIGN_INKS.tiles[slide.tone];
  const geometry = HOME_EDITORIAL_GEOMETRY;
  const badge = slide.promotion?.status === 'demo' ? 'Promoção local · Exemplo' : slide.badge;

  return (
    <aside ref={root} className="local-campaign" aria-label="Destaque editorial da cidade" aria-roledescription="carrossel"
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(true); }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHover(false); if (gesture.current && !gesture.current.swipe) endPointer(event); }}
      onPointerDown={startPointer} onPointerUp={endPointer} onPointerCancel={endPointer} onLostPointerCapture={endPointer}
      onFocus={(event) => setKeyboard(event.target.matches(':focus-visible'))}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setKeyboard(false); }}>
      <div className="local-campaign-stage" key={slide.id} style={{
        '--koma-campaign-brand': KOMA_CAMPAIGN_INKS.brand,
        '--koma-campaign-paper': KOMA_CAMPAIGN_INKS.paper,
        '--koma-campaign-mint': KOMA_CAMPAIGN_INKS.mint,
        '--koma-campaign-shadow': KOMA_CAMPAIGN_INKS.shadow,
      } as CSSProperties} data-enter={selection ? "true" : undefined} data-direction={selection?.direction === -1 ? 'back' : 'forward'}>
        <div className="local-campaign-copy">
          <div className="local-campaign-heading">
            {badge && <p className="local-campaign-badge">{badge}</p>}
            <h2>{slide.title}</h2>
            {slide.subtitle && <p className="local-campaign-subtitle">{slide.subtitle}</p>}
          </div>
          <button className="local-campaign-cta" type="button" onClick={slide.cta.to === 'club' ? onClub : onExplore}>
            {slide.cta.label} <KomaIcon name="arrow" size={14} />
          </button>
        </div>
        <div className={`local-campaign-art local-campaign-art--${slide.artwork}`} aria-hidden="true">
          <svg className="local-campaign-plate" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
            <path d={geometry.block} fill={inks.panel} />
            <path d={geometry.arc} fill={inks.arc} />
            <path d={geometry.edge} fill="none" stroke={inks.edge} strokeOpacity=".7" strokeWidth="1.2" />
          </svg>
          <img src={artwork[slide.artwork]} alt="" decoding="async" />
        </div>
      </div>
      {slides.length > 1 && (
        <div className="local-campaign-pages" role="group" aria-label="Escolher campanha" onKeyDown={handleKeys}>
          {slides.map((entry, i) => (
            <button type="button" data-page key={entry.id} aria-label={`${i + 1} de ${slides.length}: ${entry.title}`}
              aria-current={index === i ? 'true' : undefined} onClick={() => select(i, i >= index ? 1 : -1)}><span /></button>
          ))}
          {!reduced && <button type="button" className="local-campaign-play" aria-label={paused ? 'Retomar rotação' : 'Pausar rotação'}
            onClick={() => setPaused(!paused)}>
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
              {paused ? <path d="M6 3.5 13 8l-7 4.5z" /> : <path d="M5 4h2v8H5zm4 0h2v8H9z" />}
            </svg>
          </button>}
        </div>
      )}
    </aside>
  );
}
