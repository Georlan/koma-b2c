import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert, Share, useColorScheme, type View } from 'react-native';
import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { RENAISSANCE_CATALOG } from '@koma-b2c/domain/renaissance-catalog';
import { BADGES, grantAwards, readIdentity, type Identity, type BadgeId } from '@koma-b2c/domain/identity-engine';
import { type DiscoveryReel } from '@koma-b2c/domain/discovery-feed';
import { MAX_FAVORITES, toggleJournalFavorite } from '@koma-b2c/domain/prototype-journal';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { RENAISSANCE } from '@koma-b2c/design-tokens/renaissance';
import { usePrototype } from '../PrototypeContext';
import { readPreferences, type Preferences } from './preferences';
import { renaissanceGuideStudy } from './gate';

export const catalog = RENAISSANCE_CATALOG;
const partnerCatalog = catalog.filter(store=>store.isPartner);
export type Section = 'Para você' | 'Seguindo' | 'Guia' | 'Mapa' | 'Coleções';
// Ephemeral native view handles only. The stack is never persisted or sent to an API.
export type DishMorphOrigin = { source: View | null; thumbnail: View | null };
export type Panel =
  | { type: 'register'; store?: PrototypeRestaurant; itemId?: string; visitId?: string }
  | { type: 'store'; store: PrototypeRestaurant }
  | { type: 'dish'; store: PrototypeRestaurant; itemId: string; origin?: DishMorphOrigin }
  | { type: 'badge'; id: BadgeId }
  | { type: 'creator'; reel: DiscoveryReel }
  | { type: 'activity' | 'mesa' | 'login' | 'settings' | 'city' | 'welcome' | 'profile' | 'taste' | 'badges' | 'saved' | 'passport' | 'privacy' | 'public' | 'payments' };
type Destination = '/' | '/pedidos' | '/perfil' | '/explorar' | '/registrar' | '/clube';
type Notice = { text: string; badge?: BadgeId; saved?: boolean };
type Model = {
  notice?: Notice;
  unread: number;
  dismiss: () => void;
  draft: { current: boolean };
  collectionDraft: { current: string };
  savePlace: (id: string) => boolean;
  theme: 'light' | 'dark';
  p: { [K in keyof typeof KOMI_TOKENS.light]: string };
  fonts: boolean;
  panel?: Panel;
  stack: Panel[];
  push: (panel: Panel) => void;
  back: () => void;
  close: () => void;
  navigate: (to: Destination) => void;
  explore: (section: Section, id?: string) => void;
  section: Section;
  reelId: string;
  stores: PrototypeRestaurant[];
  visibleCatalog: readonly PrototypeRestaurant[];
  guideStudy: boolean;
  prefs: Preferences;
  identity: Identity;
  commit: (prefs: Partial<Preferences>, identity?: Identity, message?: string) => boolean;
  favorite: (id: string, itemId?: string) => void;
  sessionId: number;
  erase: () => void;
};
const Context = createContext<Model | null>(null);
export function useStudio() {
  const context = useContext(Context);
  if (!context) throw new Error('Renaissance requires the isolated QA session.');
  return context;
}

export function sharePublic(text: string) {
  void Share.share({ message: 'KÔMI · Demonstração\n' + text })
    .catch(() => Alert.alert('Compartilhamento indisponível', 'Tente novamente no aparelho.'));
}

