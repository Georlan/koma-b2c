import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { filterRestaurantMenu, menuCategories, restaurantCommercialInfo } from '@koma-b2c/domain/prototype-restaurant-menu';

const restaurant = SYNTHETIC_RESTAURANTS[0];

test('search only matches this restaurant, respects category, and handles an empty result', () => {
  expect(filterRestaurantMenu(restaurant.menu, 'Todas', 'LIMONADA').map(item => item.id)).toEqual(['item-04']);
  expect(filterRestaurantMenu(restaurant.menu, 'Burgers', 'limonada')).toEqual([]);
  expect(menuCategories(filterRestaurantMenu(restaurant.menu, 'Todas', 'ZZZ'))).toEqual([]);
});

test('the presentation never invents commercial details', () => {
  expect(restaurantCommercialInfo(restaurant)).toMatchObject({ hours: [], address: null, minimumCents: null, conditions: [] });
  expect(restaurantCommercialInfo({...restaurant, isPartner: false })).toMatchObject({ modalities: [] });
  expect(restaurantCommercialInfo({...restaurant, marketplace: { commercialInfo: {
    confirmedAddress: 'Rua de Exemplo, 100', weeklyHours: [{day: 'Segunda', summary: '11h–14h'}],
    minimumOrderCents: 3500, conditions: ['Retirada pelo balcão'],
  }}})).toMatchObject({ address: 'Rua de Exemplo, 100', minimumCents: 3500, conditions: ['Retirada pelo balcão'] });
});
