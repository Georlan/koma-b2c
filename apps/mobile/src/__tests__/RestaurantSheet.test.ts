import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { restaurantSheet } from '@koma-b2c/domain/restaurant-sheet';

const base = SYNTHETIC_RESTAURANTS.find(s => s.id === 'rest-01')!;
test('parceiro sem cardápio e lugar editorial não abrem uma aba vazia, mesmo vindo do histórico', () => {
  expect(restaurantSheet({ ...base, menu: [] }, 'Cardápio')).toMatchObject({
    canOrder: false, label: 'Sem cardápio publicado', selected: 'Sobre',
  });
  expect(restaurantSheet({ ...base, isPartner: false }, 'Cardápio')).toMatchObject({
    canOrder: false, label: 'Só no Guia', selected: 'Sobre',
  });
  expect(restaurantSheet({ ...base, isPartner: false }).sections).not.toContain('Cardápio');
});
test('pausar pedidos mantém cardápio consultável sem afirmar que a casa fechou', () => {
  const paused = restaurantSheet({ ...base, marketplace: { onlineOrdersPaused: true } });
  expect(paused).toMatchObject({ canOrder: false, label: 'Pedidos pausados', selected: 'Cardápio' });
  expect(paused.notice).not.toMatch(/fechada/);
  expect(restaurantSheet({ ...base, isOpen: false }).label).toBe('Fechado agora');
  expect(restaurantSheet(base, 'Avaliações')).toMatchObject({ canOrder: true, selected: 'Avaliações' });
});
test('direções exigem endereço confirmado, não só bairro ou cidade', () => {
  expect(restaurantSheet(base).directions).toBeNull();
  expect(restaurantSheet({ ...base, marketplace: { commercialInfo: { confirmedAddress: 'Rua de teste, 2' } } }).directions)
    .toContain('Rua%20de%20teste');
});
