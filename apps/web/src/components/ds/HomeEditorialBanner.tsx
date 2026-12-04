import { useEffect, useState } from 'react';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, localEditorialMinute, pickHomeEditorial, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import { KomaIcon } from './KomaIcon';

const artwork: Record<EditorialArtwork, string> = { cuscuz: '/images/sabores-da-terra-recorte.webp' };

export function HomeEditorialBanner({ city, categories, onExplore }: {
  city: string; categories: readonly string[]; onExplore: () => void;
}) {
  const [minute, setMinute] = useState<number | null>(null);
  useEffect(() => {
    if (!HAS_TIMED_HOME_EDITORIAL) return;
    const update = () => setMinute(localEditorialMinute(new Date()));
    update();
    const timer = window.setInterval(update, 30_000);
    window.addEventListener('focus', update);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); };
  }, []);
  const content = pickHomeEditorial(HOME_EDITORIAL_HIGHLIGHTS, { city, categories, localMinute: minute });
  if (!content) return null;

  return (
    <aside className="local-home-banner local-home-banner--food" aria-label="Destaque editorial da cidade">
      <div className="local-home-banner-copy">
        <h2>{content.title}</h2>
        <p className="local-home-banner-caption">{content.caption}</p>
        <button type="button" aria-label="Explorar lojas da cidade" onClick={onExplore}>
          Explorar lojas <KomaIcon name="arrow" size={16} />
        </button>
      </div>
      <div className="local-home-banner-photo" aria-hidden="true">
        <img key={content.id} className={HOME_EDITORIAL_HIGHLIGHTS.length > 1 ? 'local-editorial-swap' : undefined}
          src={artwork[content.artwork]} alt="" width={480} height={335} />
      </div>
    </aside>
  );
}
