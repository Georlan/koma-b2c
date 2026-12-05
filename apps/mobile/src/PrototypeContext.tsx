import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Alert, Platform } from 'react-native';
import {
  createJournalEntry, EMPTY_JOURNAL, toggleJournalFavorite, type JournalDraft, type JournalState,
} from '@koma-b2c/domain/prototype-journal';
import * as Haptics from 'expo-haptics';
import { PrototypeOrderError, simulatePrototypeOrder, type PrototypeOrderResult } from '@koma-b2c/api-client';
import {
  checkPrototypeConfiguration,
  getPrototypeQuantityLimit,
  getPrototypeUnitPriceCents,
  type PrototypeConfiguration,
  type PrototypeFulfillmentModality,
  type PrototypeMenuItem,
  type PrototypeRestaurant,
} from '@koma-b2c/domain';

import { LOCAL_CITIES, restoreConsumerPreferences, saveConsumerPreferences, type LocalCity } from './consumerPreferences';
import { cityFromCompletedOrder } from '@koma-b2c/domain/prototype-browse-location';
import { activeDeliveryAddress, EMPTY_HOME_PERSONAL, recordRecent, type GuideIntent, type HomePersonal } from '@koma-b2c/domain/prototype-home-personal';

export { LOCAL_CITIES, type LocalCity } from './consumerPreferences';

export const fulfillmentOptions = { Delivery: 'delivery', Retirada: 'retirada', Salão: 'presencial' } as const;
const apiBase = process.env.EXPO_PUBLIC_B2C_API_URL ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://127.0.0.1:8000');

interface CartLine {
  id: string;
  item: PrototypeMenuItem;
  configuration: PrototypeConfiguration;
  quantity: number;
  unitPriceCents: number;
}

interface Bag {
  restaurant: PrototypeRestaurant;
  lines: CartLine[];
}

interface PrototypeState {
  city: LocalCity;
  setCity: (city: LocalCity) => void;
  savedIds: string[];
  toggleSaved: (id: string) => boolean;
  bag: Bag | null;
  addToCart: (restaurant: PrototypeRestaurant, item: PrototypeMenuItem, configuration: PrototypeConfiguration, quantity?: number) => boolean;
  removeLine: (id: string) => void;
  modality: PrototypeFulfillmentModality;
  setModality: (value: PrototypeFulfillmentModality) => void;
  checkout: () => Promise<void>;
  busy: boolean;
  error: string;
  order: PrototypeOrderResult | null;
  viewOrderReceipt: boolean;
  setViewOrderReceipt: (visible: boolean) => void;
  homePersonal: HomePersonal;
  setHomePersonal: Dispatch<SetStateAction<HomePersonal>>;
  rememberRestaurant: (id: string) => void;
  guideIntent: GuideIntent | null;
  setGuideIntent: (intent: GuideIntent | null) => void;
  journal: JournalState;
  journalSelection: { restaurantId: string; itemId: string } | null;
  setJournalSelection: (selection: { restaurantId: string; itemId: string } | null) => void;
  addVisit: (draft: JournalDraft) => boolean;
  toggleFavorite: (kind: 'favoriteStores' | 'favoriteDishes', key: string) => void;
}

const PrototypeContext = createContext<PrototypeState | null>(null);

