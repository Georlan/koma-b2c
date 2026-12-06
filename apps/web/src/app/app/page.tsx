'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  getPrototypeDiscoveryCategories, KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS,
  type PrototypeMenuItem, type PrototypeRestaurant,
} from '@koma-b2c/domain';
import { ClubHomePreview, ClubStrip } from '@/components/ds/ClubStrip';
import { ConsumerJournal, ConsumerTaste } from '@/components/ds/ConsumerJournal';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { CityInterest } from '@/components/ds/CityInterest';
import { buildPrototypeClubHome, showCompactClubInvite, readClubDemo, type ClubBenefitCardData } from '@koma-b2c/domain/prototype-club-home';
import { cityFromCompletedOrder, orderNearby } from '@koma-b2c/domain/prototype-browse-location';
import { useBrowseLocation } from './useBrowseLocation';
import { activeDeliveryAddress, deliveryAddressLine, homeNotices, homeSections, recordRecent, type GuideIntent, type HomeNotice } from '@koma-b2c/domain/prototype-home-personal';
import { CategoryItem } from '@/components/ds/CategoryItem';
import { DishDetail } from '@/components/ds/DishDetail';
import { EditorialDishCard } from '@/components/ds/EditorialDishCard';
import { EMPTY_GUIDE_FILTERS, getStoreStatus, guideFiltersFromCollection, restaurantMatchesMarket, MARKET_CATEGORY_LABELS, normalizeExplore, type CatalogResultMode, type ExploreOccasion, type GuideFilters } from '@koma-b2c/domain/prototype-explore';
import { HOME_FILTERS, matchesHomeFilters, toggleHomeFilter, type HomeFilter } from '@koma-b2c/domain/prototype-home-filters';
import { HomeShortcuts, type HomeShortcut } from '@/components/ds/HomeShortcuts';
import { ExploreGallery } from '@/components/ds/ExploreGallery';
import { FloatingCart } from '@/components/ds/FloatingCart';
import { formatMoney } from '@/components/ds/formatMoney';
import { KomaHeader } from '@/components/ds/KomaHeader';
import { KomiSearchField } from '@/components/ds/KomiSearchField';
import { KOMI_CITIES } from '@/components/ds/KomiCitySelector';
import { useKomiMotion } from '@/components/ds/KomiMotion';
import { KomaIcon } from '@/components/ds/KomaIcon';
import { KomiSymbolGlyph } from '@/components/ds/KomiSymbol';
import { KomandinhaLocal } from '@/components/ds/KomandinhaLocal';
import { KomaTabBarWeb, type KomaTabItem } from '@/components/ds/KomaTabBarWeb';
import { LocalDialog } from '@/components/ds/LocalDialog';
import { PaymentConfirmation } from '@/components/ds/PaymentConfirmation';
import { QuantityStepper } from '@/components/ds/QuantityStepper';
import { HomeDiscovery, HomePreferenceSheet } from '@/components/ds/HomeDiscovery';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { HOME_PREFERENCES_KEY, homeCollectionTitle, homeDiscover, homeRestaurantHeading, homeMarketPreview, homePreferenceOptions, readHomePreferences } from '@koma-b2c/domain/prototype-home-discovery';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { filterRestaurantMenu, menuCategories as listMenuCategories, restaurantCommercialInfo } from '@koma-b2c/domain/prototype-restaurant-menu';
import { RestaurantAvatar } from '@/components/ds/RestaurantAvatar';
import { LocalSheetHandle } from '@/components/ds/LocalSheetHandle';
import { HomeRestaurantCard } from '@/components/ds/HomeRestaurantCard';
import { HomeEditorialBanner } from '@/components/ds/HomeEditorialBanner';
import { HomeOffers, HomeQuickActions, HomeRecentAndOccasions, HomeLastOrder } from '@/components/ds/HomeFeed';
import { HomeAddressPanel, HomeNoticePanel, HomeOfferPanel } from '@/components/ds/HomePersonalPanels';
import dynamic from 'next/dynamic';
import { applyThemePreference, readThemePreference, type ThemePreference } from '@/components/ThemeSync';
import { deliveryModes, useConsumerCart } from './useConsumerCart';
import { useConsumerJournal } from './useConsumerJournal';
import { useHomePersonal } from './useHomePersonal';
import { ENTRY_V1_DEFAULTS, isEntryV1Preview } from '@koma-b2c/domain/entry-v1';
import { ENTRY_V1_WEB_FRAMES, ENTRY_V1_WEB_STILL, EntryOpeningV1 } from '@/components/ds/EntryOpeningV1';
import { ENTRY_V2_BG, isEntryV2Preview } from '@koma-b2c/domain/entry-v2';
import { ENTRY_V21_DEFAULTS, isEntryV21Preview } from '@koma-b2c/domain/entry-v21';
import { ENTRY_V2_WEB_DARK, ENTRY_V2_WEB_LAYERS, EntryOpeningV2 } from '@/components/ds/EntryOpeningV2';
import './consumer.css';
import './komi-journey.css';
import './opening-preflight.css';
import './komi-discovery.css';
import './komi-city.css';
import './komi-club-home.css';
import './komi-home-feed.css';

// A neutral paint is only opt-in; the standard app does not request the preview or its sprites.
const OPENING_PREFLIGHT = `(() => {
  const p = new URLSearchParams(location.search);
  if (p.size !== 1 || !['preview','mobile-v2'].includes(p.get('abertura')) || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (p.get('abertura') === 'mobile-v2') { const sprite = new Image(); sprite.src = '/brand/abertura/idle-00.png'; }
  document.documentElement.setAttribute('data-koma-opening-pending', '');
  setTimeout(() => document.documentElement.removeAttribute('data-koma-opening-pending'), 650);
})()`;
// Legacy V1 remains QA-only; V2.1 also covers normal cold entry.
const ENTRY_V1_QA_ENABLED = process.env.NEXT_PUBLIC_KOMI_ENTRY_V1_QA === '1';
const ENTRY_V1_PREFLIGHT = `(() => {
  const q = new URLSearchParams(location.search);
  if (location.pathname !== '/app' || q.size !== 1 || q.get('abertura') !== 'v1' || location.hash) return;
  const root = document.documentElement;
  root.style.setProperty('--koma-entry-v1-qa-bg', ${JSON.stringify(ENTRY_V1_DEFAULTS.background)});
  root.setAttribute('data-komi-entry-v1-pending', '');
  const frames = matchMedia('(prefers-reduced-motion: reduce)').matches
    ? [${JSON.stringify(ENTRY_V1_WEB_STILL)}] : ${JSON.stringify(ENTRY_V1_WEB_FRAMES)};
  for (const frame of frames) { const image = new Image(); image.src = frame; }
  setTimeout(() => {
    if (!root.hasAttribute('data-komi-entry-v1-pending')) return;
    root.removeAttribute('data-komi-entry-v1-pending');
    root.setAttribute('data-komi-entry-v1-expired', '');
  }, 850);
})()`;
const ENTRY_V2_QA_ENABLED = process.env.NEXT_PUBLIC_KOMI_ENTRY_V2_QA === '1';
const ENTRY_DEFAULT_ENABLED = process.env.NEXT_PUBLIC_KOMI_ENTRY_DEFAULT !== '0';
// Shared between first paint and hydration. Unknown query/hash may be an external destination.
const ENTRY_NORMAL_URL = `(location.pathname === '/app' && !location.hash && (q.size === 0 ||
  (${JSON.stringify(process.env.NODE_ENV === 'development')} && q.size === 1 && q.get('qa-campanhas') === 'varias')))`;
