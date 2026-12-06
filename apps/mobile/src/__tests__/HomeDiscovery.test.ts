import { SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from '@koma-b2c/domain';
import { homeDiscover, homeMarketPreview, homeRestaurantHeading, readHomePreferences } from '@koma-b2c/domain/prototype-home-discovery';

const [burger, marmita, guia, fechada] = SYNTHETIC_RESTAURANTS;
const stores = SYNTHETIC_RESTAURANTS;
const ctx = { city: 'Todas', preferences: [] as string[], minute: 720, exclude: [] as string[] };
const mock = (patch: Partial<PrototypeRestaurant>): PrototypeRestaurant => ({ ...burger!, ...patch });

describe('Descoberta da Home KÔMI', () => {
  it.each([
    [420, 'Cafeteria', 'Para começar o dia'],
    [660, 'Marmitaria', 'Almoço agora'],
    [900, 'Doceria', 'Hora do lanche'],
    [1080, 'Pizzaria', 'Para o jantar'],
  ])('seleciona uma ocasião no limite inicial da janela (%s)', (minute, category, title) => {
    expect(homeDiscover([mock({ category, homeSuggestionEndMinute: undefined })], { ...ctx, minute })).toMatchObject({ title, items: [{ status: 'pedidos' }] });
  });

  it('não corta lista comercial nem duplica lojas; cidade vazia ou sem sinal não cria seção', () => {
    const market = homeMarketPreview(stores);
    expect(market).toEqual([burger, marmita, fechada]);
    const options = { ...ctx, exclude: market.map(s => s.id), saved: [guia!.id] };
    expect(homeDiscover(stores, { ...options, city: 'Tabuleiro do Norte' })).toBeNull();
    expect(homeDiscover(stores, { ...options, city: 'Limoeiro do Norte' })).toBeNull();
    expect(homeDiscover(stores, { ...options, city: 'Russas', saved: [] })).toMatchObject({
      title: 'Para o almoço', items: [{ store: guia, status: 'guia', reason: 'Ideia para o almoço' }],
    });
    expect(homeDiscover(stores, { ...options, city: 'Russas', minute: 420, saved: [] })).toBeNull();
    expect(homeMarketPreview([...stores, mock({ id: 'extra' })])).toHaveLength(4);
    expect(homeRestaurantHeading('Todas as cidades')).toBe('Restaurantes por cidade');
  });

  it('não oferece almoço imediato para fechado, pausado, sem menu, só Guia ou após o corte', () => {
    const base = mock({ category: 'Marmitaria', homeSuggestionEndMinute: undefined });
    const unavailable = [fechada!, { ...base, marketplace: { ...base.marketplace, onlineOrdersPaused: true } }, { ...base, homeSuggestionEndMinute: 700 }];
    for (const store of unavailable) expect(homeDiscover([store], ctx)).toBeNull();
    for (const store of [guia!, { ...base, menu: [] }]) {
      expect(homeDiscover([store], ctx)).toMatchObject({ title: 'Para o almoço', items: [{ status: 'guia' }] });
    }
    expect(homeDiscover([guia!, base], ctx)).toMatchObject({ title: 'Almoço agora', items: [{ store: base, status: 'pedidos' }] });
  });

  it('usa salvos da mesma cidade e preferências explícitas sem deduzir afinidade', () => {
    const options = { ...ctx, minute: 420, city: 'Russas' };
    expect(homeDiscover(stores, { ...options, saved: [burger!.id, guia!.id] })).toMatchObject({
      title: 'Da sua lista Quero Provar', items: [{ store: guia, reason: 'Salvo em Quero Provar' }],
    });
    expect(homeDiscover(stores, { ...options, preferences: ['Regional'] })).toMatchObject({
      title: 'Para o seu gosto', items: [{ store: guia, reason: 'Você gosta de cozinha regional' }],
    });
    expect(homeDiscover(stores, { ...options, preferences: ['Cafeteria'] })).toBeNull();
    expect(readHomePreferences(['Regional', 'Regional', 3, 'inválido'], ['Regional'])).toEqual(['Regional']);
  });

  it('limita a duas, privilegia diversidade e ordena empates de modo estável', () => {
    const set = [
      mock({ id: 'a', name: 'A', category: 'Regional', homeSuggestionEndMinute: undefined }),
      mock({ id: 'b', name: 'B', category: 'Regional', homeSuggestionEndMinute: undefined }),
      mock({ id: 'c', name: 'C', category: 'Marmitaria', homeSuggestionEndMinute: undefined }),
    ];
    const options = { ...ctx, preferences: ['Regional'] };
    expect(homeDiscover(set, options)?.items.map(x => x.store.id)).toEqual(['a', 'c']);
    expect(homeDiscover([...set].reverse(), options)).toEqual(homeDiscover(set, options));
  });
});
