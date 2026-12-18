import type { PrototypeRestaurant } from './index';
import { getStoreStatus } from './prototype-explore';
import { restaurantCommercialInfo } from './prototype-restaurant-menu';

export const restaurantSections = ['Cardápio', 'Conteúdo', 'Avaliações', 'Sobre'] as const;
export type RestaurantSection = typeof restaurantSections[number];

export function restaurantSheet(store: PrototypeRestaurant, remembered?: unknown) {
  const status = getStoreStatus(store);
  const sections = restaurantSections.filter(section => section !== 'Cardápio' || status !== 'guia');
  const selected = sections.find(section => section === remembered) ?? (status === 'guia' ? 'Sobre' : 'Cardápio');
  const address = restaurantCommercialInfo(store).address;
  const directions = address
    ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address + ', ' + store.city)
    : null;
  const notice = status !== 'fechada' ? null : store.marketplace?.onlineOrdersPaused
    ? 'Os pedidos online estão pausados. Você ainda pode consultar o cardápio.'
    : 'A casa está fechada agora. Você ainda pode consultar o cardápio.';
  const label = status === 'pedidos' ? 'Aceita pedidos'
    : status === 'guia' ? store.isPartner ? 'Sem cardápio publicado' : 'Só no Guia'
    : store.marketplace?.onlineOrdersPaused ? 'Pedidos pausados' : 'Fechado agora';
  return { sections, selected, notice, label, directions, canOrder: status === 'pedidos', hasMenu: status !== 'guia' };
}
