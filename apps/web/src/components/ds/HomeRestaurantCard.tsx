'use client';

import { useId } from 'react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { KomiSymbolGlyph, useConfirmedSymbolFeedback } from './KomiSymbol';
import { KomaIcon } from './KomaIcon';
import { RestaurantAvatar } from './RestaurantAvatar';
import { formatMoney } from './formatMoney';
import { RestaurantAvailability } from './RestaurantAvailability';

interface RestaurantCardProps {
  restaurant: PrototypeRestaurant;
  saved: boolean;
  showCity?: boolean;
  showCatalogModalities?: boolean;
  previewPhotoUrl?: string;
  onToggleSave: () => boolean | void;
  onOpen: (source: HTMLButtonElement) => void;
}

export function HomeRestaurantCard({ restaurant, saved, showCity = false, showCatalogModalities = false, previewPhotoUrl, onToggleSave, onOpen }: RestaurantCardProps) {
  const saveFeedback = useConfirmedSymbolFeedback(onToggleSave);
  const { status, availability, stateLabel, stateDetail, hasRating, delivery, pickup, dineIn, estimate, feeCents, thumbnailUrl } = getHomeRestaurantRow(restaurant);
  const photoUrl = previewPhotoUrl ?? thumbnailUrl;
  const detailsId = useId();
  const showModalities = status === 'pedidos' || showCatalogModalities;
  const deliveryLabel = feeCents === null ? 'Entrega' : feeCents === 0 ? 'Entrega grátis' : `Entrega ${formatMoney(feeCents)}`;

  return (
    <article className="local-restaurant home-list-row" data-availability={availability}>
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
            <RestaurantAvailability state={availability} label={showCatalogModalities && availability === 'guia' && !restaurant.isPartner ? 'Só no guia' : stateLabel} />
            {stateDetail && <span>{stateDetail}</span>}
            {estimate && <span className="koma-num">{estimate}</span>}
            {showModalities && delivery && <span className="koma-num">{deliveryLabel}</span>}
            {showModalities && pickup && <span>Retirada</span>}
            {showModalities && dineIn && <span>Salão</span>}
          </p>
        </div>
      </div>
      <button type="button" className="home-list-open"
        aria-label={`${status === 'guia' ? 'Ver detalhes' : 'Ver cardápio'} de ${restaurant.name}`}
        aria-describedby={detailsId} onClick={event => onOpen(event.currentTarget)} />
      <button type="button" className="local-icon-button home-list-save"
        aria-label={saved ? `Remover ${restaurant.name} de Quero Provar` : `Salvar ${restaurant.name} em Quero Provar`} aria-pressed={saved} onClick={saveFeedback.trigger}>
        <KomiSymbolGlyph name={saved ? 'guardar' : 'desmarcar'} signal={saveFeedback.signal} size={20} className="home-list-save-mark" detail="var(--koma-accent-soft)" />
      </button>
    </article>
  );
}
