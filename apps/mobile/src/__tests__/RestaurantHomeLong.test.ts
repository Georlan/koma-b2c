import { RENAISSANCE_CATALOG } from '@koma-b2c/domain/renaissance-catalog';
import { restaurantHome } from '@koma-b2c/domain/restaurant-home';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';

const city = 'Limoeiro do Norte';
const options = { city, minute: 16 * 60, query: '', category: '' };
const local = RENAISSANCE_CATALOG.filter(store => store.city === city);

test('organiza descoberta de agora e do próximo turno sem repetir lojas', () => {
  const { sections } = restaurantHome(RENAISSANCE_CATALOG, options);
  expect(sections.map(section => section.title)).toEqual(expect.arrayContaining(['Abertos agora', 'Hora do lanche', 'Para o jantar']));
  const all = sections.flatMap(section => section.stores);
  expect(all).toHaveLength(local.length);
  expect(new Set(all.map(store => store.id)).size).toBe(all.length);
  expect(sections.find(section => section.title === 'Para o jantar')?.stores.every(store => getStoreStatus(store) === 'guia')).toBe(true);
});

test('separa parceiros que não recebem pedidos agora, sem confundi-los com Guia', () => {
  const orderable = local.find(store => getStoreStatus(store) === 'pedidos')!;
  const paused = { ...orderable, id: 'qa-paused-shop', marketplace: { onlineOrdersPaused: true } };
  const { sections } = restaurantHome([...RENAISSANCE_CATALOG, paused], options);
  expect(sections.find(section => section.title === 'Pedidos indisponíveis agora')?.stores).toEqual([paused]);
  expect(sections.find(section => section.title === 'Abertos agora')?.stores).not.toContain(paused);
});

test('não inventa seções editoriais na busca nem restaurantes em cidade vazia', () => {
  expect(restaurantHome(RENAISSANCE_CATALOG, { ...options, query: 'Luar' }).sections.map(section => section.title)).toEqual(['Resultados']);
  expect(restaurantHome(RENAISSANCE_CATALOG, { ...options, city: 'Cidade vazia', saved: local.map(store => store.id) }).sections).toEqual([]);
});

test('mantém restaurante salvo ou visitado apenas uma vez e não transforma a vitrine em cardápio', () => {
  const orderable = local.find(store => getStoreStatus(store) === 'pedidos')!;
  const guide = local.find(store => getStoreStatus(store) === 'guia')!;
  const { sections } = restaurantHome([...RENAISSANCE_CATALOG, { ...guide }], { ...options, completed: [orderable.id], saved: [orderable.id, guide.id] });
  const all = sections.flatMap(section => section.stores);
  expect(all.filter(store => store.id === orderable.id)).toHaveLength(1);
  expect(all.filter(store => store.id === guide.id)).toHaveLength(1);
  expect(sections.find(section => section.title === 'Peça de novo')?.stores).toContain(orderable);
  expect(sections.find(section => section.title === 'Da sua lista Quero Provar')?.stores).toContain(guide);
});
