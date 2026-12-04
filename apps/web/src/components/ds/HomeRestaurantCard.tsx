'use client';

import { useId } from 'react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { KomaIcon } from './KomaIcon';
import { formatMoney } from './formatMoney';

interface RestaurantCardProps {
  restaurant: PrototypeRestaurant;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
}

export function HomeRestaurantCard({ restaurant, saved, onToggleSave, onOpen }: RestaurantCardProps) {
  const { status, hasRating, delivery, estimate, feeCents, thumbnailUrl } = getHomeRestaurantRow(restaurant);
  const detailsId = useId();
  const availability = status === 'guia' ? 'Só no guia' : status === 'pedidos' ? 'Aberto' : 'Fechado';
  const deliveryLabel = feeCents === null ? 'Entrega' : feeCents === 0 ? 'Entrega grátis' : `Entrega ${formatMoney(feeCents)}`;

  return (
    <article className="local-restaurant home-list-row">
      <div aria-hidden="true" className={`local-restaurant-art home-list-art ${restaurant.category === 'Marmitaria' ? 'local-facade-warm' : 'local-facade-mint'}`}>
        {thumbnailUrl ? <img src={thumbnailUrl} alt="" loading="lazy" /> : <KomaIcon name="restaurant" treatment="editorial" size={34} />}
      </div>
      <div className="home-list-copy">
        <h3>{restaurant.name}</h3>
        <div id={detailsId}>
          <p className="home-list-meta">
            {hasRating && restaurant.verifiedRating !== null && (
              <span className="home-list-rating koma-num">
                <KomaIcon name="verified" size={13} />
                {restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })}
                <span className="local-sr-only">de 5 em {restaurant.verifiedCount} avaliações verificadas</span>
              </span>
            )}
            <span>{restaurant.category} · {restaurant.neighborhood}</span>
          </p>
          <p className="home-list-meta home-list-availability">
            <span className={status === 'pedidos' ? 'local-open' : undefined}>{availability}</span>
            {estimate && <span className="koma-num">{estimate}</span>}
            {delivery && <span className="koma-num">{deliveryLabel}</span>}
          </p>
        </div>
      </div>
      <button type="button" className="home-list-open"
        aria-label={`${status === 'guia' ? 'Ver detalhes' : 'Ver cardápio'} de ${restaurant.name}`}
        aria-describedby={detailsId} onClick={onOpen} />
      <button type="button" className="local-icon-button home-list-save"
        aria-label={`Salvar ${restaurant.name} em Quero Provar`} aria-pressed={saved} onClick={onToggleSave}>
        <KomaIcon name="bookmark" size={17} />
      </button>
    </article>
  );
}
