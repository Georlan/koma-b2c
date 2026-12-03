'use client';

import { Bookmark, Clock, Star } from 'lucide-react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';

interface RestaurantCardProps {
  restaurant: PrototypeRestaurant;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
}

export function RestaurantCard({ restaurant, saved, onToggleSave, onOpen }: RestaurantCardProps) {
  return (
    <article
      style={{
        background: 'var(--koma-surface-card)',
        border: '1px solid var(--koma-border-subtle)',
        borderRadius: 'var(--koma-radius-lg)',
        boxShadow: 'var(--koma-shadow-card)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ position: 'relative', height: 156, background: 'var(--koma-surface-raised)', flexShrink: 0 }}>
        <img
          src={restaurant.heroImageUrl}
          alt={restaurant.name}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <button
          type="button"
          aria-label={`Salvar ${restaurant.name} em Quero Provar`}
          onClick={onToggleSave}
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: '1px solid var(--koma-border-subtle)',
            background: 'var(--koma-surface-panel)',
            color: saved ? 'var(--koma-action-bg)' : 'var(--koma-text-primary)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.14)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div style={{ padding: 14, display: 'grid', gap: 8, flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <strong style={{ fontSize: 16, color: 'var(--koma-text-primary)' }}>{restaurant.name}</strong>
          {restaurant.verifiedRating && (
            <span
              className="koma-num"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                color: 'var(--koma-warm-accent)',
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              <Star size={13} fill="currentColor" /> {restaurant.verifiedRating}
            </span>
          )}
        </div>

        <div
          className="koma-num"
          style={{ fontSize: 12, color: 'var(--koma-text-muted)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}
        >
          <span>{restaurant.category} · {restaurant.neighborhood} · {restaurant.priceTier}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <Clock size={12} /> {restaurant.hoursLabel}
          </span>
        </div>

        {restaurant.clubOfferLabel && (
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--koma-accent-text)',
              background: 'var(--koma-accent-soft)',
              padding: '5px 9px',
              borderRadius: 8,
            }}
          >
            {restaurant.clubOfferLabel}
          </div>
        )}

        <button
          type="button"
          className="koma-btn-secondary"
          style={{ width: '100%', marginTop: 'auto' }}
          onClick={onOpen}
        >
          {restaurant.menu.length > 0 ? 'Ver cardápio' : 'Ver detalhes'}
        </button>
      </div>
    </article>
  );
}
