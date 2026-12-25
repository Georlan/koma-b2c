import type { PrototypeRestaurant } from './index';
import { getStoreStatus, hasVerifiedCatalogRating } from './prototype-explore';
import { restaurantCommercialInfo } from './prototype-restaurant-menu';

const DAY_MS = 86_400_000;

function nextOpeningLabel(opening: NonNullable<PrototypeRestaurant['marketplace']>['nextOpening'], nowMs: number) {
  if (!opening || !Number.isFinite(nowMs) || !Number.isSafeInteger(opening.atMs) ||
    !Number.isSafeInteger(opening.validUntilMs) || nowMs >= opening.validUntilMs ||
    opening.atMs <= nowMs || opening.atMs - nowMs > 7 * DAY_MS ||
    !/^[A-Za-z_]+(?:\/[A-Za-z_+-]+)+$/.test(opening.timeZone)) return null;
  try {
    const calendar = new Intl.DateTimeFormat('en-GB', {
      timeZone: opening.timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    });
    const day = (epoch: number) => {
      const fields = calendar.formatToParts(epoch);
      const read = (field: string) => Number(fields.find(({ type }) => type === field)?.value);
      return Date.UTC(read('year'), read('month') - 1, read('day')) / DAY_MS;
    };
    const time = new Intl.DateTimeFormat('pt-BR', {
      timeZone: opening.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(opening.atMs);
    const hour = Number(time.find(({ type }) => type === 'hour')?.value);
    const minute = time.find(({ type }) => type === 'minute')?.value;
    const clock = `${hour}h${minute === '00' ? '' : minute}`;
    const days = day(opening.atMs) - day(nowMs);
    if (days < 0 || days > 6) return null; // Never make the same weekday next week ambiguous.
    if (days === 0) return `Abre às ${clock}`;
    if (days === 1) return `Abre amanhã às ${clock}`;
    const weekday = new Intl.DateTimeFormat('pt-BR', { timeZone: opening.timeZone, weekday: 'long' })
      .format(opening.atMs).replace(/-feira$/, '');
    return `Abre ${weekday} às ${clock}`;
  } catch {
    return null; // Unsupported time zone or an out-of-range catalog value.
  }
}

export function getHomeRestaurantRow(store: PrototypeRestaurant, nowMs = Date.now()) {
  const status = getStoreStatus(store);
  const availability = status === 'guia' ? 'guia'
    : store.marketplace?.onlineOrdersPaused ? 'indisponivel'
    : status === 'pedidos' ? 'pedidos' : 'fechada';
  const openings = availability === 'fechada' ? nextOpeningLabel(store.marketplace?.nextOpening, nowMs) : null;
  const label = availability === 'guia' ? 'No Guia · Sem pedidos pelo app'
    : availability === 'indisponivel' ? 'Pedidos temporariamente indisponíveis'
    : availability === 'pedidos' ? 'Aberto'
    : openings ?? 'Fechado';
  const stateLabel = availability === 'guia' ? (store.isPartner ? 'Cardápio indisponível' : 'No Guia')
    : availability === 'indisponivel' ? 'Pedidos temporariamente indisponíveis'
    : availability === 'pedidos' ? 'Aberto' : 'Fechado';
  const stateDetail = availability === 'guia' ? (store.isPartner ? null : 'Sem pedidos pelo app')
    : availability === 'fechada' ? openings ?? 'Horário não informado' : null;
  const knownModalities = availability !== 'guia';
  const delivery = knownModalities && store.modalities.includes('Delivery');
  const pickup = knownModalities && store.modalities.includes('Retirada');
  const dineIn = knownModalities && store.modalities.includes('Salão');
  const liveDelivery = availability === 'pedidos' && delivery;
  const eta = liveDelivery ? store.marketplace?.deliveryEstimateMinutes : undefined;
  const hasEta = eta && Number.isInteger(eta.min) && Number.isInteger(eta.max) && eta.min > 0 && eta.max >= eta.min;
  const estimate = hasEta ? (eta.min === eta.max ? `${eta.min} min` : `${eta.min}–${eta.max} min`) : null;
  const fee = liveDelivery ? store.marketplace?.deliveryFeeCents : undefined;
  const feeCents = typeof fee === 'number' && Number.isSafeInteger(fee) && fee >= 0 ? fee : null;
  // The catalog must explicitly supply the minimum; zero is a confirmed no-minimum, not a fallback.
  const minimumCents = availability === 'pedidos' && (delivery || pickup) ? restaurantCommercialInfo(store).minimumCents : null;
  const asset = store.marketplace?.storeImageUrl;
  // A menu hero can be a photo of an item. Only use a purpose-specific restaurant asset.
  const thumbnailUrl = asset && /^(?:https:\/\/|\/(?!\/))/.test(asset) ? asset : null;
  return { status, availability, label, stateLabel, stateDetail, delivery, pickup, dineIn, estimate, feeCents, minimumCents, thumbnailUrl,
    hasRating: hasVerifiedCatalogRating(store) };
}
