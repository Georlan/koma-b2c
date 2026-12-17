import { checkPrototypeConfiguration, getPrototypeQuantityLimit, getPrototypeUnitPriceCents, SYNTHETIC_RESTAURANTS, type PrototypeConfiguration } from '@koma-b2c/domain';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import type { Bag } from './useConsumerCart';

// Restore identifiers, never prices, storefront claims or quantities without validation.
export function rebuildBag(id: string, lines: unknown): Bag | null {
  const restaurant = SYNTHETIC_RESTAURANTS.find(s => s.id === id);
  if (!restaurant || getStoreStatus(restaurant) !== 'pedidos' || !Array.isArray(lines) || !lines.length || lines.length > 100) return null;
  const result: Bag = {restaurant, lines: []};
  for (const line of lines) {
    const item = restaurant.menu.find(i => i.id === line?.itemId);
    const c = line?.configuration;
    if (!item || !c || !Array.isArray(c.addonIds) || c.addonIds.some((a:unknown)=>typeof a !== 'string')
      || !Number.isInteger(line.quantity) || line.quantity < 1) return null;
    const configuration: PrototypeConfiguration = {sizeId:c.sizeId, addonIds:[...c.addonIds].sort()};
    if (checkPrototypeConfiguration(item,configuration)) return null;
    const key = JSON.stringify([item.id,configuration.sizeId,configuration.addonIds]);
    const quantityLimit = getPrototypeQuantityLimit(item);
    if (result.lines.some(l=>l.id===key) || result.lines.filter(l=>l.itemId===item.id)
      .reduce((sum,l)=>sum+l.quantity,line.quantity)>quantityLimit) return null;
    const summary = [item.sizes?.find(o=>o.id === configuration.sizeId)?.label,
      ...item.addons?.filter(a=>configuration.addonIds!.includes(a.id)).map(a=>a.label) ?? []].filter(Boolean).join(' · ');
    result.lines.push({id:key,itemId:item.id, name:item.name, quantity:line.quantity, configuration,
      summary,quantityLimit,unitPriceCents:getPrototypeUnitPriceCents(item, configuration)});
  }
  return result;
}
