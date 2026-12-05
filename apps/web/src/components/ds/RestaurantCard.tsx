'use client';

import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { KomiSymbolGlyph, useConfirmedSymbolFeedback } from './KomiSymbol';
import { RestaurantAvailability } from './RestaurantAvailability';
import { KomaEditorialArt, KomaIcon } from './KomaIcon';

interface RestaurantCardProps {
  restaurant: PrototypeRestaurant;
  saved: boolean;
  variant?: 'market' | 'guide';
  onToggleSave: () => boolean | void;
  onOpen: (source: HTMLButtonElement) => void;
}

export function RestaurantArt({ restaurant, eager }: { restaurant: PrototypeRestaurant; eager?: boolean }) {
  if (restaurant.heroImageUrl) {
    return <img src={restaurant.heroImageUrl} alt="" loading={eager ? 'eager' : 'lazy'} />;
  }
  return <KomaEditorialArt variant="restaurant" />;
}

export function RestaurantCard({ restaurant, saved, variant = 'market', onToggleSave, onOpen }: RestaurantCardProps) {
  const saveFeedback = useConfirmedSymbolFeedback(onToggleSave);
  const { status, availability, stateLabel, hasRating } = getHomeRestaurantRow(restaurant);

  return (
    <article className={`local-restaurant local-restaurant--${variant}`}>
      <div className="local-restaurant-art" aria-hidden="true">
        <RestaurantArt restaurant={restaurant} eager={restaurant.id === 'rest-01'} />
      </div>
      <button type="button" className="local-icon-button local-save"
        aria-label={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} ${saved ? 'de' : 'em'} Quero Provar`} aria-pressed={saved} onClick={saveFeedback.trigger}>
        <KomiSymbolGlyph name={saved ? 'guardar' : 'desmarcar'} signal={saveFeedback.signal} size={19} detail="var(--koma-accent-soft)" />
      </button>
      <div className="local-restaurant-info">
        <h3>{restaurant.name}</h3>
        <p>{restaurant.category} · {restaurant.neighborhood}</p>
        <div className="local-restaurant-meta koma-num">
          <RestaurantAvailability state={availability}
            label={availability === 'guia' && !restaurant.isPartner ? 'Só no guia' : stateLabel} />
          {hasRating && restaurant.verifiedRating !== null && (
            <span title={`${restaurant.verifiedCount} avaliações verificadas`}>
              <KomaIcon name="verified" size={15} />
              {restaurant.verifiedRating.toLocaleString('pt-BR')} <small aria-hidden="true">({restaurant.verifiedCount})</small>
              <span className="local-sr-only">de 5 em {restaurant.verifiedCount} avaliações verificadas</span>
            </span>
          )}
        </div>
        <button type="button" className="local-text-button local-restaurant-open" onClick={event => onOpen(event.currentTarget)} aria-label={`${status === 'guia' ? 'Ver detalhes' : 'Ver cardápio'} de ${restaurant.name}`}>
          {status === 'guia' ? 'Ver detalhes' : 'Ver cardápio'}
          <KomaIcon name="arrow" size={16} />
        </button>
      </div>
    </article>
  );
}