export function Session({ children, guideStudy=renaissanceGuideStudy }: { children: ReactNode; guideStudy?:boolean }) {
  const visibleCatalog=guideStudy?catalog:partnerCatalog;
  const router = useRouter();
  const { city, preferences, journal, savedIds, toggleSaved, simulations, saveRenaissance, eraseRenaissance } = usePrototype();
  const theme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const [fonts] = useFonts({
    FrauncesBold: require('../../assets/renaissance/Fraunces_700Bold.ttf'),
    Inter: require('../../assets/renaissance/Inter_400Regular.ttf'),
    InterBold: require('../../assets/renaissance/Inter_700Bold.ttf'),
  });
  const draft = useRef(false);
  const collectionDraft = useRef('');
  const [seen, markSeen] = useState<string[]>([]);
  const [notice, setNotice] = useState<Notice>();
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(undefined), notice.badge ? 6500 : 3200);
    return () => clearTimeout(timer);
  }, [notice]);
  const [stack, setStack] = useState<Panel[]>([]);
  const [section, setSection] = useState<Section>('Guia');
  const [reelId, setReelId] = useState('');
  const [sessionId, setSessionId] = useState(0);
  const identity = useMemo(() => readIdentity(journal), [journal]);
  const prefs = useMemo(() => readPreferences(preferences), [preferences]);
  const stores = useMemo(() => visibleCatalog.filter(store => store.city === city || city === 'Todas as cidades'), [city,visibleCatalog]);

  // Order identifiers and read receipts stay in this profile's live session.
  const events = [
    ...simulations.receipts.slice(0, 3).map(({ order, phase }) => order.order_id + '/' + phase),
    ...identity.awards.slice(-3).map(award => award.id),
  ];
  const unread = events.filter(event => !seen.includes(event)).length;
  function pop(all: boolean) {
    const leave = () => setStack(list => all ? [] : list.slice(0, -1));
    if (!draft.current || stack.at(-1)?.type !== 'register') return leave();
    Alert.alert('Descartar alterações?', 'A visita ainda não foi salva.', [
      { text: 'Continuar escrevendo', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: leave },
    ]);
  }
  function navigate(to: Destination) {
    setStack([]);
    router.navigate(!guideStudy && to==='/explorar' ? '/' : to);
  }
  function explore(next: Section, reel = '') {
    if(!guideStudy){navigate('/');return;}
    setSection(next);
    setReelId(reel);
    navigate('/explorar');
  }
  function commit(patch: Partial<Preferences>, next = identity, message?: string) {
    const validated = grantAwards(readIdentity(next));
    const saved = saveRenaissance(validated, readPreferences({ ...prefs, ...patch }));
    if (!saved) {
      setNotice(undefined);
      Alert.alert('Não foi possível salvar', 'Confira o espaço no aparelho e tente novamente. O rascunho continua aqui.');
      return false;
    }
    const earned = BADGES.filter(b => validated.awards.some(a => a.id === b.id) && !identity.awards.some(a => a.id === b.id));
    if ((validated.seasons?.length ?? 0) > (identity.seasons?.length ?? 0)) {
      setNotice({ text: 'Conquista · Caju do Vale' });
    } else if (earned.length) {
      const extra = earned.length > 1 ? ' +' + (earned.length - 1) : '';
      setNotice({ text: 'Conquista · ' + earned[0].name + extra, badge: earned[0].id });
    } else if (message) setNotice({ text: message });
    return true;
  }
  function favorite(id: string, itemId?: string) {
    const key = itemId ? id + '/' + itemId : id;
    const kind = itemId ? 'favoriteDishes' : 'favoriteStores';
    if (identity[kind].length >= MAX_FAVORITES && !identity[kind].includes(key)) {
      Alert.alert('Quatro favoritos', 'Remova um favorito antes de escolher outro.');
      return;
    }
    commit({}, { ...identity, [kind]: toggleJournalFavorite(identity[kind], key) },
      identity[kind].includes(key) ? 'Removido dos favoritos' : 'Nos seus favoritos');
  }
  function savePlace(id: string) {
    if (!toggleSaved(id)) { setNotice(undefined); return false; }
    setNotice({ text: savedIds.includes(id) ? 'Removido de Quero Provar' : 'Salvo em Quero Provar', saved: !savedIds.includes(id) });
    return true;
  }
  function erase() {
    if (!eraseRenaissance()) {
      Alert.alert('Exclusão incompleta', 'Confira o armazenamento, aguarde a simulação terminar e tente novamente.');
      return;
    }
    setNotice(undefined);
    markSeen([]);
    collectionDraft.current = '';
    setSessionId(value => value + 1);
    setSection('Guia');
    setReelId('');
    navigate('/');
  }
  return <Context.Provider value={{
    p: { ...KOMI_TOKENS[theme], ...RENAISSANCE[theme] }, stack, theme, fonts, prefs, identity, stores, visibleCatalog, guideStudy, favorite, commit,
    notice, unread, dismiss: () => setNotice(undefined), draft, collectionDraft, savePlace,
    section, reelId, explore, navigate, sessionId, erase, panel: stack.at(-1),
    push: panel => {
      if(!guideStudy && (panel.type==='creator' || (panel.type==='store'||panel.type==='dish') && !panel.store.isPartner)){navigate('/');return;}
      if (panel.type === 'activity') markSeen(events);
      setNotice(undefined);
      setStack(list => [...list, panel]);
    },
    back: () => pop(false), close: () => pop(true),
  }}>{children}</Context.Provider>;
}
