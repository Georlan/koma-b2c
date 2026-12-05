'use client';

import type { PrototypeMenuItem } from '@koma-b2c/domain';
import { KomaEditorialArt, KomaIcon } from './KomaIcon';
import { formatMoney } from './formatMoney';

export function DishArt({ item }: { item: PrototypeMenuItem }) {
  if (item.imageUrl) return <img src={item.imageUrl} alt="" loading="lazy" />;
  return <KomaEditorialArt variant={item.category === 'Marmitas' ? 'marmita' : 'restaurant'} />;
}

export function DishCard({ item, restaurantName, onOrder }: {
  item: PrototypeMenuItem;
  restaurantName: string;
  onOrder: () => void;
}) {
  return (
    <div className="local-dish">
      <div className="local-dish-art"><DishArt item={item} /></div>
      <div className="local-dish-copy">
        <h3>{item.name}</h3>
        <p>{restaurantName}</p>
        <strong className="koma-num">{formatMoney(item.priceCents)}</strong>
      </div>
      <button type="button" className="local-icon-button local-dish-action" aria-label={`Pedir ${item.name}`} onClick={onOrder}>
        <KomaIcon name="plus" size={23} />
      </button>
    </div>
  );
}
