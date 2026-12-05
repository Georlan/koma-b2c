import type { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import type { JourneyPalette } from './NativeJourney';

export function restaurantStateInk(
  availability: ReturnType<typeof getHomeRestaurantRow>['availability'],
  palette: JourneyPalette,
) {
  return availability === 'pedidos' ? palette.orderOpen
    : availability === 'fechada' ? palette.orderClosed
      : availability === 'indisponivel' ? palette.orderPaused : palette.textMuted;
}
