import { KomaIcon } from './KomaIcon';

export function HomeEditorialBanner({ onExplore }: { onExplore: () => void }) {
  return (
    <aside className="local-home-banner" aria-label="Comércio local">
      <div className="local-home-banner-copy">
        <p className="local-home-banner-kicker">Comércio local</p>
        <h2>Lojas daqui.</h2>
        <p className="local-home-banner-caption">Restaurantes da sua cidade.</p>
        <button type="button" aria-label="Explorar restaurantes da cidade" onClick={onExplore}>
          Explorar <KomaIcon name="arrow" size={16} />
        </button>
      </div>
      <div className="local-home-banner-photo" aria-hidden="true">
        <img src="/brand/koma-rua-local.svg" alt="" width={720} height={720} />
      </div>
    </aside>
  );
}
