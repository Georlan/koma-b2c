import { buildPrototypeClubHome } from '@koma-b2c/domain/prototype-club-home';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import {
  EMPTY_HOME_PERSONAL, activeDeliveryAddress, homeNotices, usefulHomeRecents, readDeliveryAddress, readHomePersonal, recordRecent, removeDeliveryAddress, saveDeliveryAddress,
} from '@koma-b2c/domain/prototype-home-personal';

test('carrega versões antigas, edita o endereço ativo e limpa a seleção ao remover', () => {
  expect(readHomePersonal(undefined)).toEqual(EMPTY_HOME_PERSONAL);
  const valid = readDeliveryAddress({ id: 'qa', label: ' Casa QA ', city: 'Russas', street: 'Travessa de Teste', number: '12' })!;
  const state = saveDeliveryAddress(EMPTY_HOME_PERSONAL, valid);
  const edited = saveDeliveryAddress(state, { ...valid, number: '16' });
  expect(activeDeliveryAddress(readHomePersonal(edited))).toMatchObject({ label: 'Casa QA', number: '16' });
  expect(edited.addresses).toHaveLength(1);
  expect(activeDeliveryAddress(removeDeliveryAddress(edited, valid.id))).toBeUndefined();
  expect(readDeliveryAddress({ ...valid, city: 'Todas as cidades' })).toBeNull();
});

test('deduplica recentes, limita a seis e recorta por cidade sem simular benefício indisponível', () => {
  expect(recordRecent(['2', '3', '4', '5', '6', '7'], '1')).toEqual(['1', '2', '3', '4', '5', '6']);
  expect(recordRecent(['rest-03', 'rest-01', 'rest-02'], 'rest-02')).toEqual(['rest-02', 'rest-03', 'rest-01']);
  const stores = SYNTHETIC_RESTAURANTS.filter(store => store.city === 'Limoeiro do Norte');
  expect(usefulHomeRecents(stores, ['rest-02', 'rest-03', 'rest-01'], ['rest-01']).map(store => store.id)).toEqual(['rest-02']);
  const offers = buildPrototypeClubHome('Limoeiro do Norte', stores, 'member').benefits;
  expect(buildPrototypeClubHome('Todas', SYNTHETIC_RESTAURANTS, 'member').benefits).toHaveLength(0);
  expect(homeNotices(EMPTY_HOME_PERSONAL, offers)).toHaveLength(0);
  const personal = { ...EMPTY_HOME_PERSONAL, offerNotices: true, readOffers: [offers[0].id] };
  const notices = homeNotices(personal, offers, 'receipt', 'receipt');
  expect(notices.filter(notice => !notice.unread)).toHaveLength(2);
  expect(notices[0]).toMatchObject({ id: 'receipt', unread: false });
});
