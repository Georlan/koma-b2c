'use client';

import { rebuildBag } from './cartDraft';
import { useRef, useState, useEffect } from 'react';
import { PrototypeOrderError, simulatePrototypeOrder, type PrototypeOrderResult } from '@koma-b2c/api-client';
import {
  checkPrototypeConfiguration, getPrototypeQuantityLimit, getPrototypeUnitPriceCents, type PrototypeFulfillmentModality,
  type PrototypeRestaurant, type PrototypeMenuItem,
} from '@koma-b2c/domain';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import type { ConfiguredDish } from '@/components/ds/DishDetail';

const apiBase = process.env.NEXT_PUBLIC_B2C_API_URL || 'http://127.0.0.1:8000';

interface CartLine extends ConfiguredDish {
  id: string;
  name: string;
  unitPriceCents: number;
  quantityLimit: number;
  summary: string;
}

export interface Bag {
  restaurant: PrototypeRestaurant;
  lines: CartLine[];
}

export const deliveryModes = {
  Delivery: 'delivery',
  Retirada: 'retirada',
  Salão: 'presencial',
} as const;

const checkoutErrors: Record<string, string> = {
  MIXED_RESTAURANTS: 'Escolha itens de um único restaurante para continuar.',
  STORE_CLOSED: 'O restaurante fechou. Sua sacola continua salva.',
  OUT_OF_STOCK: 'A quantidade ou algum item ficou indisponível. Revise a sacola.',
  CONFIGURATION_REQUIRED: 'Falta uma escolha obrigatória. Remova esse item e configure-o novamente.',
  INVALID_CONFIGURATION: 'Uma opção mudou. Remova esse item e configure-o novamente.',
  FULFILLMENT_UNAVAILABLE: 'Esta modalidade ficou indisponível. Escolha outra para continuar.',
};

function countItem(lines: CartLine[], itemId: string) {
  return lines.reduce((total, line) => line.itemId === itemId ? total + line.quantity : total, 0);
}

function makeLine(item: PrototypeMenuItem, data: ConfiguredDish, quantityLimit: number): CartLine {
  const configuration = {
    sizeId: data.configuration.sizeId,
    addonIds: [...(data.configuration.addonIds ?? [])].sort(),
  };
  const id = JSON.stringify([data.itemId, configuration.sizeId, configuration.addonIds]);
  const summary = [
    item.sizes?.find((size) => size.id === configuration.sizeId)?.label,
    ...(item.addons ?? []).filter((addon) => configuration.addonIds.includes(addon.id)).map((addon) => addon.label),
  ].filter(Boolean).join(' · ');
  return {
    ...data, id, configuration, name: item.name, summary, quantityLimit,
    unitPriceCents: getPrototypeUnitPriceCents(item, configuration),
  };
}

