import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { homeCollectionTitle, homeDiscover, homeMarketPreview, homeRestaurantHeading, readHomePreferences } from '@koma-b2c/domain/prototype-home-discovery';

const [burger, marmita, guia, fechada] = SYNTHETIC_RESTAURANTS;
const stores = [burger!, marmita!, guia!, fechada!];
const ctx = { city: 'Todas', preferences: [] as string[], minute: 720, exclude: [] as string[] };

describe('Descoberta da Home KÔMI', () => {
  it('isola cidade e evita repetir linhas comerciais', () => {
    const commercial = homeMarketPreview(stores.filter(s => s.city === 'Russas'));
    const exclude = commercial.map(s => s.id);
    const limoeiro = homeMarketPreview(stores.filter(s => s.city === 'Limoeiro do Norte'));
    expect(homeDiscover(stores, { ...ctx, city: 'Limoeiro do Norte', exclude: limoeiro.map(s => s.id) })).toEqual([]);
    expect(homeDiscover(stores, { ...ctx, city: 'Tabuleiro do Norte', exclude })).toEqual([]);
    expect(homeDiscover(stores, { ...ctx, city: 'Russas', exclude })).toEqual([
      expect.objectContaining({ store: guia, status: 'guia', reason: 'Ideia para o almoço' }),
    ]);
  });
  it('forma uma coleção apenas com restaurantes complementares no recorte agregado', () => {
    const market = homeMarketPreview(stores);
    const collection = homeDiscover(stores, { ...ctx, exclude: market.map(s => s.id) });
    expect(market).toEqual([burger, marmita]);
    expect(collection.map(e => e.store)).toEqual([guia, fechada]);
    expect(homeCollectionTitle(collection, 720)).toBe('Hora do almoço');
    expect(homeCollectionTitle(collection, 300)).toBe('Conheça outros restaurantes');
    expect(homeRestaurantHeading('Russas')).toBe('Restaurantes da cidade');
    expect(homeRestaurantHeading('Todas as cidades')).toBe('Restaurantes por cidade');
  });
  it('privilegia o gosto declarado, adapta ao horário sem inferir horário de funcionamento', () => {
    expect(homeDiscover(stores, ctx)[0]?.store).toBe(marmita);
    expect(homeDiscover(stores, { ...ctx, minute: 1150 })[0]?.store).toBe(burger);
    const result = homeDiscover(stores, { ...ctx, preferences: ['Regional'] });
    expect(result[0]).toMatchObject({ store: guia, reason: 'Você gosta de cozinha regional', status: 'guia' });
    expect(new Set(result.slice(0, 3).map(x => x.store.category)).size).toBe(3);
  });
  it('distingue parceiro fechado, não aceita preferências inválidas e mantém resultado determinístico', () => {
    const query = { ...ctx, city: 'Russas', exclude: [guia!.id] };
    expect(homeDiscover(stores, query)[0]?.status).toBe('fechada');
    expect(homeDiscover([...stores].reverse(), ctx)).toEqual(homeDiscover(stores, ctx));
    expect(readHomePreferences(['Regional', 'Regional', 3, 'inválido'], ['Regional'])).toEqual(['Regional']);
  });
});
