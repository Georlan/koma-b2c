import { KomaIcon } from './KomaIcon';

export function HomeEditorialBanner({ onExplore }: { onExplore: () => void }) {
  return (
    <aside className="local-home-banner" aria-label="Sabores da terra">
      <div className="local-home-banner-copy">
        <p className="local-home-banner-kicker">Sabores da terra</p>
        <h2>O melhor daqui.</h2>
        <p className="local-home-banner-caption">Descubra os sabores da sua cidade.</p>
        <button type="button" aria-label="Explorar os sabores da cidade" onClick={onExplore}>
          Explorar <KomaIcon name="arrow" size={16} />
        </button>
      </div>
      <div className="local-home-banner-photo" aria-hidden="true">
        <img src="/images/sabores-da-terra.webp" alt="" width={720} height={720} />
      </div>
    </aside>
  );
}
