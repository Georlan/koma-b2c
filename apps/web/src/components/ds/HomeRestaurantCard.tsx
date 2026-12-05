'use client';

import { useId } from 'react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { MotionGlyph } from './KomiMotion';
import { KomaIcon } from './KomaIcon';
import { RestaurantAvatar } from './RestaurantAvatar';
import { formatMoney } from './formatMoney';

interface RestaurantCardProps {
  restaurant: PrototypeRestaurant;
  saved: boolean;
  showCity?: boolean;
  previewPhotoUrl?: string;
  onToggleSave: () => void;
  onOpen: (source: HTMLButtonElement) => void;
}

export function HomeRestaurantCard({ restaurant, saved, showCity = false, previewPhotoUrl, onToggleSave, onOpen }: RestaurantCardProps) {
  const { status, hasRating, delivery, estimate, feeCents, thumbnailUrl } = getHomeRestaurantRow(restaurant);
  const photoUrl = previewPhotoUrl ?? thumbnailUrl;
  const detailsId = useId();
  const availability = status === 'guia' ? 'No guia · Não aceita pedidos pelo app' : status === 'pedidos' ? 'Aberto' : 'Fechado';
  const pickup = status === 'pedidos' && restaurant.modalities.includes('Retirada');
  const dineIn = status === 'pedidos' && !delivery && !pickup && restaurant.modalities.includes('Salão');
  const deliveryLabel = feeCents === null ? 'Entrega' : feeCents === 0 ? 'Entrega grátis' : `Entrega ${formatMoney(feeCents)}`;

  return (
    <article className="local-restaurant home-list-row" data-availability={status}>
      <RestaurantAvatar photoUrl={photoUrl} warm={restaurant.category === 'Marmitaria'} />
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
            <span>{restaurant.category} · {showCity ? restaurant.city : restaurant.neighborhood}</span>
          </p>
          <p className="home-list-meta home-list-availability">
            <span className={status === 'pedidos' ? 'local-open' : undefined}>{availability}</span>
            {estimate && <span className="koma-num">{estimate}</span>}
            {delivery && <span className="koma-num">{deliveryLabel}</span>}
            {pickup && <span>Retirada</span>}
            {dineIn && <span>Salão</span>}
          </p>
        </div>
      </div>
      <button type="button" className="home-list-open"
        aria-label={`${status === 'guia' ? 'Ver detalhes' : 'Ver cardápio'} de ${restaurant.name}`}
        aria-describedby={detailsId} onClick={event => onOpen(event.currentTarget)} />
      <button type="button" className="local-icon-button home-list-save"
        aria-label={saved ? `Remover ${restaurant.name} de Quero Provar` : `Salvar ${restaurant.name} em Quero Provar`} aria-pressed={saved} onClick={onToggleSave}>
        <MotionGlyph cue={saved ? 'save' : 'remove'} signal={saved}><KomaIcon name="bookmark" size={17} /></MotionGlyph>
      </button>
    </article>
  );
}
