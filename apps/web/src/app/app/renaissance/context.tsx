import { createContext, useContext } from 'react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import type { Identity } from '@koma-b2c/domain/identity-engine';
import type { Discovery } from '@koma-b2c/domain/discovery-state';

export type Screen = 'home'|'mesa'|'explore'|'guide'|'map'|'collections'|'creator'|'club'|'journal'|'register'|'profile'|'saved'|'badges'|'dna'|'passport'|'settings'|'privacy'|'login'|'signup'|'welcome'|'orders'|'cart'|'checkout'|'store'|'dish'|'city'|'claim'|'search';
export type Destination = { screen: Screen; id?: string; item?: string; query?: string };
export type ViewModel = {
  route: Destination;
  go: (screen: Screen, id?: string, item?: string, query?: string) => void;
  back: () => void;
  city: string;
  name: string;
  catalog: PrototypeRestaurant[];
  guideStudy: boolean;
  identity: Identity;
  setIdentity: (next: Identity) => boolean;
  saved: string[];
  toggleSaved: (storeId: string, options?:{announce?:boolean}) => boolean;
  favorite: (storeId: string, itemId?: string) => boolean;
  discovery: Discovery;
  setDiscovery: (next: Discovery) => boolean;
  share: (title: string, text: string, destination?: Destination) => void;
  notify: (message: string) => void;
  sound: boolean;
  dataSaver: boolean;
  isPublic: boolean;
};
export const KomiContext = createContext<ViewModel | null>(null);
export function useKomi() {
  const value = useContext(KomiContext);
  if (!value) throw new Error('KÔMI requer provedor da sessão');
  return value;
}

import type { Data, Member } from './storage';
import type { useConsumerCart } from '../useConsumerCart';
export const SessionContext = createContext<{
  data: Data;
  update: (value: Partial<Data>) => boolean;
  members: Member[];
  member: Member;
  account: (target: Member | null, create?:boolean) => void;
  cart: ReturnType<typeof useConsumerCart>;
} | null>(null);
export function useSession() {
  return useContext(SessionContext)!;
}
