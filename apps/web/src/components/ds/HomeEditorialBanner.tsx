import { useEffect, useState, type KeyboardEvent } from 'react';
import { KOMA_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/editorial';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, listHomeEditorial, localEditorialMinute, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import { HOME_EDITORIAL_GEOMETRY as geometry } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { KomaIcon } from './KomaIcon';

const artwork: Record<EditorialArtwork, string> = {
  cuscuz: '/images/sabores-da-terra-recorte.webp',
  burger: '/images/koma-campanha-burger.webp',
  cafe: '/images/koma-campanha-cafe.webp',
};

export function HomeEditorialBanner({ city, categories, onExplore, onClub }: {
  city: string; categories: readonly string[]; onExplore: () => void; onClub: () => void;
}) {
  const [minute, setMinute] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    if (!HAS_TIMED_HOME_EDITORIAL) return;
    const update = () => setMinute(localEditorialMinute(new Date()));
    update();
    const timer = window.setInterval(update, 30_000);
    window.addEventListener('focus', update);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); };
  }, []);
  const slides = listHomeEditorial(HOME_EDITORIAL_HIGHLIGHTS, { city, categories, localMinute: minute });
  const index = Math.max(0, slides.findIndex(({ id }) => id === selected));
  const slide = slides[index];
  if (!slide) return null;
  const inks = KOMA_CAMPAIGN_INKS[slide.tone];

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const next = direction ? (index + direction + slides.length) % slides.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    setSelected(slides[next]!.id);
    event.currentTarget.querySelectorAll('button')[next]?.focus();
  }

  return (
    <aside className="local-campaign" aria-label="Destaque editorial da cidade" aria-roledescription="carrossel">
      <div className="local-campaign-stage" key={slide.id}>
        <div className="local-campaign-copy">
          {slide.badge && <p className="local-campaign-badge">{slide.badge}</p>}
          <h2>{slide.title}</h2>
          {slide.subtitle && <p className="local-campaign-subtitle">{slide.subtitle}</p>}
          <button className="local-campaign-cta" type="button" onClick={slide.cta.to === 'club' ? onClub : onExplore}>
            {slide.cta.label} <KomaIcon name="arrow" size={14} />
          </button>
        </div>
        <div className={`local-campaign-art local-campaign-art--${slide.artwork}`} aria-hidden="true">
          <svg className="local-campaign-ribbon" viewBox={geometry.viewBox} preserveAspectRatio="none" focusable="false">
            <path d={geometry.ribbon} fill={inks.ribbon} />
            <path d={geometry.fold} fill={inks.fold} />
          </svg>
          <img src={artwork[slide.artwork]} alt="" decoding="async" />
          <svg className="local-campaign-hem" viewBox={geometry.viewBox} preserveAspectRatio="none" focusable="false">
            <path d={geometry.hem} fill={inks.hem} />
          </svg>
        </div>
      </div>
      {slides.length > 1 && (
        <div className="local-campaign-pages" role="group" aria-label="Escolher campanha" onKeyDown={handleKeys}>
          {slides.map((entry, i) => (
            <button type="button" key={entry.id} aria-label={`${i + 1} de ${slides.length}: ${entry.title}`}
              aria-current={index === i ? 'true' : undefined} onClick={() => setSelected(entry.id)}><span /></button>
          ))}
        </div>
      )}
    </aside>
  );
}
