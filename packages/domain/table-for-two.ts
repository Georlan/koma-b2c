import { getPrototypeMenuPriceFrom, getPrototypeQuantityLimit, type PrototypeRestaurant } from './index';
import { getStoreStatus } from './prototype-explore';

/** Give each kitchen a place at the table before taking a second dish from one. */
export function tableMenu(catalog: PrototypeRestaurant[], city: string) {
  const seen = new Set<string>();
  const kitchens = catalog.filter(store => store.city === city && getStoreStatus(store) === 'pedidos');
  const rows = kitchens.map(store => store.menu.flatMap(dish => {
    const key = JSON.stringify([store.id, dish.id]);
    if (seen.has(key) || getPrototypeQuantityLimit(dish) < 1) return [];
    const { priceCents, adjustable } = getPrototypeMenuPriceFrom(dish);
    if (priceCents === null) return [];
    seen.add(key);
    return [{ key, store, dish, priceCents, adjustable }];
  }));
  return [0, 1, 2, 3].flatMap(i => rows.flatMap(row => row[i] ? [row[i]] : [])).slice(0, 4);
}

export type Plate = ReturnType<typeof tableMenu>[number];
type Round =
  | { step: 'first'; picks: string[] }
  | { step: 'pass'; first: string[] }
  | { step: 'second'; first: string[]; picks: string[] }
  | { step: 'result'; matches: string[] };
type Move = { type: 'pick'; key: string } | { type: 'next' | 'restart' };
export const startRound: Round = { step: 'first', picks: [] };

/** Session only. The handoff has no visible picks and the result drops both ballots. */
export function tableRound(round: Round, move: Move): Round {
  if (move.type === 'restart') return startRound;
  if (round.step === 'result') return round;
  if (round.step === 'pass') return move.type === 'next'
    ? { step: 'second', first: round.first, picks: [] } : round;
  if (move.type === 'pick') {
    const picks = round.picks.includes(move.key)
      ? round.picks.filter(id => id !== move.key) : [...round.picks, move.key];
    return { ...round, picks };
  }
  if (!round.picks.length) return round;
  if (round.step === 'first') return { step: 'pass', first: round.picks };
  return { step: 'result', matches: round.picks.filter(key => round.first.includes(key)) };
}

export function tableView(round: Round, menu: Plate[]) {
  const result = round.step === 'result';
  const pass = round.step === 'pass';
  const second = round.step === 'second';
  const plates = result ? menu.filter(plate => round.matches.includes(plate.key)) : pass ? [] : menu;
  const picks = 'picks' in round ? round.picks : [];
  const title = result ? (plates.length ? 'Deu liga!' : 'Gostos diferentes')
    : pass ? 'Passe o celular' : 'O que você topa?';
  const caption = result ? (plates.length ? 'Vocês dois escolheram' : 'Nenhum prato em comum desta vez.')
    : pass ? 'As escolhas da primeira pessoa estão escondidas.' : 'Marque um ou mais pratos.';
  const action = result ? 'Jogar de novo' : pass ? 'É minha vez' : second ? 'Ver resultado' : 'Terminei';
  return { plates, picks, pass, result, second, title, caption, action };
}