function newRequestKey() {
  return globalThis.crypto?.randomUUID?.() ??
    [Date.now().toString(36), Math.random().toString(36).slice(2), Math.random().toString(36).slice(2)].join('-');
}

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [persisted] = useState(restoreConsumerPreferences);
  const revision = useRef(persisted?.revision ?? 0);
  const [city, setCity] = useState<LocalCity>(persisted?.city ?? LOCAL_CITIES[0]);
  const [savedIds, setSavedIds] = useState(persisted?.savedIds ?? ['rest-01']);
  const savedIdsRef = useRef(savedIds);
  const [bag, setBag] = useState<Bag | null>(null);
  const [modality, setModality] = useState<PrototypeFulfillmentModality>('delivery');
  const [order, setOrder] = useState<PrototypeOrderResult | null>(null);
  const [viewOrderReceipt, setViewOrderReceipt] = useState(false);
  const [homePersonal, setHomePersonal] = useState(persisted?.homePersonal ?? EMPTY_HOME_PERSONAL);
  const [guideIntent, setGuideIntent] = useState<GuideIntent | null>(null);
  const rememberRestaurant = useCallback((id: string) => setHomePersonal(previous => {
    const recentIds = recordRecent(previous.recentIds, id);
    return recentIds === previous.recentIds ? previous : { ...previous, recentIds };
  }), []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [journal, setJournal] = useState<JournalState>(persisted?.journal ?? EMPTY_JOURNAL);
  const [journalSelection, setJournalSelection] = useState<PrototypeState['journalSelection']>(null);
  useEffect(() => {
    const next = revision.current + 1;
    if (saveConsumerPreferences({ revision: next, city, savedIds: savedIdsRef.current, journal, homePersonal })) revision.current = next;
  }, [city, journal, homePersonal]);
  const bagRef = useRef<Bag | null>(null);
  const lastTap = useRef<{ id: string; at: number } | null>(null);
  const changingStore = useRef(false);
  const checkoutLock = useRef(false);
  const retry = useRef<{ request: string; key: string } | null>(null);

  function toggleSaved(id: string) {
    const previous = savedIdsRef.current;
    const saved = previous.includes(id);
    const next = saved ? previous.filter(entry => entry !== id) : [...previous, id];
    const epoch = revision.current + 1;
    if (!saveConsumerPreferences({ revision: epoch, city, savedIds: next, journal, homePersonal })) {
      Alert.alert('Quero Provar', 'Não foi possível atualizar a lista. Tente novamente.');
      return false;
    }
    revision.current = epoch;
    savedIdsRef.current = next;
    setSavedIds(next);
    if (!saved && (Platform.OS === 'android' || Platform.OS === 'ios')) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    return true;
  }

  function changeBag(next: Bag | null) {
    bagRef.current = next;
    setBag(next);
    retry.current = null;
    setError('');
  }

  function confirmAddition(next: Bag) {
    changeBag(next);
    setViewOrderReceipt(false);
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }

  function addToCart(restaurant: PrototypeRestaurant, item: PrototypeMenuItem, config: PrototypeConfiguration, quantity = 1) {
    if (checkoutLock.current || changingStore.current || getStoreStatus(restaurant) !== 'pedidos') return false;
    if (!restaurant.menu.some((entry) => entry.id === item.id) || checkPrototypeConfiguration(item, config)) return false;
    if (!Number.isInteger(quantity) || quantity < 1) return false;
    const current = bagRef.current;
    const sameStore = current?.restaurant.id === restaurant.id;
    const limit = getPrototypeQuantityLimit(item);
    const alreadyInBag = sameStore ? current.lines.reduce((total, line) => line.item.id === item.id ? total + line.quantity : total, 0) : 0;
    if (quantity + alreadyInBag > limit) {
      Alert.alert('Quantidade indisponível', `Limite disponível para ${item.name}: ${limit}.`);
      return false;
    }
    const configuration = { sizeId: config.sizeId, addonIds: [...(config.addonIds ?? [])].sort() };
    const id = JSON.stringify([item.id, configuration.sizeId, configuration.addonIds]);
    const now = Date.now();
    if (lastTap.current?.id === id && now - lastTap.current.at <= 260) return false;
    lastTap.current = { id, at: now };

    const line = { id, item, configuration, quantity, unitPriceCents: getPrototypeUnitPriceCents(item, configuration) };
    if (current && !sameStore) {
      changingStore.current = true;
      Alert.alert(
        'Trocar de restaurante?',
        `Sua sacola é de ${current.restaurant.name}. Ao pedir de ${restaurant.name}, os itens atuais serão removidos.`,
        [
          { text: 'Manter sacola', style: 'cancel', onPress: () => { changingStore.current = false; } },
          { text: 'Trocar sacola', onPress: () => {
            changingStore.current = false;
            if (getStoreStatus(restaurant) !== 'pedidos') {
              Alert.alert('Pedidos indisponíveis', 'Sua sacola continua salva.');
              return;
            }
            setModality(fulfillmentOptions[restaurant.modalities[0]] ?? 'retirada');
            confirmAddition({ restaurant, lines: [line] });
          } },
        ],
        { cancelable: false },
      );
      return false;
    }

    const previous = current?.lines.find((entry) => entry.id === id);
    if (!current) setModality(fulfillmentOptions[restaurant.modalities[0]] ?? 'retirada');
    const lines = previous && current
      ? current.lines.map((entry) => entry.id === id ? { ...entry, quantity: entry.quantity + quantity } : entry)
      : [...(current?.lines ?? []), line];
    confirmAddition({ restaurant, lines });
    return true;
  }

  function removeLine(id: string) {
    const current = bagRef.current;
    if (!current || checkoutLock.current || changingStore.current) return;
    const lines = current.lines.filter((entry) => entry.id !== id);
    changeBag(lines.length ? { ...current, lines } : null);
  }

  async function checkout() {
    const current = bagRef.current;
    if (!current || checkoutLock.current || changingStore.current) return;
    if (getStoreStatus(current.restaurant) !== 'pedidos') {
      setError('Pedidos indisponíveis neste restaurante. Sua sacola continua salva.');
      return;
    }
    checkoutLock.current = true;
    setBusy(true);
    setError('');
    const payload = {
      restaurant_id: current.restaurant.id,
      fulfillment_modality: modality,
      expected_total_cents: current.lines.reduce((total, entry) => total + entry.quantity * entry.unitPriceCents, 0),
      lines: current.lines.map(({ item, configuration, quantity, unitPriceCents }) => ({
        item_id: item.id, size_id: configuration.sizeId, addon_ids: configuration.addonIds,
        expected_unit_price_cents: unitPriceCents, quantity,
      })),
    };
    const request = JSON.stringify(payload);

    try {
      const key = retry.current?.request === request ? retry.current.key : newRequestKey();
      retry.current = { request, key };
      const confirmed = await simulatePrototypeOrder(apiBase, payload, key);
      changeBag(null);
      setOrder(confirmed);
      const orderCity = cityFromCompletedOrder(modality, current.restaurant.city, activeDeliveryAddress(homePersonal)?.city);
      setHomePersonal(previous => ({ ...previous, lastOrderCity: orderCity }));
    } catch (reason) {
      const code = reason instanceof PrototypeOrderError ? reason.code : undefined;
      const prices = reason instanceof PrototypeOrderError ? reason.lines : undefined;
      if (code === 'PRICE_CHANGED' && prices?.length === current.lines.length) {
        changeBag({
          ...current,
          lines: current.lines.map((entry, index) => ({ ...entry, unitPriceCents: prices[index].unit_price_cents })),
        });
        setError('Os preços foram atualizados. Confira o total e simule novamente.');
      } else if (code === 'STORE_CLOSED') {
        setError('O restaurante fechou. Sua sacola continua salva.');
      } else if (code === 'OUT_OF_STOCK' || code === 'CONFIGURATION_REQUIRED' || code === 'INVALID_CONFIGURATION') {
        setError('Um item ou opção ficou indisponível. Revise sua sacola.');
      } else {
        setError('A simulação está indisponível. Sua sacola continua salva. Tente novamente.');
      }
    } finally {
      checkoutLock.current = false;
      setBusy(false);
    }
  }

  function addVisit(draft: JournalDraft) {
    const entry = createJournalEntry(draft, newRequestKey());
    if (!entry) return false;
    setJournal(previous => ({ ...previous, entries: [entry, ...previous.entries] }));
    return true;
  }

  function toggleFavorite(kind: 'favoriteStores' | 'favoriteDishes', key: string) {
    if (!key) return;
    setJournal(previous => ({ ...previous, [kind]: toggleJournalFavorite(previous[kind], key) }));
  }

  return (
    <PrototypeContext.Provider value={{ city, setCity,
      savedIds, toggleSaved, bag, addToCart, removeLine, modality, setModality,
      checkout, busy, error, order, viewOrderReceipt, setViewOrderReceipt, homePersonal, setHomePersonal,
      rememberRestaurant, guideIntent, setGuideIntent, journal, journalSelection, setJournalSelection, addVisit, toggleFavorite,
    }}>
      {children}
    </PrototypeContext.Provider>
  );
}

export function usePrototype() {
  const context = useContext(PrototypeContext);
  if (!context) throw new Error('usePrototype must be used inside PrototypeProvider');
  return context;
}
