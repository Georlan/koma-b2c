'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  getPrototypeDiscoveryCategories, KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS,
  type PrototypeMenuItem, type PrototypeRestaurant,
} from '@koma-b2c/domain';
import { ClubHomePreview, ClubStrip } from '@/components/ds/ClubStrip';
import { CityInterest } from '@/components/ds/CityInterest';
import { buildPrototypeClubHome, readClubDemo } from '@koma-b2c/domain/prototype-club-home';
import { CategoryItem } from '@/components/ds/CategoryItem';
import { DishDetail } from '@/components/ds/DishDetail';
import { EditorialDishCard } from '@/components/ds/EditorialDishCard';
import { restaurantMatchesMarket, MARKET_CATEGORY_LABELS, normalizeExplore, type StoreCollection } from '@koma-b2c/domain/prototype-explore';
import { HOME_FILTERS, matchesHomeFilters, toggleHomeFilter, type HomeFilter } from '@koma-b2c/domain/prototype-home-filters';
import { HomeShortcuts, type HomeShortcut } from '@/components/ds/HomeShortcuts';
import { ExploreGallery } from '@/components/ds/ExploreGallery';
import { FloatingCart } from '@/components/ds/FloatingCart';
import { formatMoney } from '@/components/ds/formatMoney';
import { KomaHeader } from '@/components/ds/KomaHeader';
import { KOMI_CITIES } from '@/components/ds/KomiCitySelector';
import { KomaIcon } from '@/components/ds/KomaIcon';
import { KomandinhaLocal } from '@/components/ds/KomandinhaLocal';
import { KomaTabBarWeb, type KomaTabItem } from '@/components/ds/KomaTabBarWeb';
import { LocalDialog } from '@/components/ds/LocalDialog';
import { PaymentConfirmation } from '@/components/ds/PaymentConfirmation';
import { QuantityStepper } from '@/components/ds/QuantityStepper';
import { RestaurantArt } from '@/components/ds/RestaurantCard';
import { HomeDiscovery, HomePreferenceSheet } from '@/components/ds/HomeDiscovery';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { HOME_PREFERENCES_KEY, homeCollectionTitle, homeDiscover, homeRestaurantHeading, homeMarketPreview, homePreferenceOptions, readHomePreferences } from '@koma-b2c/domain/prototype-home-discovery';
import { HomeRestaurantCard } from '@/components/ds/HomeRestaurantCard';
import { HomeEditorialBanner } from '@/components/ds/HomeEditorialBanner';
import dynamic from 'next/dynamic';
import { applyThemePreference, readThemePreference, type ThemePreference } from '@/components/ThemeSync';
import { deliveryModes, useConsumerCart } from './useConsumerCart';
import './consumer.css';
import './opening-preflight.css';
import './komi-discovery.css';
import './komi-city.css';
import './komi-club-home.css';

