import { readDemoPaymentCards, type DemoPaymentCardId } from '@koma-b2c/domain/prototype-payment-methods';
import { localDisplayName, type LocalProfile } from '@koma-b2c/domain/consumer-profile';
import { RENAISSANCE_CATALOG } from '@koma-b2c/domain/renaissance-catalog';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { EMPTY_IDENTITY, readIdentity, type Identity } from '@koma-b2c/domain/identity-engine';
import { EMPTY_DISCOVERY, readDiscovery, type Discovery } from '@koma-b2c/domain/discovery-state';
import { SIMULATION_STATES, type SimulationState, type PrototypeOrderResult } from '@koma-b2c/api-client';
import { readHomePreferences } from '@koma-b2c/domain/prototype-home-discovery';
import { DELIVERY_CITIES, EMPTY_HOME_PERSONAL, readHomePersonal, type HomePersonal } from '@koma-b2c/domain/prototype-home-personal';

export const DEVICE = 'komi-renaissance:v1';
export const CITIES = [...DELIVERY_CITIES];
export const categories = [...new Set(RENAISSANCE_CATALOG.map(s => s.category))];
export type Ticket = { order: PrototypeOrderResult; proof:string; state: SimulationState; date: string; payment: string; address: string };
export type Member = LocalProfile;
export type Data = {
  homePersonal: HomePersonal;
  homeName?: string;
  homeAvatar?: string;
  demoPaymentCards: DemoPaymentCardId[];
  identity: Identity;
  saved: string[];
  discovery: Discovery;
  city: string;
  preferences: string[];
  followingOnly: boolean;
  personal: boolean;
  sound: boolean;
  dataSaver: boolean;
  staticBanners: boolean;
  clubCueRevision?: number;
  isPublic: boolean;
  tickets: Ticket[];
  drafts: string[];
  seen: string[];
};
export const EMPTY_DATA: Data = {
  homePersonal: EMPTY_HOME_PERSONAL,
  demoPaymentCards: [],
  identity: EMPTY_IDENTITY, saved: [], discovery: EMPTY_DISCOVERY, city: 'Limoeiro do Norte',
  followingOnly: false, preferences: [], personal: false, sound: false, dataSaver: false, staticBanners: false, isPublic: false,
  tickets: [], drafts: [], seen: [],
};
export const dataKey = (id: string) => DEVICE + ':' + id;
export function profiles() {
  const raw = JSON.parse(localStorage.getItem(DEVICE) || '{}') ?? {};
  const members: Member[] = Array.isArray(raw.members) ? raw.members.filter((m: Member) =>
    localDisplayName(m?.name) && typeof m?.id === 'string' && /^[a-f0-9-]{36}$/.test(m.id))
    .map((m: Member) => ({id:m.id,name:localDisplayName(m.name)})) : [];
  const current = members.find(m => m.id === raw.current) ?? { id: 'guest', name: '' };
  return { members, current };
}
function validTicket(t: Ticket) {
  const o = t?.order;
  const store = SYNTHETIC_RESTAURANTS.find(s => s.id === o?.restaurant_id);
  return store && o?.simulated === true && o.payment_executed === false && typeof o.order_id === 'string'
    && ['delivery','retirada','presencial'].includes(o.fulfillment_modality)
    && SIMULATION_STATES.includes(t.state) && typeof t.proof === 'string'
    && typeof t.date === 'string' && Number.isFinite(Date.parse(t.date)) && Number.isSafeInteger(o.total_cents)
    && typeof t.payment === 'string' && typeof t.address === 'string'
    && Array.isArray(o.lines) && o.lines.length > 0 && o.lines.every(line =>
      store.menu.some(i => i.id === line?.item_id) && Number.isInteger(line.quantity) && Array.isArray(line.addon_ids));
}
export function readData(id: string): Data {
  const raw = JSON.parse(localStorage.getItem(dataKey(id)) || '{}') ?? {};
  return {
    homePersonal: readHomePersonal(raw.homePersonal),
    demoPaymentCards: readDemoPaymentCards(raw.demoPaymentCards),
    homeName: localDisplayName(raw.homeName),
    homeAvatar: typeof raw.homeAvatar === 'string' && raw.homeAvatar.length <= 100_000
      && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(raw.homeAvatar) ? raw.homeAvatar : undefined,
    city: CITIES.find(c => c === raw.city) ?? EMPTY_DATA.city,
    identity: readIdentity(raw.identity), discovery: readDiscovery(raw.discovery),
    preferences: readHomePreferences(raw.preferences, categories),
    saved: RENAISSANCE_CATALOG.filter(s => Array.isArray(raw.saved) && raw.saved.includes(s.id)).map(s => s.id),
    followingOnly: raw.followingOnly === true,
    personal: raw.personal === true, isPublic: raw.isPublic === true, sound: raw.sound === true, dataSaver: raw.dataSaver === true, staticBanners: raw.staticBanners === true,
    ...(Number.isSafeInteger(raw.clubCueRevision) && raw.clubCueRevision > 0 ? {clubCueRevision:raw.clubCueRevision}:{}),
    seen: Array.isArray(raw.seen) ? raw.seen.filter((x: unknown) => typeof x === 'string').slice(0,12) : [],
    drafts: Array.isArray(raw.drafts) ? raw.drafts.filter((v: unknown) => typeof v === 'string') : [],
    tickets: Array.isArray(raw.tickets) ? raw.tickets.filter(validTicket) : [],
  };
}

export const titles:Record<SimulationState,string> = {
  pending:'Aguardando aceite',accepted:'Em preparo',ready:'Pronto',out:'Saiu para entrega',complete:'Concluído',cancelled:'Cancelado',
};
