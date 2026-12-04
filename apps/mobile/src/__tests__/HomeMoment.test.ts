import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { findPrototypeHomeMoment } from '@koma-b2c/domain/prototype-home-moment';

const stores = SYNTHETIC_RESTAURANTS.filter(({ city }) => city === 'Limoeiro do Norte');
const suggest = (time: string, exclude?: { restaurantId: string; itemId: string }) =>
  findPrototypeHomeMoment(stores, new Date('2026-12-03T' + time + 'Z'), exclude);

test('seleciona almoço e lanche na virada em hora do Ceará', () => {
  expect(suggest('13:59:59')).toBeNull();
  expect(suggest('14:00:00')).toMatchObject({ title: 'Hora do almoço', item: { id: 'item-03' }, priceCents: 2200 });
  expect(suggest('18:00:00')).toMatchObject({ title: 'Uma pausa à tarde', item: { id: 'item-02' }, priceCents: 1600 });
  expect(suggest('21:00:00')).toMatchObject({ title: 'Já decidiu o jantar?', item: { id: 'item-01' } });
});

test('não duplica oferta e não recomenda prato sem estoque ou de loja fechada', () => {
  expect(suggest('21:00:00', { restaurantId: 'rest-01', itemId: 'item-01' })).toBeNull();
  expect(findPrototypeHomeMoment(stores.map((store) => ({ ...store, isOpen: false })), new Date('2026-12-03T15:01:00Z'))).toBeNull();
  const zeroStock = stores.map((store) => ({ ...store, menu: store.menu.map((dish) => ({ ...dish, stock: 0 })) }));
  expect(findPrototypeHomeMoment(zeroStock, new Date('2026-12-03T18:00:00Z'))).toBeNull();
});

test('retira o prato ao encerrar o almoço, antes de virar a faixa da tarde', () => {
  expect(suggest('17:29:59')).toMatchObject({ item: { id: 'item-03' } });
  expect(suggest('17:30:00')).toBeNull();
  expect(suggest('17:45:00')).toBeNull();
  expect(findPrototypeHomeMoment(stores.map((store) => ({ ...store, homeSuggestionEndMinute: undefined })), new Date('2026-12-03T15:00:00Z'))).toBeNull();
});