// A neutral paint is only opt-in; the standard app does not request the preview or its sprites.
const OPENING_PREFLIGHT = `(() => {
  const p = new URLSearchParams(location.search);
  if (p.size !== 1 || !['preview','mobile-v2'].includes(p.get('abertura')) || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (p.get('abertura') === 'mobile-v2') { const sprite = new Image(); sprite.src = '/brand/abertura/idle-00.png'; }
  document.documentElement.setAttribute('data-koma-opening-pending', '');
  setTimeout(() => document.documentElement.removeAttribute('data-koma-opening-pending'), 650);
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
type RestaurantReturn = { id: string; tab: 'inicio' | 'explorar' | 'perfil'; scroll: number; trigger?: string };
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
  return restaurant.isOpen && restaurant.isPartner && restaurant.menu.length > 0;
}

export default function ConsumerAppPage() {
  const [tab, setTab] = useState<ConsumerTab>('inicio');
  const [storePhotoPreview, setStorePhotoPreview] = useState<StorePhotoPreview>(null);
  const [openingPreview, setOpeningPreview] = useState<'preview'|'mobile-v2'|null>(null);
  const closeOpening = useCallback(() => {
    document.documentElement.removeAttribute('data-koma-opening-pending');
    setOpeningPreview(null);
  }, []);
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const preview = query.get('abertura');
    if (process.env.NODE_ENV === 'development') {
      const photos = query.get('fotos');
      setStorePhotoPreview(photos === 'ia' || photos === 'reais' ? photos : null);
    }
    if (query.size === 1 && !window.location.hash && (preview === 'preview' || preview === 'mobile-v2') &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setOpeningPreview(preview);
  }, []);
  const [restaurant, setRestaurant] = useState<PrototypeRestaurant | null>(null);
  const [menuCategory, setMenuCategory] = useState('Todas');
  const [menuDensity, setMenuDensity] = useState<'grid' | 'list'>('grid');
  const [activeDish, setActiveDish] = useState<{ item: PrototypeMenuItem; restaurant: PrototypeRestaurant } | null>(null);
  const [clubPreviewOpen, setClubPreviewOpen] = useState(false);
  const [interestOpen, setInterestOpen] = useState(false);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [city, setCity] = useState('Limoeiro do Norte');
  const [exploreCollection, setExploreCollection] = useState<StoreCollection>('todas');
  const [category, setCategory] = useState('Todas');
  const [homeFilters, setHomeFilters] = useState<HomeFilter[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileTarget, setProfileTarget] = useState<'koma-clube' | 'local-appearance' | null>(null);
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
  const [preferencesLoaded, setPreferencesLoaded] = useState(false);
  useEffect(() => {
    try {
      const storedCity = localStorage.getItem(CITY_KEY);
      if (storedCity && KOMI_CITIES.some(({ value }) => value === storedCity)) setCity(storedCity);
      const storedIds: unknown = JSON.parse(localStorage.getItem(SAVED_KEY) ?? 'null');
      if (Array.isArray(storedIds)) {
        setSavedIds([...new Set(storedIds.filter((id): id is string =>
          typeof id === 'string' && SYNTHETIC_RESTAURANTS.some(store => store.id === id)))]);
      }
    } catch { /* Local preferences remain usable in-session. */ }
    setPreferencesLoaded(true);
  }, []);
  useEffect(() => {
    if (!preferencesLoaded) return;
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch { /* Local preferences remain usable in-session. */ }
  }, [savedIds, preferencesLoaded]);
  const [diaryNote, setDiaryNote] = useState('');
  const [diaryLogs, setDiaryLogs] = useState(['Brasa do Vale Burger · Smash Duplo da Casa · Pedido verificado · 5,0']);
  const [toast, setToast] = useState('');
  const [themePref, setThemePref] = useState<ThemePreference>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');
  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tabScroll = useRef<Partial<Record<ConsumerTab, number>>>({});
  const scrollTarget = useRef<number | null>(null);
  const restaurantReturn = useRef<RestaurantReturn | null>(null);
  const restoreFocus = useRef<string | undefined>(undefined);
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
    scrollTarget.current = origin.scroll;
    restoreFocus.current = origin.trigger;
    setRestaurant(null);
    setTab(origin.tab);
  }, []);

  useEffect(() => {
    if (!restaurantReturn.current && window.history.state?.komiRestaurant) {
      window.history.replaceState({ ...window.history.state, komiRestaurant: null }, '');
    }
    function update(event: PopStateEvent) {
      setDrawerOpen(event.state?.komaHomeDrawer === true);
      const destination = event.state?.komiRestaurant as RestaurantReturn | undefined;
      const store = destination && SYNTHETIC_RESTAURANTS.find(entry => entry.id === destination.id);
      if (destination && store) {
        restaurantReturn.current = destination;
        scrollTarget.current = 0;
        setMenuCategory('Todas');
        setTab('inicio');
        setRestaurant(store);
      } else {
        restoreRestaurant();
      }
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
    const trigger = restoreFocus.current;
    restoreFocus.current = undefined;
    if (trigger) document.querySelector<HTMLButtonElement>(`[aria-label="${CSS.escape(trigger)}"]`)?.focus({ preventScroll: true });
  }, [tab, restaurant]);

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

  function clearHomeFilters() {
    setSavedOnly(false);
    setHomeFilters([]);
    setCategory('Todas');
  }

  function takeShortcut(value: HomeShortcut) {
    closeHomeDrawer();
    if (value === 'preferences') { setPrefsOpen(true); return; }
    if (value === 'saved') {
      setSearchQuery('');
      setCategory('Todas');
      setHomeFilters([]);
      setSavedOnly(true);
      return;
    }
    if (value === 'club') { setClubPreviewOpen(true); return; }
    setProfileTarget('local-appearance');
    openTab('perfil');
  }

  function showToast(message: string) {
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    setToast(message);
    toastTimeout.current = setTimeout(() => setToast(''), 2700);
  }

  function openTab(id: ConsumerTab) {
    if (id === tab && !restaurant) {
      window.scrollTo(0, 0);
      return;
    }
    if (restaurant) {
      window.history.replaceState({ ...window.history.state, komiRestaurant: null }, '');
      restaurantReturn.current = null;
    } else {
      tabScroll.current[tab] = window.scrollY;
    }
    scrollTarget.current = tabScroll.current[id] ?? 0;
    setRestaurant(null);
    setTab(id);
  }

  function openRestaurant(value: PrototypeRestaurant) {
    const origin = tab === 'explorar' || tab === 'perfil' ? tab : 'inicio';
    const toRestore: RestaurantReturn = {
      id: value.id, tab: origin, scroll: window.scrollY,
      trigger: document.activeElement?.getAttribute('aria-label') ?? undefined,
    };
    tabScroll.current[origin] = toRestore.scroll;
    restaurantReturn.current = toRestore;
    window.history.pushState({ ...window.history.state, komiRestaurant: toRestore }, '');
    setTab('inicio');
    setMenuCategory('Todas');
    scrollTarget.current = 0;
    setRestaurant(value);
  }

  function closeRestaurant() {
    if (window.history.state?.komiRestaurant) window.history.back();
    else restoreRestaurant();
  }

  function toggleSaved(id: string) {
    setSavedIds((previous) => previous.includes(id) ? previous.filter((saved) => saved !== id) : [...previous, id]);
  }

  const query = normalizeExplore(searchQuery);
  const cityRestaurants = SYNTHETIC_RESTAURANTS.filter((entry) => city === 'Todas' || entry.city === city);
  const relevantCategories = getPrototypeDiscoveryCategories(cityRestaurants);
  const showCategories = relevantCategories.length > 1;
  const noCityRestaurants = city !== 'Todas' && cityRestaurants.length === 0;
  const restaurants = cityRestaurants.filter((entry) => (
    (category === 'Todas' || entry.category === category) &&
    matchesHomeFilters(entry, homeFilters) &&
    (!savedOnly || savedIds.includes(entry.id)) &&
    restaurantMatchesMarket(entry, query)
  ));
  const hasFilters = category !== 'Todas' || homeFilters.length > 0;
  const showHomeEditorial = tab === 'inicio' && !restaurant && !query && !savedOnly;
  const showHomeBanner = showHomeEditorial && cityRestaurants.length > 0;
  const showSuggestions = showHomeBanner && !hasFilters;
  const clubHome = showHomeEditorial ? buildPrototypeClubHome(city, cityRestaurants, clubDemo) : null;
  const storefront = showSuggestions ? homeMarketPreview(restaurants) : restaurants;
  const suggestions = showSuggestions ? homeDiscover(cityRestaurants, {
    city, minute: discoveryMinute, preferences: discoveryPrefs, exclude: storefront.map(({ id }) => id),
  }) : [];
  const menuCategories = restaurant ? Array.from(new Set(restaurant.menu.map((item) => item.category))) : [];
  const cartOrderCode = cart.order?.order_id.slice(0, 8).toUpperCase();

  return (
    <main className={tab === 'inicio' && !restaurant ? 'local-app local-inicio komi-consumer komi-market-home' : tab === 'explorar' ? 'local-app local-inicio local-explore komi-consumer' : 'local-app komi-consumer'}>
      <script dangerouslySetInnerHTML={{ __html: OPENING_PREFLIGHT }} />
      {openingPreview === 'preview' && <LocalOpening theme={resolvedTheme} onDone={closeOpening} />}
      {openingPreview === 'mobile-v2' && <MobileOpening theme={resolvedTheme} onDone={closeOpening} />}
      <KomaHeader
        compact={(tab === 'inicio' || tab === 'explorar') && !restaurant}
        cityFilter={city}
        cityPickerOpen={cityPickerOpen}
        onCityPickerOpen={setCityPickerOpen}
        onCityChange={(value) => {
          setCity(value);
          try { localStorage.setItem(CITY_KEY, value); } catch { /* City still applies in-session. */ }
          setExploreCollection('todas');
          clearHomeFilters();
          setSearchQuery('');
          tabScroll.current = {};
          if (tab !== 'explorar') openTab('inicio');
          window.scrollTo(0, 0);
        }}
        searchQuery={searchQuery}
        homeShortcuts={tab === 'inicio' && !restaurant ? { open: drawerOpen, onOpen: openHomeDrawer } : undefined}
        searchLabel={tab === 'inicio' && !restaurant ? 'Buscar restaurante' : undefined}
        searchPlaceholder={tab === 'explorar' || (tab === 'inicio' && !restaurant) ? 'Buscar restaurante' : undefined}
        onSearchChange={(value) => {
          setSearchQuery(value);
          if (tab !== 'explorar' && (tab !== 'inicio' || restaurant)) openTab('inicio');
        }}
        onNotifyClick={() => showToast('Nenhuma nova notificação')}
        onProfileClick={() => openTab('perfil')}
      />
      {drawerOpen && tab === 'inicio' && !restaurant && <HomeShortcuts onClose={closeHomeDrawer} onSelect={takeShortcut} />}
      <div role="status" className="local-toast">{toast && <span>{toast}</span>}</div>
      <div role="tabpanel" id={`local-panel-${tab}`} aria-labelledby={`local-tab-${tab}`}>
        {tab === 'inicio' && restaurant && (
          <section className="local-menu">
            <div className="local-menu-art">
              <RestaurantArt restaurant={restaurant} eager />
              <button type="button" className="local-icon-button" aria-label="Voltar" onClick={closeRestaurant}>
                <KomaIcon name="back" size={22} />
              </button>
            </div>
            <div className="local-menu-copy">
              <div className="local-menu-heading">
                <h1 ref={menuHeading} tabIndex={-1}>{restaurant.name}</h1>
                <button type="button" className="local-text-button" aria-pressed={savedIds.includes(restaurant.id)} onClick={() => toggleSaved(restaurant.id)}>
                  <KomaIcon name="bookmark" size={19} />
                  {savedIds.includes(restaurant.id) ? 'Salvo' : 'Quero Provar'}
                </button>
              </div>
              <p>{restaurant.category} · {restaurant.neighborhood}, {restaurant.city}</p>
              <p>
                {restaurant.menu.length > 0 && (!restaurant.isOpen ? 'Fechado agora · ' : 'Aberto · ')}
                {restaurant.hoursLabel}
              </p>
            </div>
            {!!menuCategories.length ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 5, overflowX: 'auto', flex: 1, padding: 3 }}>
                    {['Todas', ...menuCategories].map((option) => (
                      <button
                        key={option} type="button" aria-pressed={menuCategory === option} onClick={() => setMenuCategory(option)}
                        className={menuCategory === option ? 'koma-btn' : 'koma-btn-secondary'}
                        style={{ flexShrink: 0, paddingInline: 10, fontSize: 12 }}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                    <button type="button" aria-label="Visualização em grade horizontal" aria-pressed={menuDensity === 'grid'} className="local-icon-button" onClick={() => setMenuDensity('grid')}>
                      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="3" y="4" width="7" height="16" rx="2" /><rect x="14" y="4" width="7" height="16" rx="2" /></svg>
                    </button>
                    <button type="button" aria-label="Visualização em lista" aria-pressed={menuDensity === 'list'} className="local-icon-button" onClick={() => setMenuDensity('list')}>
                      <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
                    </button>
                  </div>
                </div>
                {menuCategories.filter((option) => menuCategory === 'Todas' || option === menuCategory).map((option) => (
                  <section key={option}>
                    <h2 style={{ fontSize: 18, margin: '0 0 8px' }}>{option}</h2>
                    <div style={menuDensity === 'grid'
                      ? { display: 'flex', gap: 10, overflowX: 'auto', padding: 3 }
                      : { display: 'grid', gap: 9 }}>
                      {restaurant.menu.filter((item) => item.category === option).map((item) => {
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
                            onOpenDetail={() => setActiveDish({ item, restaurant })}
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
            ) : <p className="local-demo">Só no guia. Você pode conhecer o restaurante, mas ele não recebe pedidos pelo KÔMI.</p>}
          </section>
        )}

        {tab === 'explorar' && (
          <ExploreGallery key={city} restaurants={cityRestaurants} query={searchQuery} saved={savedIds}
            filter={exploreCollection} onFilterChange={setExploreCollection} onOpen={openRestaurant} onSave={toggleSaved} />
        )}

        {tab === 'inicio' && !restaurant && (
          <section className="local-home local-home--compact-filters">
            {showHomeBanner && <HomeEditorialBanner hideClub={!!clubHome} city={city} categories={relevantCategories.map(({ id }) => id)} onExplore={() => openTab('explorar')} onClub={() => takeShortcut('club')} blocked={drawerOpen || prefsOpen || cityPickerOpen || clubPreviewOpen || interestOpen || openingPreview !== null} />}
            {showCategories && (
            <div className="local-categories" role="group" aria-label="Categorias gastronômicas">
              {relevantCategories.map((entry) => (
                <CategoryItem key={entry.id} id={entry.id} label={MARKET_CATEGORY_LABELS[entry.id] ?? entry.label} active={category === entry.id} onSelect={() => setCategory(entry.id)} />
              ))}
            </div>
            )}

            {noCityRestaurants ? <section className="komi-city-empty" aria-labelledby="komi-city-empty-title">
              <img src="/brand/abertura/wave-03.png" width={62} height={62} alt="" />
              <div><h1 id="komi-city-empty-title">Ainda não chegamos a {city}</h1>
                <p>Ainda não há restaurantes cadastrados por aqui.</p>
                <button type="button" className="local-text-button" onClick={() => setInterestOpen(true)}>Quero o KÔMI na minha cidade <KomaIcon name="arrow" size={16} /></button>
              </div>
            </section> : <section className="local-section" aria-labelledby="local-restaurants">
              <div className="local-section-head">
                <h1 id="local-restaurants">{savedOnly ? 'Quero Provar' : query ? 'Restaurantes encontrados' : homeRestaurantHeading(city)}</h1>
                {!query && !savedOnly && (
                  <button className="local-text-button" type="button" onClick={() => { setExploreCollection('todas'); openTab('explorar'); }}>
                    Ver todos <KomaIcon name="arrow" size={16} />
                  </button>
                )}
              </div>
              <div className="local-home-pills" role="group" aria-label="Filtros de restaurantes">
                
                {HOME_FILTERS.map(({ id, label }) => (
                  <button type="button" key={id} aria-pressed={homeFilters.includes(id)} onClick={() => setHomeFilters((value) => toggleHomeFilter(value, id))}>
                    <span>{label}</span>
                  </button>
                ))}
                {(hasFilters || savedOnly) && <button type="button" className="local-home-clear-pills" aria-label="Limpar filtros" onClick={clearHomeFilters}>Limpar</button>}
              </div>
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
                  <KomandinhaLocal />
                  <p role="status">{savedOnly ? 'Nenhum restaurante salvo com essa seleção.' : query ? 'Nenhum restaurante encontrado para essa busca.' : hasFilters ? 'Nenhum restaurante com esses filtros.' : 'Nenhum restaurante com pedidos pelo KÔMI nesta cidade.'}</p>
                  {(query || savedOnly || hasFilters) && <button type="button" className="local-text-button" onClick={() => {
                    clearHomeFilters();
                    setSearchQuery('');
                  }}>Mostrar todos os restaurantes</button>}
                </div>
              )}
            </section>}

            {clubHome && <ClubStrip key={clubHome.state} city={city} view={clubHome} onLearnMore={() => setClubPreviewOpen(true)} />}
            {clubPreviewOpen && <ClubHomePreview city={city} view={clubHome ?? buildPrototypeClubHome(city, cityRestaurants, clubDemo)} onClose={() => setClubPreviewOpen(false)} />}
            {interestOpen && noCityRestaurants && <CityInterest city={city} onClose={() => setInterestOpen(false)} />}

            {showSuggestions && <HomeDiscovery title={homeCollectionTitle(suggestions, discoveryMinute)} city={city} scrollMemory={discoveryScroll} items={suggestions} savedIds={savedIds} onSave={toggleSaved}
              onOpen={openRestaurant} />}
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
          <section className="koma-card" style={{ display: 'grid', gap: 12 }}>
            <h2 style={{ margin: 0 }}>Diário Gastronômico</h2>
            <p className="local-demo">Registre seus pratos e visitas. Apenas experiências verificadas entram no ranking.</p>
            <input className="koma-input" aria-label="Registrar experiência" placeholder="O que você provou?" value={diaryNote} onChange={(event) => setDiaryNote(event.target.value)} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="koma-btn" disabled={!diaryNote.trim()} onClick={() => {
                setDiaryLogs((previous) => [`${diaryNote.trim()} · Registro pessoal`, ...previous]);
                setDiaryNote('');
                showToast('Experiência salva no diário');
              }}>Salvar experiência</button>
              <button type="button" className="koma-btn-secondary" onClick={() => showToast('Verificação por QR em homologação')}>
                <KomaIcon name="qr" size={19} /> Verificar consumo via QR
              </button>
            </div>
            <ul style={{ paddingLeft: 19, margin: 0, lineHeight: 1.6 }}>
              {diaryLogs.map((entry, index) => <li key={index}>{entry}</li>)}
            </ul>
          </section>
        )}

        {tab === 'pedidos' && (
          cart.showConfirmation && cart.order && cartOrderCode ? (
            <PaymentConfirmation
              orderCode={cartOrderCode}
              totalCents={cart.order.total_cents}
              modality={cart.order.fulfillment_modality}
              operationalStatus={pendingAcceptance}
              onBackToHome={() => { cart.dismissConfirmation(); openTab('inicio'); }}
            />
          ) : (
            <section className="koma-card" style={{ display: 'grid', gap: 14, maxWidth: 680, margin: 'auto' }}>
              <h2 style={{ margin: 0 }}>Sua Sacola</h2>
              {cart.bag ? (
                <>
                  <strong>{cart.bag.restaurant.name}</strong>
                  <div role="group" aria-label="Como receber" style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {cart.bag.restaurant.modalities.map((mode) => (
                      <button key={mode} type="button" disabled={cart.busy} aria-pressed={cart.modality === deliveryModes[mode]}
                        className={cart.modality === deliveryModes[mode] ? 'koma-btn' : 'koma-btn-secondary'}
                        onClick={() => cart.setModality(deliveryModes[mode])}>{mode}</button>
                    ))}
                  </div>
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
                  <button type="button" className="koma-btn" disabled={cart.busy} onClick={cart.checkout}>
                    <KomaIcon name="checked" size={20} /> {cart.busy ? 'Validando sacola…' : 'Finalizar Pedido (Simulado)'}
                  </button>
                </>
              ) : (
                <div className="local-empty"><KomandinhaLocal /><p>Sacola vazia. Escolha um restaurante na aba Início.</p></div>
              )}
              {cartOrderCode && <p className="local-demo">Último pedido simulado #{cartOrderCode} · {pendingAcceptance}</p>}
            </section>
          )
        )}

        {tab === 'perfil' && (
          <section style={{ display: 'grid', gap: 14, maxWidth: 680, margin: 'auto' }}>
            <div className="koma-card">
              <h2>Perfil Gastronômico</h2>
              <p className="local-demo">Perfil de demonstração. Gastos e dados financeiros são privados.</p>
              <h3 style={{ margin: '16px 0 8px' }}>Pratos favoritos</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
                {['/images/smash-duplo.jpg', '/images/burger-hero.jpg', '/images/porcao-fritas.jpg', '/images/drink-combo.jpg'].map((src) => (
                  <img key={src} src={src} alt="" loading="lazy" style={{ width: '100%', aspectRatio: 1, objectFit: 'cover', borderRadius: 8 }} />
                ))}
              </div>
              <h3>Quero Provar ({savedIds.length})</h3>
              {SYNTHETIC_RESTAURANTS.filter((entry) => savedIds.includes(entry.id)).map((entry) => (
                <button key={entry.id} type="button" className="local-text-button" onClick={() => openRestaurant(entry)}>
                  {entry.name} <KomaIcon name="arrow" size={16} />
                </button>
              ))}
              {!savedIds.length && <p className="local-demo">Nenhum restaurante salvo.</p>}
            </div>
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
        <DishDetail item={activeDish.item} restaurantName={activeDish.restaurant.name} orderingAvailable={ordersAvailable(activeDish.restaurant)}
          onAdd={(dish) => cart.placeItem(activeDish.restaurant, dish)} onClose={() => setActiveDish(null)} />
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
