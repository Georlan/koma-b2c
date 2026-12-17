import { useMemo, useRef, useState } from 'react';
import {
  PrototypeOrderError, simulateProgress, type PrototypeOrderResult, type SimulationAction, type SimulationState,
} from '@koma-b2c/api-client';
import {
  SYNTHETIC_RESTAURANTS, checkPrototypeConfiguration, getPrototypeQuantityLimit, getPrototypeUnitPriceCents,
  type PrototypeConfiguration, type PrototypeMenuItem, type PrototypeRestaurant,
} from '@koma-b2c/domain';
import { localVisitDate } from '@koma-b2c/domain/prototype-journal';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { qaApi, renaissanceQA } from './gate';

type Receipt = { order: PrototypeOrderResult; phase: SimulationState; date: string };
export type Summary = { restaurantId: string; phase: SimulationState; cents: number; date: string };
export const phaseLabels: Record<SimulationState, string> = {
  pending: 'Aguardando aceite', accepted: 'Em preparo', ready: 'Pronto', out: 'Em entrega',
  complete: 'Concluído', cancelled: 'Cancelado',
};
export function ongoing(state: SimulationState) { return state !== 'complete' && state !== 'cancelled'; }

// Keep request keys out of the UI, local preferences and sharing. A session ends at process restart.
function summaries(input: unknown): Summary[] {
  if (!renaissanceQA || !Array.isArray(input)) return [];
  const result: Summary[] = [];
  for (const row of input.slice(0, 20)) {
    if (!row || typeof row !== 'object') continue;
    const { restaurantId, phase, cents, date } = row;
    if (typeof restaurantId !== 'string' || restaurantId === 'rest-06' || !SYNTHETIC_RESTAURANTS.some(r => r.id === restaurantId && r.isPartner)
      || !Number.isSafeInteger(cents) || cents < 0 || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)
      || typeof phase !== 'string' || !Object.hasOwn(phaseLabels, phase)) continue;
    result.push({ restaurantId, phase: phase as SimulationState, cents, date });
  }
  return result;
}

export function useSimulations(snapshot?: unknown) {
  const [archive, setArchive] = useState(() => summaries(snapshot));
  const keys = useRef(new Map<string, string>());
  const [selected, select] = useState('');
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const history = useMemo(() => renaissanceQA ? summaries([
    ...receipts.slice(0, 20).map(({ order, phase, date }) => ({ restaurantId: order.restaurant_id, phase, date, cents: order.total_cents })),
    ...archive,
  ]) : undefined, [archive, receipts]);
  const [warnings, warn] = useState<Record<string, string>>({});
  const [moving, setMoving] = useState(false);
  const lock = useRef(false);
  function record(order: PrototypeOrderResult, key: string) {
    if (!renaissanceQA || keys.current.has(order.order_id)) return;
    keys.current.set(order.order_id, key);
    select(order.order_id);
    const date = localVisitDate();
    setReceipts(previous => [{ order, phase: 'pending', date }, ...previous]);
  }
  function clear() {
    keys.current.clear();
    select('');
    setArchive([]);
    setReceipts([]);
    warn({});
  }
  async function request(receipt: Receipt, action: SimulationAction) {
    const id = receipt.order.order_id;
    const key = keys.current.get(id);
    if (!renaissanceQA || !key || lock.current || (warnings[id] && action !== 'refresh')) return;
    lock.current = true;
    setMoving(true);
    try {
      const phase = await simulateProgress(qaApi, id, key, receipt.phase, action);
      if (keys.current.has(id)) {
        setReceipts(all => all.map(item => item.order.order_id === id ? { ...item, phase } : item));
        warn(previous => ({ ...previous, [id]: '' }));
      }
    } catch (error) {
      if (keys.current.has(id)) warn(previous => ({ ...previous, [id]: error instanceof PrototypeOrderError && error.status === 409
        ? 'O andamento mudou. Atualize antes de repetir.'
        : 'Sem resposta. Atualize antes de repetir.' }));
    } finally {
      setMoving(false);
      lock.current = false;
    }
  }
  return { receipts, archive, history, selected, select, record, clear, request, moving, warnings };
}

// Re-price the complete order against the current synthetic menu. Do not partially replace a bag.
export function restoreOrder(store: PrototypeRestaurant, order: PrototypeOrderResult) {
  if (getStoreStatus(store) !== 'pedidos' || store.id !== order.restaurant_id || !order.lines?.length) return null;
  const counts = new Map<string, number>();
  const lines: { id: string; item: PrototypeMenuItem; configuration: PrototypeConfiguration; quantity: number; unitPriceCents: number }[] = [];
  for (const original of order.lines) {
    const item = store.menu.find(dish => dish.id === original.item_id);
    if (!item || !Number.isInteger(original.quantity) || original.quantity < 1 || !Array.isArray(original.addon_ids)) return null;
    const amount = (counts.get(item.id) ?? 0) + original.quantity;
    if (amount > getPrototypeQuantityLimit(item)) return null;
    counts.set(item.id, amount);
    const configuration = { sizeId: original.size_id ?? undefined, addonIds: [...original.addon_ids].sort() };
    if (checkPrototypeConfiguration(item, configuration)) return null;
    const id = JSON.stringify([item.id, configuration.sizeId, configuration.addonIds]);
    const existing = lines.find(line => line.id === id);
    if (existing) existing.quantity += original.quantity;
    else lines.push({ id, item, configuration, quantity: original.quantity, unitPriceCents: getPrototypeUnitPriceCents(item, configuration) });
  }
  return { restaurant: store, lines };
}
