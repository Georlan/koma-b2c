'use client';

import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { KomaEditorialArt, KomaIcon } from './KomaIcon';

interface RestaurantCardProps {
  restaurant: PrototypeRestaurant;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
}

export function HomeRestaurantCard({ restaurant, saved, onToggleSave, onOpen }: RestaurantCardProps) {
  const ordering = getStoreStatus(restaurant) !== 'guia';
  const canRate = restaurant.verifiedRating !== null && restaurant.verifiedCount > 0;

  return (
    <article className="local-restaurant">
      <div className={`local-restaurant-art ${restaurant.category === 'Marmitaria' ? 'local-facade-warm' : 'local-facade-mint'}`}>
        <KomaEditorialArt variant="cover" />
        <button
          type="button"
          className="local-icon-button local-save"
          aria-label={`Salvar ${restaurant.name} em Quero Provar`}
          aria-pressed={saved}
          onClick={onToggleSave}
        >
          <KomaIcon name="bookmark" size={19} />
        </button>
      </div>
      <div className="local-restaurant-info">
        <h3>{restaurant.name}</h3>
        <p>{restaurant.category} · {restaurant.neighborhood}</p>
        <div className="local-restaurant-meta koma-num">
          <span className={ordering && restaurant.isOpen ? 'local-open' : undefined}>
            {!ordering ? 'Só no guia' : restaurant.isOpen ? 'Aberto' : 'Fechado'}
          </span>
          {canRate && restaurant.verifiedRating !== null && (
            <span title={`${restaurant.verifiedCount} avaliações verificadas`}>
              <KomaIcon name="verified" size={15} />
              {restaurant.verifiedRating.toLocaleString('pt-BR')} <small aria-hidden="true">({restaurant.verifiedCount})</small>
              <span className="local-sr-only">de 5 em {restaurant.verifiedCount} avaliações verificadas</span>
            </span>
          )}
        </div>
        <button type="button" className="local-text-button local-restaurant-open" onClick={onOpen} aria-label={`${ordering ? 'Ver cardápio' : 'Ver detalhes'} de ${restaurant.name}`}>
          {ordering ? 'Ver cardápio' : 'Ver detalhes'}
          <KomaIcon name="arrow" size={17} />
        </button>
      </div>
    </article>
  );
}