const ENTRY_V2_PREFLIGHT = `(() => {
  const q = new URLSearchParams(location.search);
  const normal = ${JSON.stringify(ENTRY_DEFAULT_ENABLED)} && ${ENTRY_NORMAL_URL};
  const variant = normal ? 'v2.1' : q.get('abertura');
  const qa = ${JSON.stringify(ENTRY_V2_QA_ENABLED)} && location.pathname === '/app' &&
    q.size === 1 && ['v2','v2.1'].includes(variant) && !location.hash;
  if (!normal && !qa) return;
  if (normal && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.style.setProperty('--koma-entry-v2-qa-bg', variant === 'v2.1' ? ${JSON.stringify(ENTRY_V21_DEFAULTS.background)} : ${JSON.stringify(ENTRY_V2_BG)});
  root.setAttribute('data-komi-entry-v2-pending', '');
  if (normal) root.setAttribute('data-komi-entry-v2-normal', '');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const artwork = reduced ? [${JSON.stringify(ENTRY_V2_WEB_DARK)}] : ${JSON.stringify(ENTRY_V2_WEB_LAYERS)};
  for (const source of artwork) { const image = new Image(); image.src = source; }
  setTimeout(() => {
    if (!root.hasAttribute('data-komi-entry-v2-pending')) return;
    root.removeAttribute('data-komi-entry-v2-pending');
    root.removeAttribute('data-komi-entry-v2-normal');
    root.setAttribute('data-komi-entry-v2-expired', '');
  }, 850);
})()`;
const LocalOpening = dynamic(() => import('@/components/ds/LocalOpening').then(module => module.LocalOpening), { ssr: false });

const MobileOpening = dynamic(() => import('@/components/ds/MobileOpening').then(module => module.MobileOpening), { ssr: false });

type ConsumerTab = 'inicio' | 'explorar' | 'registrar' | 'pedidos' | 'perfil';
const tabs: KomaTabItem[] = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'explorar', label: 'Explorar', icon: 'explore' },
  { id: 'registrar', label: 'Registrar', icon: 'journal' },
  { id: 'pedidos', label: 'Pedidos', icon: 'orders' },
  { id: 'perfil', label: 'Perfil', icon: 'profile' },
];
type RestaurantReturn = { id: string; tab: 'inicio' | 'explorar' | 'perfil' | 'pedidos'; scroll: number; trigger?: string; resultKey?: string; offset?: number; visit: number };
type RestaurantLayer = { type: 'info' } | { type: 'dish'; itemId: string };
const CITY_KEY = 'komi-home-city-v1';
const SAVED_KEY = 'komi-home-saved-v1';

const pendingAcceptance = 'aguardando aceite do restaurante';

type StorePhotoPreview = 'ia' | 'reais' | null;
const DISCOVERY_OPTIONS = homePreferenceOptions(SYNTHETIC_RESTAURANTS);
const PREFERENCE_IDS = DISCOVERY_OPTIONS.map(({ id }) => id);

const STORE_PHOTO_PREVIEW: Readonly<Partial<Record<string, string>>> = {
  'rest-01': '/images/store-photo-preview/brasa.webp',
  'rest-02': '/images/store-photo-preview/raiz.webp',
  'rest-03': '/images/store-photo-preview/cantina.webp',
  'rest-04': '/images/store-photo-preview/praca.webp',
};

function ordersAvailable(restaurant: PrototypeRestaurant) {
  return getStoreStatus(restaurant) === 'pedidos';
}