export function useConsumerCart(notify: (message: string) => void, draftKey?: string, orderApi = apiBase) {
  const [bag, setBag] = useState<Bag | null>(null);
  const bagRef = useRef<Bag | null>(null);
  // A single reversible local deletion; never restore over a newer bag or submitted order.
  const [removedName, setRemovedName] = useState<string | null>(null);
  const removal = useRef<{ before: Bag; after: Bag | null; mode: PrototypeFulfillmentModality } | null>(null);
  function clearRemoval() { removal.current = null; setRemovedName(null); }
  const [replacement, setReplacement] = useState<Bag | null>(null);
  const [pulse, setPulse] = useState(0);
  const [modality, setModality] = useState<PrototypeFulfillmentModality>('delivery');
  const [order, setOrder] = useState<PrototypeOrderResult | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const receiptKey = useRef('');
  const inFlight = useRef(false);
  const retry = useRef<{ request: string; key: string } | null>(null);
  const lastTap = useRef<{ key: string; time: number } | null>(null);

  const alertStorage = useRef(notify);
  alertStorage.current = notify;

  useEffect(() => {
    clearRemoval();
    if (!draftKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) || 'null');
      if (!saved) return;
      const draft = rebuildBag(saved.restaurant, saved.lines);
      if (!draft) { alertStorage.current('A sacola anterior precisa ser refeita. Confira o cardápio.'); return; }
      bagRef.current = draft;
      setBag(draft);
      setModality(draft.restaurant.modalities.map(mode => deliveryModes[mode]).includes(saved.modality)
        ? saved.modality : deliveryModes[draft.restaurant.modalities[0]]);
      if (typeof saved.retry?.request === 'string' && typeof saved.retry?.key === 'string') retry.current = saved.retry;
    } catch { alertStorage.current('Não foi possível recuperar a sacola.'); }
  }, [draftKey]);

  function persist(next: Bag | null, mode: PrototypeFulfillmentModality) {
    if (!draftKey) return;
    try {
      if (!next) localStorage.removeItem(draftKey);
      else localStorage.setItem(draftKey, JSON.stringify({ restaurant: next.restaurant.id, modality: mode, retry: retry.current,
        lines: next.lines.map(({itemId,quantity,configuration})=>({itemId,quantity,configuration})) }));
    } catch { notify('Não foi possível guardar a sacola neste dispositivo.'); }
  }

  function changeBag(next: Bag | null) {
    clearRemoval();
    bagRef.current = next;
    setBag(next);
    setError('');
    retry.current = null;
    persist(next, modality);
  }

  function guardTap(key: string) {
    const time = Date.now();
    if (lastTap.current?.key === key && time - lastTap.current.time < 260) return false;
    lastTap.current = { key, time };
    return true;
  }

  function placeItem(restaurant: PrototypeRestaurant, data: ConfiguredDish, {announce=true}:{announce?:boolean}={}) {
    const item = restaurant.menu.find(({ id }) => id === data.itemId);
    if (inFlight.current || getStoreStatus(restaurant) !== 'pedidos' || !item || item.available === false) return;
    if (!Number.isInteger(data.quantity) || data.quantity < 1 || checkPrototypeConfiguration(item, data.configuration)) return;
    const quantityLimit = getPrototypeQuantityLimit(item);
    const current = bagRef.current;
    const sameStore = current?.restaurant.id === restaurant.id;
    const alreadyInBag = sameStore ? countItem(current.lines, data.itemId) : 0;
    if (alreadyInBag + data.quantity > quantityLimit) {
      notify(`Limite disponível para ${item.name}: ${quantityLimit}.`);
      return;
    }

    const line = makeLine(item, data, quantityLimit);
    const {id}=line;
    if (!guardTap(id)) return;
    if (current && !sameStore) {
      setReplacement({ restaurant, lines: [line] });
      return;
    }

    const existing = current?.lines.find((entry) => entry.id === id);
    const lines = existing && current
      ? current.lines.map((entry) => entry.id === id ? { ...entry, quantity: entry.quantity + line.quantity } : entry)
      : [...(current?.lines ?? []), line];
    if (!current) setModality(deliveryModes[restaurant.modalities[0]] ?? 'retirada');
    changeBag({ restaurant, lines });
    setShowConfirmation(false);
    setPulse((previous) => previous + 1);
    if(announce)notify(`${line.quantity}× ${line.name} na sacola`);
    return true;
  }

  function editLine(id: string, data: ConfiguredDish) {
    const current=bagRef.current;
    const previous=current?.lines.find(line=>line.id===id);
    const item=current?.restaurant.menu.find(item=>item.id===data.itemId);
    if (!current || !previous || previous.itemId!==data.itemId || !item || inFlight.current ||
      getStoreStatus(current.restaurant)!=='pedidos' || item.available===false ||
      !Number.isInteger(data.quantity) || data.quantity<1 || checkPrototypeConfiguration(item,data.configuration)) return false;
    const limit=getPrototypeQuantityLimit(item);
    if(countItem(current.lines,item.id)-previous.quantity+data.quantity>limit){
      notify(`Limite disponível para ${item.name}: ${limit}.`);
      return false;
    }
    if(!guardTap('edit:'+id))return false;
    const next=makeLine(item,data,limit);
    const matching=current.lines.find(line=>line.id===next.id && line.id!==id);
    const lines=current.lines.filter(line=>line.id!==matching?.id).map(line=>line.id===id
      ? {...next,quantity:next.quantity+(matching?.quantity??0)}
      : line);
    changeBag({...current,lines});
    setPulse(previous=>previous+1);
    return true;
  }

  function acceptReplacement() {
    if (!replacement || inFlight.current) return;
    if (getStoreStatus(replacement.restaurant) !== 'pedidos') {
      setReplacement(null);
      notify('Pedidos indisponíveis neste restaurante. Sua sacola continua salva.');
      return;
    }
    changeBag(replacement);
    setModality(deliveryModes[replacement.restaurant.modalities[0]] ?? 'retirada');
    setReplacement(null);
    setShowConfirmation(false);
    setPulse((previous) => previous + 1);
    notify(`Sacola de ${replacement.restaurant.name} atualizada`);
  }

  function updateQuantity(id: string, delta: number, reversible = false) {
    const current = bagRef.current;
    const line = current?.lines.find((entry) => entry.id === id);
    if (!current || !line || inFlight.current || !guardTap(`${id}:${delta}`)) return;
    if (delta > 0 && getStoreStatus(current.restaurant) !== 'pedidos') {
      notify('Pedidos indisponíveis neste restaurante. Sua sacola continua salva.');
      return;
    }
    if (delta > 0 && countItem(current.lines, line.itemId) + delta > line.quantityLimit) {
      notify(`Limite disponível para ${line.name}: ${line.quantityLimit}.`);
      return;
    }
    const lines = current.lines.map((entry) =>
      entry.id === id ? { ...entry, quantity: entry.quantity + delta } : entry,
    ).filter((entry) => entry.quantity > 0);
    const next = lines.length ? { ...current, lines } : null;
    changeBag(next);
    if (reversible && !lines.some(entry => entry.id === id)) {
      notify('');
      removal.current = { before: current, after: next, mode: modality };
      setRemovedName(line.name);
    }
    if (delta > 0) setPulse((previous) => previous + 1);
  }

  function undoRemoval() {
    const saved = removal.current;
    if (!saved || inFlight.current || replacement || bagRef.current !== saved.after || modality !== saved.mode) return false;
    changeBag(saved.before);
    lastTap.current = null;
    setPulse(previous => previous + 1);
    return true;
  }

  async function checkout() {
    const current = bagRef.current;
    if (!current || inFlight.current) return;
    if (getStoreStatus(current.restaurant) !== 'pedidos') {
      setError('Pedidos indisponíveis neste restaurante. Sua sacola continua salva.');
      return;
    }
    clearRemoval();
    inFlight.current = true;
    setBusy(true);
    setError('');

    const payload = {
      restaurant_id: current.restaurant.id,
      fulfillment_modality: modality,
      lines: current.lines.map(({ itemId, quantity, configuration, unitPriceCents }) => ({
        item_id: itemId, quantity, size_id: configuration.sizeId, addon_ids: configuration.addonIds, expected_unit_price_cents: unitPriceCents,
      })),
      expected_total_cents: current.lines.reduce((total, line) => total + line.unitPriceCents * line.quantity, 0),
    };
    const request = JSON.stringify(payload);

    try {
      const key = retry.current?.request === request ? retry.current.key : crypto.randomUUID();
      retry.current = { request, key };
      persist(current, modality);
      const confirmed = await simulatePrototypeOrder(orderApi, payload, key);
      receiptKey.current=key;
      changeBag(null);
      setOrder(confirmed);
      setShowConfirmation(true);
      return confirmed;
    } catch (cause) {
      if (cause instanceof PrototypeOrderError && cause.code === 'PRICE_CHANGED' && cause.lines?.length === current.lines.length) {
        const prices = cause.lines;
        changeBag({
          ...current,
          lines: current.lines.map((entry, index) => ({ ...entry, unitPriceCents: prices[index].unit_price_cents })),
        });
        setError('Os preços foram atualizados. Confira o novo total antes de simular novamente.');
      } else {
        const message = cause instanceof PrototypeOrderError ? checkoutErrors[cause.code] : undefined;
        setError(message ?? 'A simulação está indisponível. Sua sacola continua salva. Tente novamente.');
      }
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const totalCents = bag?.lines.reduce((total, line) => total + line.unitPriceCents * line.quantity, 0) ?? 0;
  const totalCount = bag?.lines.reduce((total, line) => total + line.quantity, 0) ?? 0;

  return {
    receiptKey, bag, totalCount, totalCents, pulse, replacement, order, showConfirmation, busy, error, modality,
    placeItem, acceptReplacement, cancelReplacement: () => setReplacement(null),
    updateQuantity, editLine, checkout, removedName, undoRemoval,
    setModality(mode: PrototypeFulfillmentModality) {
      if (inFlight.current) return;
      setModality(mode);
      if (mode !== modality) { retry.current = null; clearRemoval(); }
      persist(bagRef.current,mode);
    },
    repeatOrder(previous: PrototypeOrderResult) {
      if (inFlight.current) return false;
      const draft = rebuildBag(previous.restaurant_id, previous.lines.map(line => ({
        itemId:line.item_id, quantity:line.quantity, configuration:{sizeId:line.size_id ?? undefined, addonIds:line.addon_ids}
      })));
      if (!draft) {notify('O cardápio mudou. Revise os itens no restaurante.'); return false;}
      if (bagRef.current) {setReplacement(draft);return false;}
      changeBag(draft);
      setModality(deliveryModes[draft.restaurant.modalities[0]]);
      return true;
    },
    showLastOrder: () => setShowConfirmation(true), dismissConfirmation: () => setShowConfirmation(false),
  };
}
