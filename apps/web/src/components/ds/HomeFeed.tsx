'use client';

import type { PrototypeRestaurant } from '@koma-b2c/domain';
import type { ClubBenefitCardData } from '@koma-b2c/domain/prototype-club-home';
import type { GuideIntent } from '@koma-b2c/domain/prototype-home-personal';
import { KomaIcon } from './KomaIcon';
import { formatMoney } from './formatMoney';

export function HomeQuickActions({ onGuide, onOccasions, onSaved }: {
  onGuide: (intent: GuideIntent) => void; onOccasions: () => void; onSaved: () => void;
}) {
  const options = [
    { icon: 'bag', label: 'Pedir agora', run: () => onGuide({ collection: 'pedidos' }) },
    { icon: 'explore', label: 'Por ocasião', run: onOccasions },
    { icon: 'bookmark', label: 'Quero Provar', run: onSaved },
  ] as const;
  return <nav aria-label="Atalhos da experiência" className="komi-quick-actions">
    {options.map(({ icon, label, run }) => <button key={label} type="button" aria-label={label} onClick={run}>
      <KomaIcon name={icon} size={17} /><span>{label}</span>
    </button>)}
  </nav>;
}

export function HomeRecent({ recents, onRestaurant }: {
  recents: readonly PrototypeRestaurant[]; onRestaurant: (store: PrototypeRestaurant, source: HTMLButtonElement) => void;
}) {
  return <>
    {recents.length > 0 && <section className="komi-feed-block" aria-labelledby="home-recent-title">
      <h2 id="home-recent-title">Vistos recentemente</h2>
      <div className="komi-recent-list">{recents.map(store => <button type="button" key={store.id}
        aria-label={`Reabrir ${store.name}`} onClick={event => onRestaurant(store, event.currentTarget)}>
        <span className="komi-recent-glyph"><KomaIcon name="clock" size={19} /></span>
        <span className="komi-feed-tile-copy"><strong>{store.name}</strong><small>{store.category} · {store.neighborhood}</small></span>
      </button>)}</div>
    </section>}
  </>;
}

export function HomeOffers({ offers, allCities, onChooseCity, onOffer }: {
  offers: readonly ClubBenefitCardData[]; allCities: boolean; onChooseCity: () => void; onOffer: (offer: ClubBenefitCardData) => void;
}) {
  return <section className="komi-feed-block komi-offer-section" aria-labelledby="home-offers-title">
    <header><div><h2 id="home-offers-title" tabIndex={-1}>Ofertas da cidade</h2><p>Benefícios em prévia do Clube KÔMI</p></div><KomaIcon name="club" size={29} /></header>
    {allCities ? <button type="button" className="local-text-button" onClick={onChooseCity}>Escolher cidade <KomaIcon name="arrow" size={16} /></button>
      : offers.length ? <div className="komi-offer-grid">{offers.map(offer => <article key={offer.id}>
        <p className="home-demo-label">Demonstração</p>
        <div className="komi-offer-card-heading">
          <div><h3>{offer.dish}</h3><p>{offer.restaurant}</p></div>
          <div className="home-offer-price koma-num"><s>{formatMoney(offer.price.normalCents)}</s><strong>{formatMoney(offer.price.memberCents)}</strong></div>
        </div>
        <small>{offer.conditions}</small>
        <button type="button" className="local-text-button" data-home-offer={offer.id} aria-label={`Ver condições de ${offer.dish}`} onClick={() => onOffer(offer)}>Ver condições <KomaIcon name="arrow" size={15} /></button>
      </article>)}</div> : <p>Sem benefícios demonstrativos disponíveis nesta cidade.</p>}
  </section>;
}

export function HomeLastOrder({ onOpen }: { onOpen: () => void }) {
  return <section className="komi-feed-block" aria-label="Último pedido">
    <button type="button" className="local-text-button" onClick={onOpen}>Ver último pedido <KomaIcon name="arrow" size={16} /></button>
  </section>;
}