export default function ConsumerAppPage() {
  const [tab, setTab] = useState<ConsumerTab>('inicio');
  const [storePhotoPreview, setStorePhotoPreview] = useState<StorePhotoPreview>(null);
  const [openingPreview, setOpeningPreview] = useState<'preview'|'mobile-v2'|'v1'|'v2'|'v2.1'|null>(null);
  const closeOpening = useCallback(() => {
    document.documentElement.removeAttribute('data-koma-opening-pending');
    document.documentElement.removeAttribute('data-komi-entry-v1-pending');
    document.documentElement.removeAttribute('data-komi-entry-v2-pending');
    setOpeningPreview(null);
  }, []);
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const preview = query.get('abertura');
    if (process.env.NODE_ENV === 'development') {
      const photos = query.get('fotos');
      setStorePhotoPreview(photos === 'ia' || photos === 'reais' ? photos : null);
    }
    const root = document.documentElement;
    // The preflight marks only a fresh full document. An in-app remount cannot replay it.
    if (ENTRY_DEFAULT_ENABLED && root.hasAttribute('data-komi-entry-v2-normal') &&
        root.hasAttribute('data-komi-entry-v2-pending')) {
      root.removeAttribute('data-komi-entry-v2-normal');
      setOpeningPreview('v2.1');
      return;
    }
    const entryExpired = root.hasAttribute('data-komi-entry-v1-expired');
    if (!entryExpired && query.size === 1 && !window.location.hash &&
        isEntryV1Preview(window.location.pathname, Object.fromEntries(query), ENTRY_V1_QA_ENABLED)) setOpeningPreview('v1');
    if (!root.hasAttribute('data-komi-entry-v2-expired') && query.size === 1 && !window.location.hash &&
        isEntryV2Preview(window.location.pathname, Object.fromEntries(query), ENTRY_V2_QA_ENABLED)) setOpeningPreview('v2');
    if (!root.hasAttribute('data-komi-entry-v2-expired') && query.size === 1 && !window.location.hash &&
        isEntryV21Preview(window.location.pathname, Object.fromEntries(query), ENTRY_V2_QA_ENABLED)) setOpeningPreview('v2.1');
    if (query.size === 1 && !window.location.hash && (preview === 'preview' || preview === 'mobile-v2') &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setOpeningPreview(preview);
  }, []);
  const menuMotionTarget = useRef<HTMLElement>(null);
  const { play: playMenu, stop: stopMenu } = useKomiMotion();
  const [restaurant, setRestaurant] = useState<PrototypeRestaurant | null>(null);
  const restaurantId = restaurant?.id;
  useLayoutEffect(() => {
    if (restaurantId) playMenu(menuMotionTarget.current, 'menu');
    return stopMenu;
  }, [restaurantId, playMenu, stopMenu]);
  const [menuCategory, setMenuCategory] = useState('Todas');
  const [menuSearch, setMenuSearch] = useState('');
  const [storeInfoOpen, setStoreInfoOpen] = useState(false);
  const [menuDensity, setMenuDensity] = useState<'grid' | 'list'>('list');
  const [activeDish, setActiveDish] = useState<{ item: PrototypeMenuItem; restaurant: PrototypeRestaurant } | null>(null);
  const [clubPreviewOpen, setClubPreviewOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState<ClubBenefitCardData | null>(null);
  const [readOrderId, setReadOrderId] = useState<string>();
  const receiptCueSeen = useRef<string | undefined>(undefined);
  const [offersAfterCity, setOffersAfterCity] = useState(false);
  const { personal, updatePersonal } = useHomePersonal();
  const [interestOpen, setInterestOpen] = useState(false);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [city, setCity] = useState('Limoeiro do Norte');
  const [exploreQuery, setExploreQuery] = useState('');
  const [exploreMode, setExploreMode] = useState<CatalogResultMode>('restaurants');
  const [exploreOccasion, setExploreOccasion] = useState<ExploreOccasion | null>(null);
  const [guideFilters, setGuideFilters] = useState<GuideFilters>(EMPTY_GUIDE_FILTERS);
  const [guideFiltersOpen, setGuideFiltersOpen] = useState(false);
  const [category, setCategory] = useState('Todas');
  const [homeFilters, setHomeFilters] = useState<HomeFilter[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [autoRotateCampaigns, setAutoRotateCampaigns] = useState(true);
  useEffect(() => {
    try { setAutoRotateCampaigns(localStorage.getItem('komi-campaign-rotation-v1') !== 'off'); } catch { /* local storage may be disabled */ }
  }, []);
  function changeCampaignRotation(enabled: boolean) {
    setAutoRotateCampaigns(enabled);
    try { localStorage.setItem('komi-campaign-rotation-v1', enabled ? 'on' : 'off'); } catch { /* apply until reload */ }
  }
  const [profileTarget, setProfileTarget] = useState<'koma-clube' | 'local-appearance' | 'local-saved' | null>(null);
  const [savedOrigin, setSavedOrigin] = useState<'inicio' | 'explorar' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [discoveryPrefs, setDiscoveryPrefs] = useState<string[]>([]);
  const [discoveryMinute, setDiscoveryMinute] = useState<number | null>(null);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [clubDemo, setClubDemo] = useState<ReturnType<typeof readClubDemo>>(null);
  useEffect(() => {
    setClubDemo(readClubDemo(new URLSearchParams(window.location.search).get('clube'),
      process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_KOMI_CLUB_DEMO === '1'));
  }, []);

  const discoveryScroll = useRef(new Map<string, number>());
  useEffect(() => {
    try { setDiscoveryPrefs(readHomePreferences(JSON.parse(localStorage.getItem(HOME_PREFERENCES_KEY) ?? '[]'), PREFERENCE_IDS)); }
    catch { /* preference storage is optional */ }
    const tick = () => setDiscoveryMinute(localEditorialMinute(new Date()));
    tick(); const timer = window.setInterval(tick, 60_000);
    window.addEventListener('focus', tick);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', tick); };
  }, []);
  const [savedIds, setSavedIds] = useState(['rest-01']);
  const savedIdsRef = useRef(savedIds);
  useEffect(() => {
    try {
      const storedCity = localStorage.getItem(CITY_KEY);
      if (storedCity && KOMI_CITIES.some(({ value }) => value === storedCity)) setCity(storedCity);
      const storedIds: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? 'null');
      if (Array.isArray(storedIds)) {
        const valid = [...new Set(storedIds.filter((id): id is string =>
          typeof id === 'string' && SYNTHETIC_RESTAURANTS.some(store => store.id === id)))];
        savedIdsRef.current = valid;
        setSavedIds(valid);
      }
    } catch { /* Local preferences remain usable in-session. */ }
  }, []);
  const [journalTarget, setJournalTarget] = useState({ restaurantId: '', itemId: '' });
  const { journal, addVisit, toggleFavorite } = useConsumerJournal();
  const visited = getVisitedStores(journal.entries);
  const [toast, setToast] = useState('');
  const [themePref, setThemePref] = useState<ThemePreference>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabScroll = useRef<Partial<Record<ConsumerTab, number>>>({});
  const scrollTarget = useRef<number | null>(null);
  const savedReturnFocus = useRef<{ origin: 'inicio' | 'explorar'; match: string } | null>(null);
  const restaurantReturn = useRef<RestaurantReturn | null>(null);
  const visitSequence = useRef(0);
  const restaurantLayer = useRef<RestaurantLayer | null>(null);
  const pendingBack = useRef(false);
  const menuScrollBeforeLayer = useRef<number | null>(null);
  const restoreMenuScroll = useRef<number | null>(null);
  const restoreFocus = useRef<Pick<RestaurantReturn, 'trigger' | 'offset' | 'resultKey'> | undefined>(undefined);
  const menuHeading = useRef<HTMLHeadingElement>(null);
  const cart = useConsumerCart(showToast);

  useEffect(() => {
    const sync = () => {
      const preference = readThemePreference();
      setThemePref(preference);
      setResolvedTheme(document.documentElement.dataset.komaTheme === 'light' ? 'light' : 'dark');
    };
    sync();
    window.addEventListener('koma-theme-change', sync);
    return () => {
      window.removeEventListener('koma-theme-change', sync);
      if (toastTimeout.current) clearTimeout(toastTimeout.current);
    };
  }, []);

  const restoreRestaurant = useCallback(() => {
    const origin = restaurantReturn.current;
    if (!origin) return;
    restaurantReturn.current = null;
    restaurantLayer.current = null;
    menuScrollBeforeLayer.current = null;
    restoreMenuScroll.current = null;
    setStoreInfoOpen(false);
    scrollTarget.current = origin.scroll;
    restoreFocus.current = origin;
    setActiveDish(null);
    setRestaurant(null);
    setTab(origin.tab);
  }, []);

  useEffect(() => {
    if (!restaurantReturn.current && window.history.state?.komiRestaurant) {
      window.history.replaceState({ ...window.history.state, komiRestaurant: null, komiRestaurantLayer: null }, '');
    }
    if (window.history.state?.komiGuideFilters) {
      window.history.replaceState({ ...window.history.state, komiGuideFilters: null }, '');
    }
    function update(event: PopStateEvent) {
      pendingBack.current = false;
      setDrawerOpen(event.state?.komaHomeDrawer === true);
      setGuideFiltersOpen(event.state?.komiGuideFilters === true);
      const destination = event.state?.komiRestaurant as RestaurantReturn | undefined;
      const store = destination && SYNTHETIC_RESTAURANTS.find(entry => entry.id === destination.id);
      if (!destination || !store) { restoreRestaurant(); return; }

      const sameVisit = restaurantReturn.current?.visit === destination.visit;
      const layer = (event.state?.komiRestaurantLayer ?? null) as RestaurantLayer | null;
      if (!sameVisit) {
        restaurantReturn.current = destination;
        scrollTarget.current = 0;
        setMenuCategory('Todas');
        setMenuSearch('');
        setTab('inicio');
        setRestaurant(store);
      } else if (restaurantLayer.current && !layer) {
        restoreMenuScroll.current = menuScrollBeforeLayer.current;
      } else if (!restaurantLayer.current && layer) {
        menuScrollBeforeLayer.current = window.scrollY;
      }
      restaurantLayer.current = layer;
      setStoreInfoOpen(layer?.type === 'info');
      const item = layer?.type === 'dish' && store.menu.find(entry => entry.id === layer.itemId);
      setActiveDish(item ? { item, restaurant: store } : null);
    }
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.addEventListener('popstate', update);
    return () => {
      window.removeEventListener('popstate', update);
      window.history.scrollRestoration = previousScrollRestoration;
    };
  }, [restoreRestaurant]);

  useLayoutEffect(() => {
    if (scrollTarget.current !== null) {
      window.scrollTo(0, scrollTarget.current);
      scrollTarget.current = null;
    }
    if (restaurant) menuHeading.current?.focus({ preventScroll: true });
    const savedFocus = savedReturnFocus.current;
    if (!restaurant && savedFocus?.origin === tab) {
      savedReturnFocus.current = null;
      document.querySelector<HTMLElement>(savedFocus.match)?.focus({ preventScroll: true });
    }
    const origin = restoreFocus.current;
    restoreFocus.current = undefined;
    if (origin?.resultKey || origin?.trigger) {
      const selector = origin.resultKey ? `[data-catalog-result="${CSS.escape(origin.resultKey)}"]`
        : `[aria-label="${CSS.escape(origin.trigger!)}"]`;
      const trigger = document.querySelector<HTMLButtonElement>(selector);
      if (trigger && origin.offset !== undefined) {
        const { top, height } = trigger.getBoundingClientRect();
        const bottom = origin.offset + height;
        // Fractional scroll offsets round differently after Recentes mounts.
        // Nudge a nearly visible anchor inside the viewport without recentering it.
        const edgeCorrection = bottom >= innerHeight - 1 && bottom <= innerHeight + 1
          ? bottom - innerHeight + 1 : 0;
        window.scrollBy(0, top - origin.offset + edgeCorrection);
      }
      trigger?.focus({ preventScroll: true });
    }
  }, [tab, restaurant]);

  useLayoutEffect(() => {
    if (activeDish || storeInfoOpen || restoreMenuScroll.current === null) return;
    const offset = restoreMenuScroll.current;
    restoreMenuScroll.current = null;
    window.scrollTo(0, offset);
  }, [activeDish, storeInfoOpen]);

  useEffect(() => {
    if (tab !== 'perfil' || !profileTarget) return;
    const target = document.getElementById(profileTarget);
    if (target) {
      target.scrollIntoView({ block: 'start' });
      target.focus({ preventScroll: true });
    }
    setProfileTarget(null);
  }, [tab, profileTarget]);

  function openHomeDrawer() {
    if (drawerOpen) return;
    if (window.history.state?.komaHomeDrawer !== true) {
      window.history.pushState({ ...window.history.state, komaHomeDrawer: true }, '');
    }
    setDrawerOpen(true);
  }

  function closeHomeDrawer() {
    setDrawerOpen(false);
    if (window.history.state?.komaHomeDrawer === true) window.history.back();
  }

  function openGuideFilters() {
    if (window.history.state?.komiGuideFilters !== true) {
      window.history.pushState({ ...window.history.state, komiGuideFilters: true }, '');
    }
    setGuideFiltersOpen(true);
  }

  function closeGuideFilters() {
    setGuideFiltersOpen(false);
    if (window.history.state?.komiGuideFilters === true) backOnce();
  }

  function clearHomeFilters() {
    setHomeFilters([]);
    setCategory('Todas');
  }

  function takeShortcut(value: HomeShortcut) {
    closeHomeDrawer();
    if (value === 'preferences') { setPrefsOpen(true); return; }
    if (value === 'saved') { openSaved('inicio'); return; }
    if (value === 'club') { setClubPreviewOpen(true); return; }
    setProfileTarget('local-appearance');
    openTab('perfil');
  }

  function openSaved(origin: 'inicio' | 'explorar') {
    const source = document.activeElement;
    savedReturnFocus.current = {
      origin,
      match: origin === 'explorar' ? '[data-guide-saved-entry]' :
        source?.closest('[role="navigation"], nav') ? '.komi-quick-actions button[aria-label="Quero Provar"]' : '.komi-home-header [aria-label="Abrir atalhos"]',
    };
    setSavedOrigin(origin);
    setProfileTarget('local-saved');
    openTab('perfil');
  }

  function returnFromSaved() {
    if (!savedOrigin) return;
    openTab(savedOrigin);
    setSavedOrigin(null);
  }

  function showToast(message: string) {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToast(message);
    toastTimeout.current = setTimeout(() => setToast(''), 2700);
  }

  function openTab(id: ConsumerTab) {
    if (id !== 'perfil' && tab === 'perfil' && !restaurant) setSavedOrigin(null);
    if (id === tab && !restaurant) {
      window.scrollTo(0, 0);
      return;
    }
    if (restaurant) {
      window.history.replaceState({ ...window.history.state, komiRestaurant: null, komiRestaurantLayer: null }, '');
      restaurantReturn.current = null;
      restaurantLayer.current = null;
      menuScrollBeforeLayer.current = null;
      restoreMenuScroll.current = null;
      setStoreInfoOpen(false);
      setActiveDish(null);
    } else {
      tabScroll.current[tab] = window.scrollY;
    }
    scrollTarget.current = tabScroll.current[id] ?? 0;
    setRestaurant(null);
    setTab(id);
  }

  function openRestaurant(value: PrototypeRestaurant, item?: PrototypeMenuItem, source?: HTMLElement, directDish = false) {
    if (restaurantReturn.current || pendingBack.current) return;
    updatePersonal(previous => ({ ...previous, recentIds: recordRecent(previous.recentIds, value.id) }));
    const origin = tab === 'registrar' ? 'inicio' : tab;
    const trigger = source ?? document.activeElement;
    const label = trigger?.getAttribute('aria-label') ?? undefined;
    const toRestore: RestaurantReturn = {
      id: value.id, tab: origin, scroll: window.scrollY, visit: ++visitSequence.current,
      trigger: label,
      resultKey: trigger?.getAttribute('data-catalog-result') ?? undefined,
      offset: source?.getBoundingClientRect().top,
    };
    tabScroll.current[origin] = toRestore.scroll;
    restaurantReturn.current = toRestore;
    const directLayer: RestaurantLayer | null = directDish && item ? { type: 'dish', itemId: item.id } : null;
    window.history.pushState({ ...window.history.state, komiRestaurant: toRestore, komiRestaurantLayer: directLayer }, '');
    setTab('inicio');
    setMenuCategory('Todas');
    setMenuSearch('');
    setStoreInfoOpen(false);
    scrollTarget.current = 0;
    setRestaurant(value);
    if (item && directLayer) {
      restaurantLayer.current = directLayer;
      setActiveDish({ item, restaurant: value });
    } else if (item) openRestaurantLayer({ type: 'dish', itemId: item.id }, value, item, 0);
  }

  function openRestaurantLayer(layer: RestaurantLayer, store: PrototypeRestaurant, item?: PrototypeMenuItem, offset = window.scrollY) {
    if (restaurantLayer.current || pendingBack.current) return;
    restaurantLayer.current = layer;
    menuScrollBeforeLayer.current = offset;
    window.history.pushState({ ...window.history.state, komiRestaurantLayer: layer }, '');
    if (layer.type === 'info') setStoreInfoOpen(true);
    else if (item) setActiveDish({ item, restaurant: store });
  }

  function backOnce() {
    if (pendingBack.current) return;
    pendingBack.current = true;
    window.history.back();
  }

  function closeRestaurantLayer() {
    if (window.history.state?.komiRestaurantLayer) backOnce();
    else {
      restaurantLayer.current = null;
      setStoreInfoOpen(false);
      setActiveDish(null);
    }
  }

  function closeRestaurant() {
    if (window.history.state?.komiRestaurant) backOnce();
    else restoreRestaurant();
  }

  function toggleSaved(id: string) {
    const previous = savedIdsRef.current;
    const next = previous.includes(id) ? previous.filter(saved => saved !== id) : [...previous, id];
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(next)); }
    catch { showToast('Não foi possível atualizar Quero Provar. Tente novamente.'); return false; }
    savedIdsRef.current = next;
    setSavedIds(next);
    return true;
  }

  function chooseBrowseCity(value: string) {
    if (offersAfterCity && value !== 'Todas') setOffersAfterCity(true);
    if (value === city) { setCityPickerOpen(false); return; }
    setCity(value);
    try { localStorage.setItem(CITY_KEY, value); } catch { /* City still applies in-session. */ }
    setGuideFilters(EMPTY_GUIDE_FILTERS);
    setExploreOccasion(null);
    setExploreQuery('');
    setExploreMode('restaurants');
    clearHomeFilters();
    setSearchQuery('');
    tabScroll.current = {};
    if (tab !== 'explorar') openTab('inicio');
    window.scrollTo(0, 0);
    setCityPickerOpen(false);
  }
  const browse = useBrowseLocation({ active: (tab === 'inicio' || tab === 'explorar') && !restaurant, city,
    enabled: personal.browseByLocation === true,
    onUse: ({ city: detected }) => {
      updatePersonal(previous => ({ ...previous, browseByLocation: true }));
      chooseBrowseCity(detected);
    },
  });
  function switchToManualLocation() {
    browse.clear();
    if (personal.browseByLocation) updatePersonal(previous => ({ ...previous, browseByLocation: undefined }));
  }

  const query = normalizeExplore(searchQuery);
  const cityRestaurants = SYNTHETIC_RESTAURANTS.filter((entry) => city === 'Todas' || entry.city === city);
  const relevantCategories = getPrototypeDiscoveryCategories(cityRestaurants);
  const relevantHomeFilters = HOME_FILTERS.filter(({ id }) => homeFilters.includes(id) || cityRestaurants.some(store => matchesHomeFilters(store, [id])));
  const showCategories = relevantCategories.length > 1;
  const noCityRestaurants = city !== 'Todas' && cityRestaurants.length === 0;
  const restaurants = cityRestaurants.filter((entry) => (
    (category === 'Todas' || entry.category === category) &&
    matchesHomeFilters(entry, homeFilters) &&
    restaurantMatchesMarket(entry, query)
  ));
  const hasFilters = category !== 'Todas' || homeFilters.length > 0;
  const showHomeEditorial = tab === 'inicio' && !restaurant && !query;
  const showHomeBanner = showHomeEditorial && cityRestaurants.length > 0;
  const showSuggestions = showHomeBanner && !hasFilters;
  const clubHome = showHomeEditorial ? buildPrototypeClubHome(city, cityRestaurants, clubDemo) : null;
  const compactClubInvite = showCompactClubInvite(clubHome, showHomeBanner);
  const locationPoint = browse.position?.city === city ? browse.position.point : undefined;
  const nearby = orderNearby(restaurants, locationPoint);
  const storefront = showSuggestions ? homeMarketPreview(nearby.stores) : nearby.stores;
  const suggestions = showSuggestions ? homeDiscover(cityRestaurants, {
    city, minute: discoveryMinute, preferences: discoveryPrefs, exclude: storefront.map(({ id }) => id),
  }) : [];
  const sections = homeSections(city, cityRestaurants, personal.recentIds, [...storefront.map(store => store.id), ...suggestions.map(entry => entry.store.id)]);
  const address = activeDeliveryAddress(personal);
  const notices = homeNotices(personal, sections.offers, cart.order?.order_id, readOrderId);
  const incomingReceiptCue = notices.find(notice => notice.unread && !notice.offer)?.id;
  const menuCategories = listMenuCategories(restaurant?.menu ?? []);
  const menuItems = filterRestaurantMenu(restaurant?.menu ?? [], menuCategory, menuSearch);
  const restaurantStatus = restaurant ? getHomeRestaurantRow(restaurant) : null;
  const restaurantInfo = restaurant ? restaurantCommercialInfo(restaurant) : null;
  const dishStore = activeDish ? getHomeRestaurantRow(activeDish.restaurant) : null;
  const dishStoreNotice = dishStore?.availability === 'guia' ? 'Este restaurante não recebe pedidos pelo KÔMI.'
    : dishStore?.availability === 'indisponivel' ? 'Pedidos temporariamente indisponíveis.'
    : dishStore?.availability === 'fechada' ? 'Restaurante fechado.' : undefined;
  const cartOrderCode = cart.order?.order_id.slice(0, 8).toUpperCase();
  const lastOrderStore = SYNTHETIC_RESTAURANTS.find(entry => entry.id === cart.order?.restaurant_id);

  function enterGuide(intent: GuideIntent) {
    setGuideFilters(guideFiltersFromCollection(intent.collection ?? 'todas'));
    setExploreOccasion(intent.occasion ?? null);
    setExploreQuery(intent.query ?? '');
    setExploreMode(intent.mode ?? 'restaurants');
    openTab('explorar');
    scrollTarget.current = 0;
  }
  function openGuide() { enterGuide({}); }
  function openOrder(receipt: boolean) {
    if (receipt) cart.showLastOrder();
    else cart.dismissConfirmation();
    openTab('pedidos');
    scrollTarget.current = 0;
  }
  function openNotice(notice: HomeNotice) {
    setNoticesOpen(false);
    if (notice.offer) {
      updatePersonal(previous => ({ ...previous, readOffers: [notice.id, ...previous.readOffers.filter(id => id !== notice.id)].slice(0, 30) }));
      setOfferOpen(notice.offer);
    } else {
      setReadOrderId(notice.id);
      openOrder(true);
    }
  }
  function focusHomeSection(id: string) {
    const heading = document.getElementById(id);
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start' });
  }
  useEffect(() => {
    if (!offersAfterCity || city === 'Todas' || cityPickerOpen) return;
    const frame = requestAnimationFrame(() => {
      if (document.getElementById('home-offers-title')) focusHomeSection('home-offers-title');
      else {
        focusHomeSection(document.getElementById('local-restaurants') ? 'local-restaurants' : 'komi-city-empty-title');
        showToast('Sem benefícios demonstrativos disponíveis nesta cidade.');
      }
      setOffersAfterCity(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [offersAfterCity, city, cityPickerOpen]);

  function registerVisit(store: PrototypeRestaurant, item?: PrototypeMenuItem) {
    setJournalTarget({ restaurantId: store.id, itemId: item?.id ?? '' });
    setActiveDish(null);
    openTab('registrar');
    scrollTarget.current = 0;
  }

  return (
    <main className={restaurant ? 'local-app komi-consumer komi-menu-view' : tab === 'inicio' ? 'local-app local-inicio komi-consumer komi-market-home' : tab === 'explorar' ? 'local-app local-inicio local-explore komi-consumer' : 'local-app komi-consumer'}>
      <script dangerouslySetInnerHTML={{ __html: OPENING_PREFLIGHT }} />
      {ENTRY_V1_QA_ENABLED && <script dangerouslySetInnerHTML={{ __html: ENTRY_V1_PREFLIGHT }} />}
      {(ENTRY_DEFAULT_ENABLED || ENTRY_V2_QA_ENABLED) && <script dangerouslySetInnerHTML={{ __html: ENTRY_V2_PREFLIGHT }} />}
      {ENTRY_V2_QA_ENABLED && openingPreview === 'v2' && <EntryOpeningV2 onDone={closeOpening} />}
      {(ENTRY_DEFAULT_ENABLED || ENTRY_V2_QA_ENABLED) && openingPreview === 'v2.1' && <EntryOpeningV2 settingsV21={ENTRY_V21_DEFAULTS} onDone={closeOpening} />}
      {openingPreview === 'v1' && <EntryOpeningV1 onDone={closeOpening} />}
      {openingPreview === 'preview' && <LocalOpening theme={resolvedTheme} onDone={closeOpening} />}
      {openingPreview === 'mobile-v2' && <MobileOpening theme={resolvedTheme} onDone={closeOpening} />}
      <KomaHeader
        compact={(tab === 'inicio' || tab === 'explorar') && !restaurant}
        quiet={tab === 'registrar' || tab === 'pedidos' || tab === 'perfil'}
        cityFilter={city}
        cityPickerOpen={cityPickerOpen}
        onCityPickerOpen={open => { setCityPickerOpen(open); if (!open) { setOffersAfterCity(false); browse.cancel(); } }}
        onCityChange={chooseBrowseCity}
        browseLocation={{ enabled: personal.browseByLocation === true, pending: browse.pending, message: browse.message,
          locate: browse.locate, onManual: switchToManualLocation, current: browse.currentChoice, recent: browse.recent, onClearRecent: browse.clearRecent, onAddress: (address) => {
            switchToManualLocation();
            browse.useAddress(address);
            chooseBrowseCity(address.location.city);
          } }}
        searchQuery={tab === 'explorar' ? exploreQuery : searchQuery}
        homeShortcuts={tab === 'inicio' && !restaurant ? { open: drawerOpen, onOpen: openHomeDrawer } : undefined}
        homeActions={tab === 'inicio' && !restaurant ? { unread: notices.filter(notice => notice.unread).length,
          receiptCue: incomingReceiptCue !== receiptCueSeen.current ? incomingReceiptCue : undefined,
          onReceiptCue: () => { receiptCueSeen.current = incomingReceiptCue; },
          onDishSearch: () => enterGuide({ query: searchQuery, mode: 'dishes' }) } : undefined}
        searchLabel={tab === 'inicio' && !restaurant ? 'Buscar restaurante' : undefined}
        searchPlaceholder={tab === 'explorar' ? 'Buscar prato ou restaurante' : tab === 'inicio' && !restaurant ? 'Buscar restaurante' : undefined}
        onSearchChange={(value) => {
          if (tab === 'explorar') {
            setExploreQuery(value);
            return;
          }
          setSearchQuery(value);
          if (tab !== 'inicio' || restaurant) openTab('inicio');
        }}
        onNotifyClick={() => setNoticesOpen(true)}
        onProfileClick={() => openTab('perfil')}
      />
      {drawerOpen && tab === 'inicio' && !restaurant && <HomeShortcuts autoRotate={autoRotateCampaigns} onRotationChange={changeCampaignRotation} onClose={closeHomeDrawer} onSelect={takeShortcut} />}
      {addressOpen && <HomeAddressPanel personal={personal} city={city} onUpdate={updatePersonal} onClose={() => setAddressOpen(false)} />}
      {noticesOpen && <HomeNoticePanel notices={notices} enabled={personal.offerNotices}
        onToggle={value => updatePersonal(previous => ({ ...previous, offerNotices: value }))}
        onOpen={openNotice} onClose={() => setNoticesOpen(false)} />}
      {offerOpen && <HomeOfferPanel offer={offerOpen} onClose={() => setOfferOpen(null)} onDish={() => {
        const store = cityRestaurants.find(entry => entry.id === offerOpen.restaurantId);
        const item = store?.menu.find(entry => entry.id === offerOpen.itemId);
        setOfferOpen(null);
        const source = document.querySelector<HTMLElement>(`[data-home-offer="${CSS.escape(offerOpen.id)}"]`) ?? undefined;
        if (store && item) openRestaurant(store, item, source);
      }} />}
      <div role="status" className="local-toast">{toast && <span>{toast}</span>}</div>
      <div role="tabpanel" id={`local-panel-${tab}`} aria-labelledby={`local-tab-${tab}`}>
        {tab === 'inicio' && restaurant && (
          <section className="local-menu" ref={menuMotionTarget}>
            {restaurantStatus && restaurantInfo && <header className="komi-store-head">
              <div className="komi-store-summary">
                <button type="button" className="local-icon-button" aria-label="Voltar" onClick={closeRestaurant}><KomaIcon name="back" size={22} /></button>
                <RestaurantAvatar photoUrl={restaurantStatus.thumbnailUrl} warm={restaurant.category === 'Marmitaria'} />
                <div>
                  <h1 ref={menuHeading} tabIndex={-1}>{restaurant.name}</h1>
                  <p>{restaurant.category} · {restaurant.neighborhood}, {restaurant.city}</p>
                  {restaurantStatus.hasRating && <p className="koma-num"><KomaIcon name="verified" size={13} /> {restaurant.verifiedRating?.toLocaleString('pt-BR')} · {restaurant.verifiedCount} avaliações verificadas</p>}
                </div>
              </div>
              <p className="komi-store-state"><span className="komi-availability" data-state={restaurantStatus.availability}><i aria-hidden="true" />{restaurantStatus.stateLabel}</span>
                {restaurantStatus.stateDetail && <span> · {restaurantStatus.stateDetail}</span>}
                {ordersAvailable(restaurant) && restaurantInfo.modalities.length > 0 && <span> · {restaurantInfo.modalities.map(mode => mode === 'Delivery' ? 'Entrega' : mode).join(' · ')}</span>}
              </p>
              <div className="komi-store-actions">
                <button type="button" className="local-text-button" onClick={() => openRestaurantLayer({ type: 'info' }, restaurant)}>Informações da loja <KomaIcon name="arrow" size={15} /></button>
                <button type="button" className="local-text-button" aria-pressed={savedIds.includes(restaurant.id)} onClick={() => toggleSaved(restaurant.id)}>
                  <KomaIcon name="bookmark" size={17} />{savedIds.includes(restaurant.id) ? 'Salvo' : 'Quero Provar'}
                </button>
                <button type="button" className="local-text-button" onClick={() => registerVisit(restaurant)}>
                  <KomaIcon name="journal" size={17} /> Registrar visita
                </button>
              </div>
            </header>}
            {storeInfoOpen && restaurantStatus && restaurantInfo && <LocalDialog label="Informações da loja" onClose={closeRestaurantLayer} sheet dismissOnBackdrop className="komi-home-detail">
              <LocalSheetHandle onDismiss={closeRestaurantLayer} />
              <header className="komi-detail-header"><h2>Informações da loja</h2><button type="button" className="local-text-button" onClick={closeRestaurantLayer}>Fechar</button></header>
              <p><strong>{restaurant.name}</strong><br />{restaurantStatus.stateLabel}{restaurantStatus.stateDetail && ` · ${restaurantStatus.stateDetail}`}</p>
              <dl className="komi-store-info">
                <dt>Localização</dt><dd>{restaurantInfo.address ?? `${restaurant.neighborhood}, ${restaurant.city}`}</dd>
                <dt>Horários</dt><dd>{restaurantInfo.hours.length ? <ul>{restaurantInfo.hours.map(({ day, summary }) => <li key={day}>{day}: {summary}</li>)}</ul> : 'Horários por dia não informados.'}</dd>
                {restaurantInfo.modalities.length > 0 && <><dt>Modalidades</dt><dd>{restaurantInfo.modalities.map(mode => mode === 'Delivery' ? 'Entrega' : mode).join(' · ')}</dd></>}
                {restaurantInfo.minimumCents !== null && restaurantInfo.minimumCents > 0 && <><dt>Pedido mínimo</dt><dd className="koma-num">{formatMoney(restaurantInfo.minimumCents)}</dd></>}
                {restaurantStatus.estimate && <><dt>Prazo de entrega</dt><dd>{restaurantStatus.estimate}</dd></>}
                {restaurantStatus.feeCents !== null && <><dt>Taxa de entrega</dt><dd className="koma-num">{formatMoney(restaurantStatus.feeCents)}</dd></>}
                {restaurantInfo.conditions.length > 0 && <><dt>Condições</dt><dd><ul>{restaurantInfo.conditions.map(label => <li key={label}>{label}</li>)}</ul></dd></>}
              </dl>
            </LocalDialog>}
            {!!menuCategories.length ? (
              <>
                <KomiSearchField menu label="Buscar no cardápio" placeholder="Buscar no cardápio" value={menuSearch} onChange={setMenuSearch} />
                <div className="komi-menu-tools">
                  <div className="komi-menu-categories" role="group" aria-label="Categorias do cardápio">
                    {['Todas', ...menuCategories].map((option) => (
                      <button
                        key={option} type="button" aria-pressed={menuCategory === option} onClick={() => setMenuCategory(option)}
                        className={menuCategory === option ? 'koma-btn' : 'koma-btn-secondary'}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  <div className="komi-menu-layout" role="group" aria-label="Visualização do cardápio">
                    <button type="button" aria-label="Visualização em grade horizontal" aria-pressed={menuDensity === 'grid'} className="local-icon-button" onClick={() => setMenuDensity('grid')}>
                      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="4" width="7" height="16" rx="2" /><rect x="14" y="4" width="7" height="16" rx="2" /></svg>
                    </button>
                    <button type="button" aria-label="Visualização em lista" aria-pressed={menuDensity === 'list'} className="local-icon-button" onClick={() => setMenuDensity('list')}>
                      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
                    </button>
                  </div>
                </div>
                {!menuItems.length && <p role="status">Nenhum item encontrado no cardápio.</p>}
                {listMenuCategories(menuItems).map((option) => (
                  <section key={option}>
                    <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>{option}</h2>
                    <div style={menuDensity === 'grid'
                      ? { display: 'flex', gap: 10, overflowX: 'auto', padding: 3 }
                      : { display: 'grid', gap: 0 }}>
                      {menuItems.filter((item) => item.category === option).map((item) => {
                        const simpleLine = cart.bag?.restaurant.id === restaurant.id
                          ? cart.bag.lines.find(({ itemId, configuration }) => itemId === item.id && !configuration.sizeId && !configuration.addonIds?.length)
                          : undefined;
                        return (
                          <EditorialDishCard
                            key={item.id}
                            item={item}
                            cartQty={simpleLine?.quantity ?? 0}
                            orderingAvailable={ordersAvailable(restaurant)}
                            layout={menuDensity}
                            onOpenDetail={() => openRestaurantLayer({ type: 'dish', itemId: item.id }, restaurant, item)}
                            onQuickAdd={() => cart.placeItem(restaurant, { itemId: item.id, configuration: {}, quantity: 1 })}
                            onDecrement={() => simpleLine && cart.updateQuantity(simpleLine.id, -1)}
                            onIncrement={() => simpleLine && cart.updateQuantity(simpleLine.id, 1)}
                          />
                        );
                      })}
                    </div>
                  </section>
                ))}
              </>
            ) : <p className="local-demo">{restaurant.isPartner ? 'Cardápio ainda não disponível.' : 'Só no Guia. Você pode conhecer o restaurante, mas ele não recebe pedidos pelo KÔMI.'}</p>}
          </section>
        )}

        {tab === 'explorar' && (
          <ExploreGallery key={city} restaurants={cityRestaurants} query={exploreQuery} showCity={city === 'Todas'} mode={exploreMode} onModeChange={setExploreMode} saved={savedIds}
            visited={visited} filters={guideFilters} onFilterChange={setGuideFilters} filtersOpen={guideFiltersOpen}
            onOpenFilters={openGuideFilters} onCloseFilters={closeGuideFilters}
            occasion={exploreOccasion} onOccasionChange={setExploreOccasion} onClearSearch={() => { setExploreQuery(''); document.querySelector<HTMLInputElement>('input[type=search]')?.focus(); }}
            onChooseCity={() => setCityPickerOpen(true)}
            onOpen={(store, item, source) => openRestaurant(store, item, source, Boolean(item))} onSave={toggleSaved} onSaved={() => openSaved('explorar')} />
        )}

        {tab === 'inicio' && !restaurant && (
          <section className="local-home local-home--compact-filters">
            {browse.suggestion && <div className="komi-place-suggestion" role="status">
              Você parece estar em {browse.suggestion.city}.
              <button type="button" className="local-text-button" onClick={browse.accept}>Ver restaurantes de {browse.suggestion.city}</button>
            </div>}
            {showHomeBanner && <HomeEditorialBanner autoRotate={autoRotateCampaigns} hideClub={!!clubHome} city={city} categories={relevantCategories.map(({ id }) => id)} onExplore={enterGuide} onClub={() => takeShortcut('club')} blocked={drawerOpen || prefsOpen || cityPickerOpen || clubPreviewOpen || interestOpen || addressOpen || noticesOpen || offerOpen !== null || openingPreview !== null} />}
            {showHomeBanner && <HomeQuickActions onGuide={enterGuide} onOccasions={() => {
              if (showSuggestions && sections.occasions.length) focusHomeSection('home-occasion-title');
              else openGuide();
            }} onSaved={() => takeShortcut('saved')} />}
            {showCategories && (
            <div className="local-categories" role="group" aria-label="Categorias gastronômicas">
              {relevantCategories.map((entry) => (
                <CategoryItem key={entry.id} id={entry.id} label={MARKET_CATEGORY_LABELS[entry.id] ?? entry.label} active={category === entry.id} onSelect={() => setCategory(current => current === entry.id ? 'Todas' : entry.id)} />
              ))}
            </div>
            )}

            {noCityRestaurants ? <section className="komi-city-empty" aria-labelledby="komi-city-empty-title">
              <div key={city} className="komi-city-postmark" aria-hidden="true">
                <img className="komi-city-postmark-face" src="/brand/entry-v2/face.png" width={128} height={59} alt="" />
                <img className="komi-city-postmark-steam" src="/brand/entry-v2/smoke.png" width={128} height={59} alt="" />
              </div>
              <div><h1 id="komi-city-empty-title" tabIndex={-1}>Ainda não chegamos a {city}</h1>
                <p>Diz pra gente onde você quer ver o KÔMI.</p>
                <button type="button" className="local-text-button" onClick={() => setInterestOpen(true)}>Quero o KÔMI na minha cidade <KomaIcon name="arrow" size={16} /></button>
              </div>
            </section> : <section className="local-section" aria-labelledby="local-restaurants">
              <div className="local-section-head">
                <h1 id="local-restaurants" tabIndex={-1}>{query ? 'Restaurantes encontrados' : nearby.ordered ? 'Restaurantes mais próximos' : homeRestaurantHeading(city)}</h1>
                {!query && (
                  <button className="local-text-button" type="button" onClick={openGuide}>
                    Ver todos <KomaIcon name="arrow" size={16} />
                  </button>
                )}
              </div>
              {nearby.ordered && <p className="komi-nearby-note">
                Por distância em linha reta · Catálogo de demonstração
                {personal.lastOrderCity && personal.lastOrderCity !== city && ` · Último pedido em ${personal.lastOrderCity}`}
              </p>}
              {(relevantHomeFilters.length > 0 || (hasFilters && storefront.length > 0)) && <div className="local-home-pills" role="group" aria-label="Filtros de restaurantes">
                {relevantHomeFilters.map(({ id, label }) => (
                  <button type="button" key={id} aria-pressed={homeFilters.includes(id)} onClick={() => setHomeFilters((value) => toggleHomeFilter(value, id))}>
                    <span>{label}</span>
                  </button>
                ))}
                {hasFilters && storefront.length > 0 && <button type="button" className="local-home-clear-pills" aria-label="Limpar filtros" onClick={clearHomeFilters}>Limpar</button>}
              </div>}
              {storePhotoPreview && <p className="local-demo">{storePhotoPreview === 'ia' ? 'Prévia · fachadas fictícias geradas com IA' : 'Prévia · fotos reais ilustrativas'}</p>}
              {storefront.length > 0 ? (
                <div className="home-restaurant-list">
                  {storefront.map((entry) => (
                    <HomeRestaurantCard key={entry.id} restaurant={entry} showCity={city === 'Todas'} saved={savedIds.includes(entry.id)}
                      previewPhotoUrl={storePhotoPreview ? STORE_PHOTO_PREVIEW[entry.id]?.replace('/store-photo-preview/', storePhotoPreview === 'ia' ? '/store-photo-preview/ia/' : '/store-photo-preview/') : undefined}
                      onToggleSave={() => toggleSaved(entry.id)} onOpen={() => openRestaurant(entry)} />
                  ))}
                </div>
              ) : (
                <div className="local-empty">
                  {query || hasFilters ?
                    <KomiSymbolGlyph name="busca" signal="home-no-results" enter onSight size={28} /> :
                    <KomandinhaLocal />}
                  <p role="status">{query ? 'Nenhum restaurante encontrado para essa busca.' : hasFilters ? 'Nenhum restaurante com esses filtros.' : 'Nenhum restaurante com pedidos pelo KÔMI nesta cidade.'}</p>
                  {(query || hasFilters) && <button type="button" className="local-text-button" onClick={() => {
                    clearHomeFilters();
                    setSearchQuery('');
                  }}>{query ? (hasFilters ? 'Limpar busca e filtros' : 'Limpar busca') : 'Limpar filtros'}</button>}
                </div>
              )}
            </section>}

            {clubHome && <ClubStrip key={clubHome.state} city={city} view={clubHome} compact={compactClubInvite} onLearnMore={() => setClubPreviewOpen(true)} />}
            {showSuggestions && <HomeRecentAndOccasions sections={sections} onRestaurant={(store, source) => openRestaurant(store, undefined, source)} onGuide={enterGuide} />}
            {showSuggestions && <HomeDiscovery title={homeCollectionTitle(suggestions, discoveryMinute)} city={city} scrollMemory={discoveryScroll} items={suggestions} savedIds={savedIds} onSave={toggleSaved}
              onOpen={(store, source) => openRestaurant(store, undefined, source)} />}
            {showHomeBanner && !hasFilters && (sections.offers.length > 0 || city === 'Todas') && <HomeOffers offers={sections.offers} allCities={city === 'Todas'}
              onChooseCity={() => { setOffersAfterCity(true); setCityPickerOpen(true); }} onOffer={setOfferOpen} />}
            {showHomeEditorial && !hasFilters && cart.order && !cart.bag && <HomeLastOrder onOpen={() => openOrder(true)} />}
            {showSuggestions && sections.remaining.length > 0 && <section className="komi-feed-block" aria-labelledby="home-more-title">
              <h2 id="home-more-title">Mais restaurantes</h2>
              <div className="home-restaurant-list">
                {sections.remaining.map(entry => <HomeRestaurantCard key={entry.id} restaurant={entry} showCity={city === 'Todas'} saved={savedIds.includes(entry.id)}
                  onToggleSave={() => toggleSaved(entry.id)} onOpen={source => openRestaurant(entry, undefined, source)} />)}
              </div>
            </section>}
            {clubPreviewOpen && <ClubHomePreview city={city} view={clubHome ?? buildPrototypeClubHome(city, cityRestaurants, clubDemo)} onClose={() => setClubPreviewOpen(false)} />}
            {interestOpen && noCityRestaurants && <CityInterest city={city} onClose={() => setInterestOpen(false)} />}

            {prefsOpen && <HomePreferenceSheet preferences={discoveryPrefs} options={DISCOVERY_OPTIONS}
              onClose={() => setPrefsOpen(false)} onApply={(value) => {
                const next = readHomePreferences(value, PREFERENCE_IDS);
                setDiscoveryPrefs(next);
                try { localStorage.setItem(HOME_PREFERENCES_KEY, JSON.stringify(next)); } catch { /* still works in-session */ }
                setPrefsOpen(false);
                showToast(next.length ? 'Preferências atualizadas' : 'Preferências removidas');
              }} />}
          </section>
        )}

        {tab === 'registrar' && (
          <ConsumerJournal initialRestaurantId={journalTarget.restaurantId} initialItemId={journalTarget.itemId} journal={journal} onSave={draft => {
            if (!addVisit(draft)) return false;
            showToast('Experiência salva no diário');
            return true;
          }} />
        )}

        {tab === 'pedidos' && (
          cart.showConfirmation && cart.order && cartOrderCode ? (
            <PaymentConfirmation
              orderCode={cartOrderCode}
              totalCents={cart.order.total_cents}
              modality={cart.order.fulfillment_modality}
              operationalStatus={pendingAcceptance}
              restaurantName={lastOrderStore?.name}
              onOpenMenu={lastOrderStore ? () => openRestaurant(lastOrderStore) : undefined}
              onBackToHome={() => { cart.dismissConfirmation(); openTab('inicio'); }}
            />
          ) : (
            <section className="komi-journey komi-bag">
              <header className="komi-journey-heading"><div><h1>Sua Sacola</h1>{cart.bag && <p>{cart.bag.restaurant.name}</p>}</div></header>
              {cart.bag ? (
                <>
                  <h2>Como receber</h2>
                  <div role="group" aria-label="Como receber" className="komi-bag-modes">
                    {cart.bag.restaurant.modalities.map((mode) => (
                      <button key={mode} type="button" disabled={cart.busy} aria-pressed={cart.modality === deliveryModes[mode]}
                        className={cart.modality === deliveryModes[mode] ? 'koma-btn' : 'koma-btn-secondary'}
                        onClick={() => cart.setModality(deliveryModes[mode])}>{mode}</button>
                    ))}
                  </div>
                  {cart.modality === 'delivery' && <div className="komi-checkout-address">
                    <div><strong>Endereço de entrega</strong><small>{address ? deliveryAddressLine(address) : 'Nenhum endereço selecionado.'}</small>
                      {address && address.city !== cart.bag.restaurant.city && <small role="status">Endereço de outra cidade. A entrega é simulada.</small>}
                    </div>
                    <button type="button" className="local-text-button" onClick={() => setAddressOpen(true)}>{address ? 'Trocar endereço' : 'Selecionar endereço'}</button>
                  </div>}
                  <div>
                    {cart.bag.lines.map((line) => (
                      <div key={line.id} className="local-order-line">
                        <div><b>{line.name}</b>{line.summary && <p className="local-demo">{line.summary}</p>}</div>
                        <strong>{formatMoney(line.unitPriceCents * line.quantity)}</strong>
                        <QuantityStepper compact qty={line.quantity} itemName={line.name} incrementDisabled={cart.busy || line.quantity >= line.quantityLimit}
                          decrementDisabled={cart.busy} onDecrement={() => cart.updateQuantity(line.id, -1)} onIncrement={() => cart.updateQuantity(line.id, 1)} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
                    <span>Taxa de serviço KÔMI</span><strong>R$ 0,00</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 22 }}>
                    <strong>Total da simulação</strong><strong>{formatMoney(cart.totalCents)}</strong>
                  </div>
                  {cart.error && <p role="alert" style={{ margin: 0, color: 'var(--koma-danger-text)' }}>{cart.error}</p>}
                  <button type="button" className="koma-btn" disabled={cart.busy} onClick={async () => {
                    if (!cart.bag) return;
                    const orderCity = cityFromCompletedOrder(cart.modality, cart.bag.restaurant.city, address?.city);
                    if (await cart.checkout()) updatePersonal(previous => ({ ...previous, lastOrderCity: orderCity }));
                  }}>
                    <KomaIcon name="checked" size={20} /> {cart.busy ? 'Validando sacola…' : 'Finalizar Pedido (Simulado)'}
                  </button>
                </>
              ) : (
                <div className="local-empty komi-bag-empty"><KomandinhaLocal /><p>Sacola vazia.</p>
                  <button type="button" className="koma-btn-secondary" onClick={openGuide}>Explorar restaurantes</button>
                </div>
              )}
              {cartOrderCode && <div className="komi-journey-row">
                <span><strong>Último pedido simulado #{cartOrderCode}</strong><small>{pendingAcceptance}</small></span>
                <button type="button" className="local-text-button" onClick={cart.showLastOrder}>Ver pedido</button>
              </div>}
            </section>
          )
        )}

        {tab === 'perfil' && (
          <section className="komi-journey">
            <ConsumerTaste journal={journal} savedIds={savedIds} onFavorite={toggleFavorite} onOpen={openRestaurant}
              onDiary={() => openTab('registrar')} onRemoveSaved={toggleSaved}
              savedBack={savedOrigin ? { label: savedOrigin === 'inicio' ? 'Voltar ao início' : 'Voltar ao Guia', run: returnFromSaved } : undefined} />
            <div id="local-appearance" tabIndex={-1} className="koma-card">
              <h3>Aparência</h3>
              <div role="group" aria-label="Tema" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {([['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']] as const).map(([preference, label]) => (
                  <button key={preference} type="button" aria-pressed={themePref === preference}
                    className={themePref === preference ? 'koma-btn' : 'koma-btn-secondary'}
                    onClick={() => { setThemePref(preference); applyThemePreference(preference); }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div id="koma-clube" tabIndex={-1} className="koma-card">
              <KomaIcon name="club" size={34} color="var(--koma-accent-text)" />
              <h3>Clube KÔMI</h3>
              <p>{formatMoney(KOMA_CLUBE_PLANS.monthlyCents)}/mês ou {formatMoney(KOMA_CLUBE_PLANS.annualCents)}/ano</p>
              <p className="local-demo">Ofertas são dos restaurantes parceiros. Não há ofertas ativas nesta demonstração.</p>
            </div>
          </section>
        )}
      </div>

      {tab !== 'pedidos' && cart.bag && (
        <FloatingCart totalCount={cart.totalCount} totalCents={cart.totalCents} pulseKey={cart.pulse}
          restaurantName={cart.bag.restaurant.name} onOpenCart={() => openTab('pedidos')} />
      )}
      {activeDish && (
        <DishDetail item={activeDish.item} restaurantName={activeDish.restaurant.name} orderingAvailable={ordersAvailable(activeDish.restaurant)} orderingUnavailableReason={dishStoreNotice}
          onAdd={(dish) => cart.placeItem(activeDish.restaurant, dish)} onClose={closeRestaurantLayer}
          onRegister={() => registerVisit(activeDish.restaurant, activeDish.item)} />
      )}
      {cart.replacement && cart.bag && (
        <LocalDialog label="Trocar de restaurante?" onClose={cart.cancelReplacement}>
          <div className="local-exchange">
            <KomaIcon name="bag" size={33} />
            <h2>Trocar de restaurante?</h2>
            <p>Sua sacola é de <strong>{cart.bag.restaurant.name}</strong>. Para pedir de <strong>{cart.replacement.restaurant.name}</strong>, confirme a troca e os itens atuais serão removidos.</p>
            <div className="local-exchange-actions">
              <button type="button" className="koma-btn-secondary" onClick={cart.cancelReplacement}>Manter sacola</button>
              <button type="button" className="koma-btn" onClick={cart.acceptReplacement}>Trocar sacola</button>
            </div>
          </div>
        </LocalDialog>
      )}
      <KomaTabBarWeb items={tabs.map((entry) => entry.id === 'pedidos' ? { ...entry, badgeCount: cart.totalCount || undefined } : entry)}
        activeId={tab} onSelect={(id) => openTab(id as ConsumerTab)} />
    </main>
  );
}
