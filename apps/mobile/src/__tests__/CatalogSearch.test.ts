import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { getExploreResults, matchesCatalogFields, normalizeExplore, restaurantMatchesMarket } from '@koma-b2c/domain/prototype-explore';
import { filterRestaurantMenu } from '@koma-b2c/domain/prototype-restaurant-menu';

const limoeiro = SYNTHETIC_RESTAURANTS.filter(store => store.city === 'Limoeiro do Norte');
const russas = SYNTHETIC_RESTAURANTS.filter(store => store.city === 'Russas');
const [brasa] = limoeiro;
const visibility = { collection: 'todas', occasion: null, savedIds: [], visitedIds: [] } as const;

it('normaliza espaços, acentos e maiúsculas e aceita partes em ordem diferente', () => {
  expect(normalizeExplore('  PÁPRI\t   FRIT ')).toBe('papri frit');
  expect(matchesCatalogFields('papri frit', ['Fritas Rústicas com Páprica'])).toBe(true);
  expect(restaurantMatchesMarket(brasa, 'papri frit')).toBe(true);
  expect(restaurantMatchesMarket(brasa, 'smash limonada')).toBe(false);
  expect(filterRestaurantMenu(brasa.menu, 'Todas', 'frango grelhado')).toEqual([]);
  expect(filterRestaurantMenu(brasa.menu, 'Acompanhamentos', 'PÁPRI FRIT').map(item => item.name))
    .toEqual(['Fritas Rústicas com Páprica']);
});

it('distingue resultado de loja, prato, catálogo vazio e cidade fora da consulta', () => {
  const g = (stores: typeof SYNTHETIC_RESTAURANTS, query: string) => getExploreResults(stores, { ...visibility, query });
  expect(g(limoeiro, 'smash brasa').dishes.map(({ item }) => item.name)).toEqual(['Smash Duplo da Casa']);
  expect(g(limoeiro, 'brasa').dishes).toEqual([]);
  expect(g(limoeiro, 'frango').matches.map(store => store.name)).toEqual(['Marmitaria Raiz']);
  expect(g(russas, 'frango').matches).toEqual([]);
  expect(g([], 'frango').dishes).toEqual([]);
  expect(g(russas, 'sertão').matches.map(store => store.name)).toEqual(['Cantina do Sertão']);
});

it('mantém itens de consulta identificados sem confundir ausência de estoque e loja fechada', () => {
  const query = 'porcao';
  expect(getExploreResults(limoeiro, { ...visibility, query }).dishes.map(({ notice }) => notice)).toEqual(['Indisponível']);
  expect(getExploreResults(russas, { ...visibility, query }).dishes.map(({ notice }) => notice)).toEqual(['Restaurante fechado']);
  expect(getExploreResults(russas, { ...visibility, collection: 'pedidos', query }).dishes).toEqual([]);
});
