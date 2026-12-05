import { SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from '@koma-b2c/domain';
import {
  EMPTY_GUIDE_FILTERS, countGuideFilters, getAppliedGuideFilters, removeAppliedGuideFilter, getExploreResults, getGuideFilterOptions, getGuideQuickCollection,
  guideFiltersFromCollection, isCatalogStoreOpen, withGuideQuickCollection, type GuideFilters,
} from '@koma-b2c/domain/prototype-explore';
import { matchesHomeFilters } from '@koma-b2c/domain/prototype-home-filters';

const prototype = SYNTHETIC_RESTAURANTS[0];
const delivery = { ...prototype, id: 'qa-delivery', name: 'Zeta', category: 'Hamburgueria', isPartner: true, isOpen: true,
  modalities: ['Delivery'], verifiedRating: 4.5, verifiedCount: 3 } satisfies PrototypeRestaurant;
const paused = { ...delivery, id: 'qa-paused', name: 'Água', category: 'Marmitaria', modalities: ['Retirada'],
  marketplace: { onlineOrdersPaused: true }, verifiedRating: 4.8 } satisfies PrototypeRestaurant;
const guide = { ...delivery, id: 'qa-guide', name: 'Abadia', isPartner: false, verifiedRating: 5, verifiedCount: 0 };
const closed = { ...delivery, id: 'qa-closed', name: 'Casa', category: 'Regional', isOpen: false, verifiedRating: null };
const stores = [delivery, closed, guide, paused];
const ids = (values: readonly PrototypeRestaurant[]) => values.map(store => store.id);
const input = { query: '', collection: 'todas', occasion: null, savedIds: ids([delivery, paused, closed]), visitedIds: ids([guide]) } as const;

it('combina categorias e modalidades por OU, e grupos por E, sem aplicar modalidade de loja só no Guia', () => {
  const advanced: GuideFilters = { ...EMPTY_GUIDE_FILTERS, categories: ['Hamburgueria', 'Marmitaria'],
    modalities: ['Delivery', 'Retirada'], personal: 'saved', availability: 'open' };
  expect(ids(getExploreResults(stores, { ...input, advanced }).matches)).toEqual(ids([delivery, paused]));
  expect(ids(getExploreResults(stores, { ...input, advanced: { ...advanced, availability: 'orderable' } }).matches)).toEqual(ids([delivery]));
  expect(ids(getExploreResults(stores, { ...input, advanced: { ...advanced, availability: 'all', personal: 'all' } }).matches))
    .toEqual(ids([delivery, paused]));
  expect(getExploreResults(stores, { ...input, advanced: { ...advanced, availability: 'orderable', personal: 'visited' } }).matches)
    .toEqual([]);
});

it('preserva a busca de pratos e aplica os mesmos filtros do estabelecimento aos resultados', () => {
  const query = prototype.menu[0].name;
  const advanced: GuideFilters = { ...EMPTY_GUIDE_FILTERS, availability: 'open', sort: 'name' };
  const results = getExploreResults(stores, { ...input, query, advanced });
  expect(ids(results.matches)).toEqual(ids([paused, delivery]));
  expect(results.dishes.map(({ restaurant }) => restaurant.id)).toEqual(ids([paused, delivery]));
  expect(results.dishes[0].notice).toBe('Pedidos pausados');
});

it('ordena o nome do resultado ativo, inclusive pratos de lojas em ordem diferente', () => {
  const item = prototype.menu[0];
  const a = { ...paused, menu: [{ ...item, name: 'Prato Zeta' }, { ...item, name: 'Prato Gama' }] };
  const z = { ...delivery, menu: [{ ...item, name: 'Prato Âmbar' }] };
  const results = getExploreResults([z, a], {
    ...input, query: 'prato', advanced: { ...EMPTY_GUIDE_FILTERS, sort: 'name' },
  });
  expect(ids(results.matches)).toEqual(ids([a, z]));
  expect(results.dishes.map(({ item: dish }) => dish.name)).toEqual(['Prato Âmbar', 'Prato Gama', 'Prato Zeta']);
});

it('ordena somente por nota verificada, deixando inválidas ou ausentes no fim', () => {
  const advanced = { ...EMPTY_GUIDE_FILTERS, sort: 'rating' } as const;
  expect(ids(getExploreResults(stores, { ...input, advanced }).matches)).toEqual(ids([paused, delivery, guide, closed]));
  const invalid = { ...delivery, id: 'qa-invalid', name: 'Beta', verifiedRating: 9.8 };
  expect(getGuideFilterOptions([invalid, guide, closed], [], []).canSortByRating).toBe(false);
  expect(getGuideFilterOptions([delivery], [], []).canSortByRating).toBe(true);
});

it('deriva as opções observadas no catálogo da cidade, sem depender do subconjunto filtrado', () => {
  expect(getGuideFilterOptions([], input.savedIds, input.visitedIds)).toEqual({
    categories: [], modalities: [], canSortByRating: false, availability: ['all'], personal: ['all'],
  });
  expect(getGuideFilterOptions([guide], input.savedIds, input.visitedIds)).toEqual({
    categories: ['Hamburgueria'], modalities: [], canSortByRating: false, availability: ['all', 'guide'], personal: ['all', 'visited'],
  });
  expect(getGuideFilterOptions(stores, input.savedIds, input.visitedIds)).toEqual({
    categories: ['Hamburgueria', 'Marmitaria', 'Regional'], modalities: ['Delivery', 'Retirada'], canSortByRating: true,
    availability: ['all', 'open', 'orderable', 'guide'], personal: ['all', 'saved', 'visited'],
  });
});

it('atalhos refletem os filtros aplicados, editam o próprio grupo e não apagam os demais', () => {
  const fromSaved = guideFiltersFromCollection('salvas');
  const base = { ...fromSaved, categories: ['Marmitaria'] };
  const combined = withGuideQuickCollection(base, 'pedidos');
  expect(getGuideQuickCollection(combined)).toBe('salvas');
  expect(countGuideFilters(combined)).toBe(3);
  expect(withGuideQuickCollection(combined, 'salvas')).toEqual({ ...combined, personal: 'all' });
  expect(getGuideQuickCollection(withGuideQuickCollection(combined, 'salvas'))).toBe('pedidos');
  expect(withGuideQuickCollection(combined, 'todas')).toEqual({ ...EMPTY_GUIDE_FILTERS, categories: ['Marmitaria'] });
  expect(ids(getExploreResults(stores, { ...input, collection: 'pedidos' }).matches)).toEqual(ids([delivery]));
});

it('Home mantém todas as modalidades selecionadas e distingue loja aberta de pedidos liberados', () => {
  expect(matchesHomeFilters(paused, ['abertos', 'retirada'])).toBe(true);
  expect(matchesHomeFilters(paused, ['retirada', 'entrega'])).toBe(false);
  expect(matchesHomeFilters(guide, ['entrega'])).toBe(false);
  expect(isCatalogStoreOpen(guide)).toBe(false);
  expect(isCatalogStoreOpen({ ...delivery, menu: [] })).toBe(false);
  expect(isCatalogStoreOpen(closed)).toBe(false);
});


it('expõe somente seleções efetivas e retira só a escolhida', () => {
  const filters: GuideFilters = { sort: 'rating', availability: 'open', personal: 'saved',
    categories: ['Regional', 'Regional', 'Cafeteria'], modalities: ['Delivery', 'Retirada'] };
  expect(getAppliedGuideFilters(EMPTY_GUIDE_FILTERS)).toEqual([]);
  const active = getAppliedGuideFilters(filters);
  expect(active).toHaveLength(countGuideFilters(filters));
  expect(active.map(({ label }) => label)).toEqual(['Avaliação verificada', 'Cozinha regional', 'Cafeterias',
    'Aberto no momento', 'Entrega', 'Retirada', 'Quero Provar']);
  expect(removeAppliedGuideFilter(filters, 'categories:Regional')).toEqual({ ...filters, categories: ['Cafeteria'] });
  expect(removeAppliedGuideFilter(filters, 'modalities:Delivery')).toEqual({ ...filters, modalities: ['Retirada'] });
  expect(removeAppliedGuideFilter(filters, 'availability')).toEqual({ ...filters, availability: 'all' });
  expect(removeAppliedGuideFilter(filters, 'personal')).toEqual({ ...filters, personal: 'all' });
  expect(removeAppliedGuideFilter(filters, 'sort')).toEqual({ ...filters, sort: 'relevance' });
  expect(removeAppliedGuideFilter(filters, 'desconhecido')).toBe(filters);
});
