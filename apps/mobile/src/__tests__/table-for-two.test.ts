import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { startRound, tableMenu, tableRound, tableView } from '@koma-b2c/domain/table-for-two';

const [brasa, raiz] = SYNTHETIC_RESTAURANTS;
const menu = tableMenu(SYNTHETIC_RESTAURANTS, brasa.city);

test('alterna as cozinhas, mantém a cidade e não anuncia estoque vazio ou loja pausada', () => {
  expect(menu.map(plate => plate.dish.id)).toEqual(['item-01', 'item-03', 'item-02', 'item-04']);
  expect(tableMenu(SYNTHETIC_RESTAURANTS, 'Russas')).toHaveLength(0);
  expect(tableMenu([{ ...brasa, marketplace: { onlineOrdersPaused: true } }, { ...raiz, isOpen: false }], brasa.city)).toEqual([]);
  expect(tableMenu([brasa, brasa], brasa.city)).toHaveLength(3);
  expect(tableMenu([{ ...brasa, menu: [{ ...brasa.menu[0], stock: 0 }] }], brasa.city)).toEqual([]);
});

test('preço inclui acompanhamento obrigatório e exclui configurações inviáveis', () => {
  const lunch = raiz.menu[0];
  const mandatory = { ...lunch, addons: lunch.addons!.map(a => ({ ...a, priceDeltaCents: 310 })) };
  expect(tableMenu([{ ...raiz, menu: [mandatory] }], raiz.city)[0].priceCents).toBe(lunch.priceCents + 310);
  expect(tableMenu([{ ...raiz, menu: [{ ...lunch, addons: [] }] }], raiz.city)).toEqual([]);
});

test('votos são reversíveis e descartados depois do cruzamento', () => {
  const [a, b, c] = menu.map(plate => plate.key);
  const pick = (key: string) => ({ type: 'pick', key } as const);
  const next = { type: 'next' } as const;
  const first = tableRound(startRound, pick(a));
  expect(tableRound(first, pick(a))).toEqual(startRound);
  expect(tableRound(startRound, next)).toEqual(startRound);
  const pass = tableRound(tableRound(first, pick(b)), next);
  expect(tableView(pass, menu)).toMatchObject({ plates: [], picks: [] });
  const second = tableRound(pass, next);
  expect(tableView(second, menu).picks).toEqual([]);
  const result = tableRound(tableRound(tableRound(second, pick(c)), pick(b)), next);
  expect(result).toEqual({ step: 'result', matches: [b] });
  expect(tableRound(result, { type: 'restart' })).toEqual(startRound);
});
