import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NativeKomiSearchField } from '../../src/components/NativeKomiSearchField';
import { Tabs, useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { AccessibilityInfo, Alert, findNodeHandle, Image, Keyboard, Pressable, ScrollView, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { CATEGORIES, getPrototypeDiscoveryCategories, SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from '@koma-b2c/domain';
import { restaurantMatchesMarket, MARKET_CATEGORY_LABELS, normalizeExplore } from '@koma-b2c/domain/prototype-explore';
import { usePrototype, type LocalCity } from '../../src/PrototypeContext';
import { KomaVitrine25d } from '../../src/components/KomaVitrine25d';
import { isKomiSymbolInView, NativeKomiSymbol } from '../../src/components/NativeKomiSymbol';
import { KomaIcon, komaCategoryIcon } from '../../src/components/KomaIcon';
import { type LocalTheme } from '../../src/components/KomaNativeEditorialArt';
import { restoreCampaignRotation, saveCampaignRotation } from '../../src/consumerPreferences';
import { DOCK } from '@koma-b2c/domain/prototype-dock-motion';
import { HomeEditorialBanner } from '../../src/components/HomeEditorialBanner';
import { HOME_FILTERS, matchesHomeFilters, toggleHomeFilter, type HomeFilter } from '@koma-b2c/domain/prototype-home-filters';
import { NativeHomeShortcuts } from '../../src/components/NativeHomeShortcuts';
import { NativeCityEmpty, NativeCityInterest } from '../../src/components/NativeCityInterest';
import { NativeClubStrip, openNativeClubPreview } from '../../src/components/NativeClubStrip';
import { buildPrototypeClubHome, showCompactClubInvite, readClubDemo } from '@koma-b2c/domain/prototype-club-home';
import { NativeCityPicker } from '../../src/components/NativeCityPicker';
import { NativeHomeDiscovery, NativeHomePreferenceSheet } from '../../src/components/NativeHomeDiscovery';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { homeCollectionTitle, homeDiscover, homeMarketPreview, homePreferenceOptions, homeRestaurantHeading } from '@koma-b2c/domain/prototype-home-discovery';
import { NativeHomeRestaurantRow } from '../../src/components/NativeHomeRestaurantRow';
import { NativeLocalMenu, formatLocalMoney, type LocalSelection } from '../../src/components/NativeLocalMenu';
import type { ClubBenefitCardData } from '@koma-b2c/domain/prototype-club-home';
import { homeNotices, homeSections, type GuideIntent, type HomeNotice } from '@koma-b2c/domain/prototype-home-personal';
import { NativeFeedTitle, NativeHomeOffers, NativeHomeQuickActions, NativeHomeRecentAndOccasions, NativeHomeLastOrder, nativeFeedStyles } from '../../src/components/NativeHomeFeed';
import { orderNearby } from '@koma-b2c/domain/prototype-browse-location';
import { useNativeBrowseLocation } from '../../src/useNativeBrowseLocation';
import { NativeNoticePanel, NativeOfferPanel } from '../../src/components/NativeHomePanels';
import { useNativeEntryV2Handoff } from '../../src/nativeEntryV2Handoff';

type Category = (typeof CATEGORIES)[number]['id'];
type HomeMenuSection = 'discovery' | 'remaining';

function FloatingBag({ theme, quantity, totalCents, onPress }: {
  theme: LocalTheme;
  quantity: number;
  totalCents: number;
  onPress: () => void;
}) {
  const palette = KOMA_TOKENS[theme];
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(1);

  useEffect(() => {
    progress.value = reducedMotion ? 1 : 0;
    if (!reducedMotion) progress.value = withTiming(1, { duration: KOMA_TOKENS.motion.cartMs });
  }, [quantity, progress, reducedMotion]);

  const feedback = useAnimatedStyle(() => ({
    opacity: 0.74 + progress.value * 0.26,
    transform: [{ translateY: (1 - progress.value) * 7 }],
  }));

  const label = quantity === 1 ? '1 item' : `${quantity} itens`;
  return (
    <Animated.View style={[styles.float, feedback]} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Ver sacola, ${label}, ${formatLocalMoney(totalCents)}`}
        onPress={onPress}
        style={[styles.bagButton, { backgroundColor: palette.actionBg }]}
      >
        <View style={styles.inline}>
          <KomaIcon name="bag" size={22} color={palette.actionText} />
          <Text style={[styles.semibold, { color: palette.actionText }]}>Ver sacola</Text>
        </View>
        <Text style={[styles.tabular, styles.semibold, { color: palette.actionText }]}>{label} · {formatLocalMoney(totalCents)}</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function InicioScreen() {
  const compactCategories = useWindowDimensions().width < 360;
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const palette = KOMA_TOKENS[theme];
  const router = useRouter();
  const entryHandoff = useNativeEntryV2Handoff();
  const entryHeaderOpacity = entryHandoff?.headerOpacity;
  const brandArrival = useAnimatedStyle(() => ({ opacity: entryHeaderOpacity?.value ?? 1 }), [entryHeaderOpacity]);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [interestOpen, setInterestOpen] = useState(false);
  const [clubPreviewOpen, setClubPreviewOpen] = useState(false);
  const discoveryScroll = useRef(new Map<string, number>());
  const [discoveryPrefs, setDiscoveryPrefs] = useState<string[]>([]);
  const [minute, setDiscoveryMinute] = useState(() => localEditorialMinute(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setDiscoveryMinute(localEditorialMinute(new Date())), 60_000);
    return () => clearInterval(timer);
  }, []);
  const [homeFilters, setHomeFilters] = useState<HomeFilter[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [autoRotateCampaigns, setAutoRotateCampaigns] = useState(restoreCampaignRotation);
  function changeCampaignRotation(enabled: boolean) {
    setAutoRotateCampaigns(enabled);
    saveCampaignRotation(enabled);
  }
  const avatarRef = useRef<View>(null);
  const savedRef = useRef<View>(null);
  const savedReturn = useRef<'quick' | 'avatar' | null>(null);
  useFocusEffect(useCallback(() => {
    if (!savedReturn.current) return;
    const ref = savedReturn.current === 'avatar' ? avatarRef : savedRef;
    savedReturn.current = null;
    const id = requestAnimationFrame(() => {
      const node = findNodeHandle(ref.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
    return () => cancelAnimationFrame(id);
  }, []));
  const menuOrigin = useRef<{ anchor: View | null; section?: HomeMenuSection; top?: number; scrollY: number } | null>(null);
  const menuOpen = useRef(false);
  const sectionOffsets = useRef<Partial<Record<HomeMenuSection, number>>>({});
  const campaignViewport = useRef({ top: 0, bottom: 0, y: 0, height: 0 });
  const [campaignVisible, setCampaignVisible] = useState(true);
  const campaignWasVisible = useRef(true);
  const clubViewport = useRef({ y: 0, height: 0, visible: false });
  const [clubVisible, setClubVisible] = useState(false);
  const noticeViewport = useRef({ y: 0, height: 0, visible: false });
  const emptyViewport = useRef({ feedY: 0, localY: 0, height: 0, visible: false });
  const [noticeVisible, setNoticeVisible] = useState(false);
  const [emptySymbolVisible, setEmptySymbolVisible] = useState(false);
  function syncHomeMotionVisibility() {
    const { top, bottom, y, height } = campaignViewport.current;
    if (!bottom) return;
    if (height > 0) {
      const visible = Math.max(0, Math.min(y + height, bottom) - Math.max(y, top));
      const next = visible / height >= .55;
      if (next !== campaignWasVisible.current) {
        campaignWasVisible.current = next;
        setCampaignVisible(next);
      }
    }
    const club = clubViewport.current;
    if (club.height > 0) {
      const visible = Math.max(0, Math.min(club.y + club.height, bottom) - Math.max(club.y, top));
      const next = visible / club.height >= .55;
      if (next !== club.visible) {
        club.visible = next;
        setClubVisible(next);
      }
    }
    const notice = noticeViewport.current;
    const noticeNow = isKomiSymbolInView(top, bottom, notice.y, notice.height);
    if (noticeNow !== notice.visible) {
      notice.visible = noticeNow;
      setNoticeVisible(noticeNow);
    }
    const empty = emptyViewport.current;
    const emptyNow = isKomiSymbolInView(top, bottom, empty.feedY + empty.localY, empty.height);
    if (emptyNow !== empty.visible) {
      empty.visible = emptyNow;
      setEmptySymbolVisible(emptyNow);
    }
  }
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('Todas');
  const cityRef = useRef<View>(null);
  const [choosingCity, setChoosingCity] = useState(false);
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const [panel, setPanel] = useState<'notices' | ClubBenefitCardData | null>(null);
  const [readOrderId, setReadOrderId] = useState<string>();
  const scroll = useRef<ScrollView>(null);
  const occasionY = useRef(0);
  const offersRequested = useRef(false);
  const { city, setCity, savedIds, toggleSaved, addToCart, bag, order, setJournalSelection,
    homePersonal, setHomePersonal, setGuideIntent, setViewOrderReceipt } = usePrototype();
  const [homeFocused, setHomeFocused] = useState(true);
  useFocusEffect(useCallback(() => {
    setHomeFocused(true);
    return () => setHomeFocused(false);
  }, []));
  const browse = useNativeBrowseLocation({ active: homeFocused && !selection, city,
    enabled: homePersonal.browseByLocation === true,
    onUse: ({ city: detected }) => {
      setHomePersonal(previous => ({ ...previous, browseByLocation: true }));
      chooseCity(detected);
    },
  });
  function switchToManualLocation() {
    browse.clear();
    if (homePersonal.browseByLocation) setHomePersonal(previous => ({ ...previous, browseByLocation: undefined }));
  }
  const bagQuantity = bag?.lines.reduce((total, line) => total + line.quantity, 0) ?? 0;
  const bagTotalCents = bag?.lines.reduce((total, line) => total + line.quantity * line.unitPriceCents, 0) ?? 0;
  const query = normalizeExplore(search);
  const cityRestaurants = SYNTHETIC_RESTAURANTS.filter((restaurant) => city === 'Todas as cidades' || restaurant.city === city);
  const noCityRestaurants = city !== 'Todas as cidades' && cityRestaurants.length === 0;
  const relevantCategories = getPrototypeDiscoveryCategories(cityRestaurants);
  const restaurants = cityRestaurants.filter((restaurant) =>
    (category === 'Todas' || restaurant.category === category) &&
    matchesHomeFilters(restaurant, homeFilters) &&
    restaurantMatchesMarket(restaurant, query),
  );
  const hasFilters = category !== 'Todas' || homeFilters.length > 0;
  const showHomeEditorial = !query;
  const showHomeBanner = showHomeEditorial && cityRestaurants.length > 0;
  const showSuggestions = showHomeBanner && !hasFilters;
  const { clube } = useLocalSearchParams<{ clube?: string }>();
  const clubHome = showHomeEditorial ? buildPrototypeClubHome(city, cityRestaurants,
    readClubDemo(typeof clube === 'string' ? clube : null, __DEV__)) : null;
  const reduceHomeMotion = useReducedMotion();
  const compactClubInvite = showCompactClubInvite(clubHome, showHomeBanner);
  const nearby = orderNearby(restaurants, browse.position?.city === city ? browse.position.point : undefined);
  const storefront = showSuggestions ? homeMarketPreview(nearby.stores) : nearby.stores;
  useLayoutEffect(() => {
    if (storefront.length > 0 || noCityRestaurants) {
      emptyViewport.current.height = 0;
      emptyViewport.current.visible = false;
      setEmptySymbolVisible(false);
    }
  }, [storefront.length, noCityRestaurants]);
  const suggestions = showSuggestions ? homeDiscover(cityRestaurants, {
    city, minute, preferences: discoveryPrefs, exclude: storefront.map(({ id }) => id),
  }) : [];
  const sections = homeSections(city, cityRestaurants, homePersonal.recentIds, [...storefront.map(store => store.id), ...suggestions.map(entry => entry.store.id)]);
  const notices = homeNotices(homePersonal, sections.offers, order?.order_id, readOrderId);
  const unread = notices.filter(notice => notice.unread).length;


  function enterGuide(intent: GuideIntent) {
    Keyboard.dismiss();
    setGuideIntent(intent);
    router.navigate('/explorar');
  }
  function openExplore() { enterGuide({}); }

  function openOrder(receipt: boolean) {
    setViewOrderReceipt(receipt);
    router.navigate('/pedidos');
  }
  function openNotice(notice: HomeNotice) {
    if (notice.offer) {
      setHomePersonal(previous => ({ ...previous, readOffers: [notice.id, ...previous.readOffers.filter(id => id !== notice.id)].slice(0, 30) }));
      setPanel(notice.offer);
    } else {
      setReadOrderId(notice.id);
      setPanel(null);
      requestAnimationFrame(() => openOrder(true));
    }
  }

  function clearFilters() {
    setHomeFilters([]);
    setCategory('Todas');
  }

  function closeDrawer() {
    setDrawerOpen(false);
    requestAnimationFrame(() => {
      const node = findNodeHandle(avatarRef.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
  }

  function showSaved(source: 'quick' | 'avatar') {
    savedReturn.current = source;
    setDrawerOpen(false);
    Keyboard.dismiss();
    router.navigate({ pathname: '/perfil', params: { secao: 'quero-provar', origem: 'inicio' } });
  }

  function openHomeRestaurant(restaurant: PrototypeRestaurant, section?: HomeMenuSection, anchor: View | null = null) {
    if (menuOpen.current) return;
    menuOpen.current = true;
    const top = section ? sectionOffsets.current[section] : undefined;
    menuOrigin.current = { anchor, section, top, scrollY: campaignViewport.current.top };
    Keyboard.dismiss();
    setSelection({ restaurant });
  }

  function closeHomeRestaurant() {
    const origin = menuOrigin.current;
    menuOrigin.current = null;
    menuOpen.current = false;
    setSelection(null);
    if (!origin) return;
    requestAnimationFrame(() => {
      const top = origin.section ? sectionOffsets.current[origin.section] : undefined;
      if (origin.top !== undefined && top !== undefined && top !== origin.top) {
        scroll.current?.scrollTo({ y: Math.max(0, origin.scrollY + top - origin.top), animated: false });
      }
      const node = findNodeHandle(origin.anchor);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
  }

  function closeCityPicker() {
    setChoosingCity(false);
    requestAnimationFrame(() => {
      const node = findNodeHandle(cityRef.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
  }
  function chooseCity(value: LocalCity) {
    if (offersRequested.current && value !== 'Todas as cidades' &&
      !buildPrototypeClubHome(value, SYNTHETIC_RESTAURANTS, 'member').benefits.length) {
      offersRequested.current = false;
      Alert.alert('Sem benefícios nesta cidade', 'Não há benefícios demonstrativos disponíveis aqui.');
    }
    if (value !== city) {
      setCity(value);
      clearFilters();
      setSearch('');
      scroll.current?.scrollTo({ y: 0, animated: false });
    }
    closeCityPicker();
  }

  const symbolSurfaceVisible = homeFocused && !(drawerOpen || prefsOpen || clubPreviewOpen || interestOpen || choosingCity || selection || panel);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: palette.page }]}>
      <Tabs.Screen options={{ headerShown: false }} />
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.pageContent, bagQuantity > 0 && styles.pageWithBag]}
        onLayout={({ nativeEvent }) => {
          campaignViewport.current.bottom = campaignViewport.current.top + nativeEvent.layout.height;
          syncHomeMotionVisibility();
        }}
        scrollEventThrottle={64}
        onScroll={({ nativeEvent }) => {
          const { y } = nativeEvent.contentOffset;
          campaignViewport.current.top = y;
          campaignViewport.current.bottom = y + nativeEvent.layoutMeasurement.height;
          syncHomeMotionVisibility();
        }}>
        <View style={styles.topbar} onLayout={({ nativeEvent: { layout } }) => {
          noticeViewport.current.y = layout.y;
          noticeViewport.current.height = layout.height;
          syncHomeMotionVisibility();
        }}>
          <Animated.View ref={entryHandoff?.brand} collapsable={false} accessible accessibilityLabel="KÔMI" style={[styles.inline, brandArrival]}>
            <Image accessible={false} resizeMode="contain" style={styles.wordmark}
              source={theme === 'dark' ? require('../../assets/brand/komi-wordmark-dark.png') : require('../../assets/brand/komi-wordmark-light.png')} />
          </Animated.View>
          <Pressable
            accessibilityRole="button"
            ref={cityRef}
            accessibilityLabel={`Cidade, ${city}`}
            accessibilityState={{ expanded: choosingCity }}
            onPress={() => { Keyboard.dismiss(); setChoosingCity(true); }}
            style={[styles.cityButton, { backgroundColor: palette.raised }]}
          >
            <KomaIcon name="pin" size={16} color={palette.accentText} />
            <Text numberOfLines={1} style={[styles.meta, styles.semibold, { flexShrink: 1, color: palette.textPrimary }]}>{city}</Text>
            <KomaIcon name="chevron" size={15} color={palette.textMuted} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={unread ? `Avisos, ${unread} não lidos` : 'Avisos'}
            onPress={() => { Keyboard.dismiss(); setPanel('notices'); }} style={styles.avatarTouch}>
            <NativeKomiSymbol name="aviso" size={20} color={palette.textPrimary} detail={palette.accentText}
              signal={symbolSurfaceVisible && noticeVisible ? notices.find(notice => notice.unread && !notice.offer)?.id : undefined}
              enter visible={symbolSurfaceVisible && noticeVisible} />
            {unread > 0 && <Text style={[styles.badge, { backgroundColor: palette.actionBg, color: palette.actionText }]}>{unread}</Text>}
          </Pressable>
          <Pressable ref={avatarRef} accessibilityRole="button" accessibilityLabel="Abrir atalhos"
            accessibilityState={{ expanded: drawerOpen }}
            onPress={() => { Keyboard.dismiss(); setDrawerOpen(true); }} style={styles.avatarTouch}>
            <View style={[styles.avatar, { backgroundColor: palette.accentSoft }]}>
              <KomaIcon name="profile" size={19} color={palette.accentText} />
            </View>
          </Pressable>
        </View>
        {browse.suggestion && <View style={[styles.suggestedLocation, { backgroundColor: palette.raised, borderColor: palette.border }]}>
          <Text accessibilityLiveRegion="polite" style={{ color: palette.textPrimary }}>Você parece estar em {browse.suggestion.city}.</Text>
          <Pressable onPress={browse.accept} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: palette.accentText, fontWeight: '700' }}>Ver restaurantes de {browse.suggestion.city}</Text>
          </Pressable>
        </View>}
        <NativeKomiSearchField theme={theme} value={search} onChange={setSearch}
          label="Buscar restaurante" placeholder="Buscar restaurante" />
        {query && <Pressable accessibilityRole="button" style={styles.sectionLink} onPress={() => enterGuide({ query: search, mode: 'dishes' })}>
          <Text style={[styles.semibold, { color: palette.accentText }]}>Buscar pratos no Guia</Text><KomaIcon name="arrow" size={15} color={palette.accentText} />
        </Pressable>}
        {showHomeBanner && <HomeEditorialBanner autoRotate={autoRotateCampaigns} hideClub={!!clubHome} city={city} categories={relevantCategories.map(({ id }) => id)} onExplore={enterGuide} blocked={drawerOpen || prefsOpen || clubPreviewOpen || interestOpen || choosingCity || Boolean(selection) || panel !== null} visible={campaignVisible}
          onVisibilityLayout={(y, height) => {
            campaignViewport.current.y = y;
            campaignViewport.current.height = height;
            syncHomeMotionVisibility();
          }} />}
        {showHomeBanner && <NativeHomeQuickActions p={palette} onGuide={enterGuide} onOccasions={() => {
          if (showSuggestions && sections.occasions.length) scroll.current?.scrollTo({ y: occasionY.current, animated: false });
          else openExplore();
        }} onSaved={() => showSaved('quick')} savedRef={savedRef} />}
        {relevantCategories.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
          {relevantCategories.map((entry) => {
            const selected = category === entry.id;
            return (
              <Pressable
                key={entry.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setCategory(current => current === entry.id ? 'Todas' : entry.id)}
                style={({ pressed }) => [styles.category, compactCategories && styles.categoryCompact, {
                  backgroundColor: selected || pressed ? palette.accentSoft : palette.panel,
                  borderColor: selected ? palette.actionBg : palette.border,
                }]}
              >
                {({ pressed }) => <>
                <View style={pressed && !reduceHomeMotion ? styles.pressSurface : undefined}><KomaVitrine25d name={komaCategoryIcon(entry.id)} size={compactCategories ? 18 : 22} palette="komi" /></View>
                <Text style={[styles.categoryLabel, { color: selected ? palette.accentText : palette.textPrimary }]}>
                  {MARKET_CATEGORY_LABELS[entry.id] ?? entry.label}
                </Text>
                </>}
              </Pressable>
            );
          })}
        </ScrollView>
        )}
        {noCityRestaurants ? <NativeCityEmpty city={city} theme={theme} onInterest={() => setInterestOpen(true)} /> : <View style={styles.feedSection}
          onLayout={({ nativeEvent: { layout } }) => {
            emptyViewport.current.feedY = layout.y;
            syncHomeMotionVisibility();
          }}>
          <View style={styles.sectionHeader}>
            <Text accessibilityRole="header" style={[styles.sectionHeading, { color: palette.textPrimary }]}>
              {query ? 'Restaurantes encontrados' : nearby.ordered ? 'Restaurantes mais próximos' : homeRestaurantHeading(city)}
            </Text>
            {!query && <Pressable accessibilityRole="button" accessibilityLabel="Ver todos os restaurantes" onPress={openExplore} style={styles.sectionLink}>
              <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>Ver todos</Text>
              <KomaIcon name="arrow" size={16} color={palette.accentText} />
            </Pressable>}
          </View>
          {nearby.ordered && <Text style={[styles.meta, { color: palette.textMuted }]}>
            Por distância em linha reta · Catálogo de demonstração
            {homePersonal.lastOrderCity && homePersonal.lastOrderCity !== city && ` · Último pedido em ${homePersonal.lastOrderCity}`}
          </Text>}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills} keyboardShouldPersistTaps="handled">
            {HOME_FILTERS.map((filter) => {
              const id = filter.id;
              const active = homeFilters.includes(id);
              return <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: active }}
                onPress={() => setHomeFilters((value) => toggleHomeFilter(value, id))}
                style={styles.pillTouch}>
                {({ pressed }) => <View style={[styles.pill, { borderColor: active ? palette.actionBg : palette.border, backgroundColor: active ? palette.actionBg : pressed ? palette.accentSoft : palette.raised }, pressed && !reduceHomeMotion && styles.pressSurface]}>
                  <Text style={[styles.meta, styles.semibold, { color: active ? palette.actionText : palette.textPrimary }]}>{filter.label}</Text>
                </View>}
              </Pressable>;
            })}
            {hasFilters && storefront.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Limpar filtros"
              onPress={clearFilters} style={[styles.pillTouch, styles.clearPills]}>
              <Text style={[styles.meta, styles.semibold, { color: palette.accentText, textDecorationLine: 'underline' }]}>Limpar</Text>
            </Pressable>}
          </ScrollView>
          {storefront.length > 0 ? (
            <View testID="home-restaurant-list" style={styles.posters}>
              {storefront.map((restaurant) => (
                <NativeHomeRestaurantRow
                  key={restaurant.id}
                  theme={theme}
                  restaurant={restaurant}
                  showCity={city === 'Todas as cidades'}
                  saved={savedIds.includes(restaurant.id)}
                  onOpen={anchor => openHomeRestaurant(restaurant, undefined, anchor)}
                  onSave={() => toggleSaved(restaurant.id)}
                />
              ))}
            </View>
          ) : (
            <View onLayout={({ nativeEvent: { layout } }) => {
              emptyViewport.current.localY = layout.y;
              emptyViewport.current.height = layout.height;
              syncHomeMotionVisibility();
            }}>
              <View style={styles.inline}>
                <NativeKomiSymbol name="busca" size={22} color={palette.accentText}
                  signal={symbolSurfaceVisible && emptySymbolVisible && (query || hasFilters) ? 'search-empty' : undefined}
                  enter visible={symbolSurfaceVisible && emptySymbolVisible} />
                <Text accessibilityLiveRegion="polite" style={[styles.body, styles.emptyMessage, { color: palette.textMuted }]}>
                  {query ? 'Nenhum restaurante encontrado para essa busca.' : hasFilters ? 'Nenhum restaurante com esses filtros.' : 'Nenhum restaurante com pedidos pelo KÔMI nesta cidade.'}
                </Text>
              </View>
              {(query || hasFilters) && <Pressable accessibilityRole="button"
                onPress={() => { clearFilters(); setSearch(''); }} style={styles.sectionLink}>
                <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>{query ? (hasFilters ? 'Limpar busca e filtros' : 'Limpar busca') : 'Limpar filtros'}</Text>
              </Pressable>}
            </View>
          )}
        </View>}
        {clubHome && <NativeClubStrip theme={theme} view={clubHome} compact={compactClubInvite}
          compactVisible={clubVisible && symbolSurfaceVisible}
          onVisibilityLayout={!compactClubInvite ? undefined : (y, height) => {
            clubViewport.current.y = y;
            clubViewport.current.height = height;
            syncHomeMotionVisibility();
          }}
          onLearnMore={() => { setClubPreviewOpen(true); openNativeClubPreview(() => setClubPreviewOpen(false), clubHome); }} />}
        {showSuggestions && <NativeHomeRecentAndOccasions p={palette} sections={sections} onRestaurant={restaurant => openHomeRestaurant(restaurant)}
          onGuide={enterGuide} onOccasionsLayout={event => { occasionY.current = event.nativeEvent.layout.y; }} />}
        {showSuggestions && <NativeHomeDiscovery title={homeCollectionTitle(suggestions, minute)} city={city} scrollMemory={discoveryScroll} items={suggestions} theme={theme} savedIds={savedIds} onSave={toggleSaved}
          onOpen={restaurant => openHomeRestaurant(restaurant, 'discovery')}
          onLayout={event => { sectionOffsets.current.discovery = event.nativeEvent.layout.y; }} />}
        {showHomeBanner && !hasFilters && (sections.offers.length > 0 || city === 'Todas as cidades') && <NativeHomeOffers key={city} p={palette} offers={sections.offers} allCities={city === 'Todas as cidades'}
          onCity={() => { offersRequested.current = true; setChoosingCity(true); }} onOffer={setPanel} onLayout={event => {
            if (!offersRequested.current || city === 'Todas as cidades') return;
            offersRequested.current = false;
            scroll.current?.scrollTo({ y: event.nativeEvent.layout.y, animated: false });
          }} />}
        {showHomeEditorial && !hasFilters && order && !bag && <NativeHomeLastOrder p={palette} onOpen={() => openOrder(true)} />}
        {showSuggestions && sections.remaining.length > 0 && <View style={nativeFeedStyles.block}
          onLayout={event => { sectionOffsets.current.remaining = event.nativeEvent.layout.y; }}>
          <NativeFeedTitle title="Mais restaurantes" p={palette} />
          <View>
            {sections.remaining.map(restaurant => <NativeHomeRestaurantRow key={restaurant.id} theme={theme} restaurant={restaurant} showCity={city === 'Todas as cidades'} saved={savedIds.includes(restaurant.id)}
              onOpen={anchor => openHomeRestaurant(restaurant, 'remaining', anchor)} onSave={() => toggleSaved(restaurant.id)} />)}
          </View>
        </View>}
      </ScrollView>
      {interestOpen && noCityRestaurants && <NativeCityInterest city={city} theme={theme} onClose={() => setInterestOpen(false)} />}
      {choosingCity && <NativeCityPicker city={city} theme={theme} onClose={() => { offersRequested.current = false; browse.cancel(); closeCityPicker(); }} onSelect={chooseCity}
        location={{ enabled: homePersonal.browseByLocation === true, pending: browse.pending, message: browse.message, locate: browse.locate, onManual: switchToManualLocation, current: browse.currentChoice, recent: browse.recent, onClearRecent: browse.clearRecent, onAddress: (address) => {
          switchToManualLocation();
          browse.useAddress(address);
          chooseCity(address.location.city);
        } }} />}
      {prefsOpen && <NativeHomePreferenceSheet theme={theme} preferences={discoveryPrefs}
        options={homePreferenceOptions(SYNTHETIC_RESTAURANTS)} onClose={() => setPrefsOpen(false)}
        onApply={next => { setDiscoveryPrefs(next); setPrefsOpen(false); }} />}
      {bagQuantity > 0 && <FloatingBag theme={theme} quantity={bagQuantity} totalCents={bagTotalCents} onPress={() => openOrder(false)} />}
      {drawerOpen && <NativeHomeShortcuts autoRotate={autoRotateCampaigns} onRotationChange={changeCampaignRotation} theme={theme} onClose={closeDrawer} onSaved={() => showSaved('avatar')} onPreferences={() => { setDrawerOpen(false); setPrefsOpen(true); }} />}
      {panel === 'notices' && <NativeNoticePanel p={palette} enabled={homePersonal.offerNotices} notices={notices}
        onToggle={value => setHomePersonal(previous => ({ ...previous, offerNotices: value }))} onOpen={openNotice} onClose={() => setPanel(null)} />}
      {panel && typeof panel === 'object' && <NativeOfferPanel p={palette} offer={panel} onClose={() => setPanel(null)} onDish={() => {
        const restaurant = cityRestaurants.find(store => store.id === panel.restaurantId);
        const item = restaurant?.menu.find(dish => dish.id === panel.itemId);
        setPanel(null);
        if (restaurant && item) requestAnimationFrame(() => setSelection({ restaurant, item }));
      }} />}
      <NativeLocalMenu
        theme={theme}
        selection={selection}
        onSelection={setSelection}
        onClose={closeHomeRestaurant}
        onAdd={addToCart}
        onRegister={(restaurant, item) => { setJournalSelection({ restaurantId: restaurant.id, itemId: item?.id ?? '' }); router.navigate('/registrar'); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  pageContent: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: Math.ceil(DOCK.size / 2) + 16, gap: 8 },
  pageWithBag: { paddingBottom: 94 },
  topbar: { minHeight: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', columnGap: 4 },
  wordmark: { width: 80, height: 36.5 },
  brand: { fontSize: 13, fontWeight: '800' },
  suggestedLocation: { borderWidth: 1, borderRadius: 9, paddingHorizontal: 10, paddingTop: 8 },
  cityButton: { flexShrink: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, borderRadius: 14 },
  pills: { gap: 6 },
  pressSurface: { transform: [{ scale: .96 }] },
  clearPills: { paddingHorizontal: 5 },
  pillTouch: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  pill: { borderRadius: 999, minHeight: 31, paddingHorizontal: 10, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  avatarTouch: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 2, right: 1, minWidth: 17, height: 17, paddingHorizontal: 2, textAlign: 'center', lineHeight: 17, borderRadius: 10, fontSize: 10, fontWeight: '800', fontVariant: ['tabular-nums'] },
  avatar: { width: 35, height: 35, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  feedSection: { gap: 3 },
  sectionHeader: { gap: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  sectionHeading: { fontSize: 20, fontWeight: '800', letterSpacing: -0.6, flexShrink: 1 },
  sectionLink: { minWidth: 44, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5 },
  emptyMessage: { flexShrink: 1 },
  categories: { gap: 5 },
  category: {
    minWidth: 44, minHeight: 44, paddingHorizontal: 6, borderWidth: 1, borderRadius: 10,
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  categoryCompact: { gap: 3, paddingHorizontal: 3 },
  categoryLabel: { fontSize: 12, fontWeight: '700' },
  posters: { width: '100%' },
  meta: { fontSize: 12, lineHeight: 18 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  semibold: { fontWeight: '700' },
  tabular: { fontVariant: ['tabular-nums'] },
  body: { fontSize: 14 },
  float: { position: 'absolute', left: 16, right: 16, bottom: 19 },
  bagButton: { minHeight: 48, borderRadius: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5, padding: 12 },
});
