import { useRef, useState } from 'react';
import {
  PrototypeOrderError, simulateProgress, type PrototypeOrderResult, type SimulationAction, type SimulationState,
} from '@koma-b2c/api-client';
import {
  checkPrototypeConfiguration, getPrototypeQuantityLimit, getPrototypeUnitPriceCents,
  type PrototypeConfiguration, type PrototypeMenuItem, type PrototypeRestaurant,
} from '@koma-b2c/domain';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { qaApi, renaissanceQA } from './gate';

type Receipt = { order: PrototypeOrderResult; phase: SimulationState };
export const phaseLabels: Record<SimulationState, string> = {
  pending: 'Aguardando aceite', accepted: 'Em preparo', ready: 'Pronto', out: 'Em entrega',
  complete: 'Concluído', cancelled: 'Cancelado',
};
export function ongoing(state: SimulationState) { return state !== 'complete' && state !== 'cancelled'; }

// Keep request keys out of the UI, local preferences and sharing. A session ends at process restart.
export function useSimulations() {
  const keys = useRef(new Map<string, string>());
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [warning, warn] = useState('');
  const [moving, setMoving] = useState(false);
  const lock = useRef(false);
  function record(order: PrototypeOrderResult, key: string) {
    if (!renaissanceQA || keys.current.has(order.order_id)) return;
    keys.current.set(order.order_id, key);
    setReceipts(previous => [{ order, phase: 'pending' }, ...previous]);
  }
  function clear() {
    keys.current.clear();
    setReceipts([]);
    warn('');
  }
  async function request(receipt: Receipt, action: SimulationAction) {
    const id = receipt.order.order_id;
    const key = keys.current.get(id);
    if (!renaissanceQA || !key || lock.current) return;
    lock.current = true;
    setMoving(true);
    warn('');
    try {
      const phase = await simulateProgress(qaApi, id, key, receipt.phase, action);
      if (keys.current.has(id)) setReceipts(all => all.map(item => item.order.order_id === id ? { ...item, phase } : item));
    } catch (error) {
      if (keys.current.has(id)) warn(error instanceof PrototypeOrderError && error.status === 409
        ? 'O andamento mudou. Atualize o pedido antes de tentar de novo.'
        : 'Sem resposta da simulação. Atualize antes de repetir a ação.');
    } finally {
      setMoving(false);
      lock.current = false;
    }
  }
  return { receipts, record, clear, request, moving, warning };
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
