'use client';

import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { KomaEditorialArt, KomaIcon } from './KomaIcon';

interface RestaurantCardProps {
  restaurant: PrototypeRestaurant;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
}

export function RestaurantArt({ restaurant, eager }: { restaurant: PrototypeRestaurant; eager?: boolean }) {
  if (restaurant.heroImageUrl) {
    return <img src={restaurant.heroImageUrl} alt="" loading={eager ? 'eager' : 'lazy'} />;
  }

  const variant = restaurant.category === 'Marmitaria' ? 'marmita' :
    restaurant.category === 'Regional' ? 'regional' : 'restaurant';
  return <KomaEditorialArt variant={variant} />;
}

export function RestaurantCard({ restaurant, saved, onToggleSave, onOpen }: RestaurantCardProps) {
  const ordering = restaurant.isPartner && restaurant.menu.length > 0;

  return (
    <article className="local-restaurant">
      <div className="local-restaurant-art">
        <RestaurantArt restaurant={restaurant} eager={restaurant.id === 'rest-01'} />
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
          {restaurant.verifiedRating !== null && restaurant.verifiedCount > 0 && (
            <span aria-label={`${restaurant.verifiedRating.toLocaleString('pt-BR')} de 5 em avaliações verificadas`}>
              <KomaIcon name="verified" size={15} />
              {restaurant.verifiedRating.toLocaleString('pt-BR')}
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
