import type { PrototypeRestaurant } from './index';

export const CLUB_HOME_INVITE_REVISION = 3;
export const CLUB_HOME_INVITE_LABEL = 'Conheça os benefícios do Clube';

export function shouldShowClubHomeInvite(city:string, stores:readonly PrototypeRestaurant[], seen?:number) {
  const scoped=stores.some(store=>store.city===city && store.isPartner);
  // Invite only within the simulated partner area; not a commercial coverage claim.
  return (seen??0)<CLUB_HOME_INVITE_REVISION && showCompactClubInvite(buildPrototypeClubHome(city,stores),scoped);
}


export type ClubAvailability = 'not-homologated' | 'uncovered' | 'visitor' | 'member' | 'empty' | 'loading' | 'error';
export type MemberPrice = { normalCents: number; memberCents: number; discountPercent: number };
export type ClubBenefitCardData = {
  id: string;
  restaurantId: string;
  itemId: string;
  city: string;
  restaurant: string;
  dish: string;
  imageUrl?: string;
  price: MemberPrice;
  conditions: string;
  eligibility: 'active-member';
};

// Not used by the prototype: only a backend ledger can confirm actual savings.
export type SavingsSummary = { confirmedCents: number; confirmedRedemptions: number; source: 'confirmed-redemptions' };
export type ClubHomeView = {
  state: ClubAvailability;
  demonstration: boolean;
  benefits: readonly ClubBenefitCardData[];
};
export const CLUB_HOME_NAME = 'Clube KÔMI';

export const CLUB_HOME_COPY: Record<ClubAvailability, { label: string; detail: string }> = {
  'not-homologated': { label: 'Em preparação', detail: 'Pratos selecionados dos parceiros.' },
  visitor: { label: 'Para membros', detail: 'Confira como funcionam os benefícios.' },
  member: { label: 'Membro ativo', detail: 'Veja os benefícios da sua cidade.' },
  uncovered: { label: 'Sem cobertura', detail: 'O Clube ainda não está disponível nesta cidade.' },
  empty: { label: 'Sem ofertas agora', detail: 'Não há benefícios disponíveis neste momento.' },
  loading: { label: 'Consultando', detail: 'Buscando benefícios na sua cidade.' },
  error: { label: 'Consulta indisponível', detail: 'Os restaurantes continuam disponíveis na Home.' },
};

const fixtures: Record<string, ClubAvailability> = {
  visitante: 'visitor', membro: 'member', 'sem-cobertura': 'uncovered',
  'nao-homologado': 'not-homologated', 'sem-ofertas': 'empty', carregando: 'loading', falha: 'error',
};

export function readClubDemo(value: string | null, enabled: boolean) {
  return enabled && value && Object.hasOwn(fixtures, value) ? fixtures[value] : null;
}

export function buildPrototypeClubHome(city: string, stores: readonly PrototypeRestaurant[], demoState: ClubAvailability | null = null): ClubHomeView {
  const picked = city !== 'Todas' && city !== 'Todas as cidades';
  const scoped = stores.filter(store => store.city === city);
  const hasCityStore = picked && scoped.some(store => store.isPartner);
  // Without a backend availability decision we never claim readiness to subscribe.
  if (!demoState) return { state: picked && !hasCityStore ? 'uncovered' : 'not-homologated', demonstration: false, benefits: [] };
  if (demoState !== 'member') return { state: demoState, demonstration: true, benefits: [] };
  if (!hasCityStore) return { state: 'uncovered', demonstration: true, benefits: [] };
  const benefits = scoped.flatMap(store => {
    if (!store.isPartner || !store.isOpen) return [];
    return store.menu.flatMap((dish): ClubBenefitCardData[] => {
      const normal = dish.priceCents, member = dish.clubPriceCents;
      if (dish.available !== true || (dish.stock ?? 0) <= 0 || !Number.isInteger(normal) ||
        member === undefined || !Number.isInteger(member) || member <= 0 || member >= normal) return [];
      return [{
        id: `${store.id}:${dish.id}`, restaurantId: store.id, itemId: dish.id,
        city: store.city, restaurant: store.name, dish: dish.name,
        imageUrl: dish.imageUrl, price: { normalCents: normal, memberCents: member, discountPercent: Math.floor(100 * (normal - member) / normal) },
        conditions: 'Sujeito a estoque e horário do parceiro.', eligibility: 'active-member',
      }];
    });
  });
  return { state: benefits.length ? 'member' : 'empty', demonstration: true, benefits };
}


/** A merchandising slot, not a change to coverage, entitlements or prices. */
export function showCompactClubInvite(view: ClubHomeView | null, hasRestaurants: boolean): boolean {
  return hasRestaurants && !!view && (view.state === 'not-homologated' || view.state === 'visitor');
}
