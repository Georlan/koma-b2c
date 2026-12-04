import { useEffect, useRef, useState } from 'react';
import { Tabs, useRouter, useLocalSearchParams } from 'expo-router';
import { AccessibilityInfo, findNodeHandle, Image, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMI_TOKENS as KOMA_TOKENS, KOMI_CATEGORY_TILES } from '@koma-b2c/design-tokens/komi-consumer';
import { CATEGORIES, getPrototypeDiscoveryCategories, SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { restaurantMatchesMarket, MARKET_CATEGORY_LABELS, normalizeExplore } from '@koma-b2c/domain/prototype-explore';
import { usePrototype, type LocalCity } from '../../src/PrototypeContext';
import { KomaVitrine25d } from '../../src/components/KomaVitrine25d';
import { KomaIcon, komaCategoryIcon } from '../../src/components/KomaIcon';
import { type LocalTheme } from '../../src/components/KomaNativeEditorialArt';
import { HomeEditorialBanner } from '../../src/components/HomeEditorialBanner';
import { HOME_FILTERS, matchesHomeFilters, toggleHomeFilter, type HomeFilter } from '@koma-b2c/domain/prototype-home-filters';
import { NativeHomeShortcuts } from '../../src/components/NativeHomeShortcuts';
import { NativeCityEmpty, NativeCityInterest } from '../../src/components/NativeCityInterest';
import { NativeClubStrip, openNativeClubPreview } from '../../src/components/NativeClubStrip';
import { buildPrototypeClubHome, readClubDemo } from '@koma-b2c/domain/prototype-club-home';
import { NativeCityPicker } from '../../src/components/NativeCityPicker';
import { NativeHomeDiscovery, NativeHomePreferenceSheet } from '../../src/components/NativeHomeDiscovery';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { homeCollectionTitle, homeDiscover, homeMarketPreview, homePreferenceOptions, homeRestaurantHeading } from '@koma-b2c/domain/prototype-home-discovery';
import { NativeHomeRestaurantRow } from '../../src/components/NativeHomeRestaurantRow';
import { NativeLocalMenu, formatLocalMoney, type LocalSelection } from '../../src/components/NativeLocalMenu';

type Category = (typeof CATEGORIES)[number]['id'];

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
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const palette = KOMA_TOKENS[theme];
  const router = useRouter();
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
  const [savedOnly, setSavedOnly] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const avatarRef = useRef<View>(null);
  const campaignViewport = useRef({ top: 0, bottom: 0, y: 0, height: 0 });
  const [campaignVisible, setCampaignVisible] = useState(true);
  const campaignWasVisible = useRef(true);
  function syncCampaignVisibility() {
    const { top, bottom, y, height } = campaignViewport.current;
    if (!height || !bottom) return;
    const visible = Math.max(0, Math.min(y + height, bottom) - Math.max(y, top));
    const next = visible / height >= .55;
    if (next !== campaignWasVisible.current) {
      campaignWasVisible.current = next;
      setCampaignVisible(next);
    }
  }
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category>('Todas');
  const cityRef = useRef<View>(null);
  const [choosingCity, setChoosingCity] = useState(false);
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { city, setCity, savedIds, toggleSaved, addToCart, bag, setJournalSelection } = usePrototype();
  const bagQuantity = bag?.lines.reduce((total, line) => total + line.quantity, 0) ?? 0;
  const bagTotalCents = bag?.lines.reduce((total, line) => total + line.quantity * line.unitPriceCents, 0) ?? 0;
  const query = normalizeExplore(search);
  const cityRestaurants = SYNTHETIC_RESTAURANTS.filter((restaurant) => city === 'Todas as cidades' || restaurant.city === city);
  const noCityRestaurants = city !== 'Todas as cidades' && cityRestaurants.length === 0;
  const relevantCategories = getPrototypeDiscoveryCategories(cityRestaurants);
  const restaurants = cityRestaurants.filter((restaurant) =>
    (category === 'Todas' || restaurant.category === category) &&
    matchesHomeFilters(restaurant, homeFilters) &&
    (!savedOnly || savedIds.includes(restaurant.id)) &&
    restaurantMatchesMarket(restaurant, query),
  );
  const hasFilters = category !== 'Todas' || homeFilters.length > 0;
  const showHomeEditorial = !query && !savedOnly;
  const showHomeBanner = showHomeEditorial && cityRestaurants.length > 0;
  const showSuggestions = showHomeBanner && !hasFilters;
  const { clube } = useLocalSearchParams<{ clube?: string }>();
  const clubHome = showHomeEditorial ? buildPrototypeClubHome(city, cityRestaurants,
    readClubDemo(typeof clube === 'string' ? clube : null, __DEV__)) : null;
  const storefront = showSuggestions ? homeMarketPreview(restaurants) : restaurants;
  const suggestions = showSuggestions ? homeDiscover(cityRestaurants, {
    city, minute, preferences: discoveryPrefs, exclude: storefront.map(({ id }) => id),
  }) : [];


  function openExplore() {
    Keyboard.dismiss();
    router.navigate('/explorar');
  }

  function clearFilters() {
    setSavedOnly(false);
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

  function showSaved() {
    closeDrawer();
    setSearch('');
    setCategory('Todas');
    setHomeFilters([]);
    setSavedOnly(true);
  }

  function closeCityPicker() {
    setChoosingCity(false);
    requestAnimationFrame(() => {
      const node = findNodeHandle(cityRef.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
  }
  function chooseCity(value: LocalCity) {
    setCity(value);
    clearFilters();
    setSearch('');
    closeCityPicker();
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.screen, { backgroundColor: palette.page }]}>
      <Tabs.Screen options={{ headerShown: false }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.pageContent, bagQuantity > 0 && styles.pageWithBag]}
        onLayout={({ nativeEvent }) => {
          campaignViewport.current.bottom = campaignViewport.current.top + nativeEvent.layout.height;
          syncCampaignVisibility();
        }}
        scrollEventThrottle={64}
        onScroll={({ nativeEvent }) => {
          if (!showHomeBanner) return;
          const { y } = nativeEvent.contentOffset;
          campaignViewport.current.top = y;
          campaignViewport.current.bottom = y + nativeEvent.layoutMeasurement.height;
          syncCampaignVisibility();
        }}>
        <View style={styles.topbar}>
          <View accessible accessibilityLabel="KÔMI" style={styles.inline}>
            <Image accessible={false} resizeMode="contain" style={styles.wordmark}
              source={theme === 'dark' ? require('../../assets/brand/komi-wordmark-dark.png') : require('../../assets/brand/komi-wordmark-light.png')} />
          </View>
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
          <Pressable ref={avatarRef} accessibilityRole="button" accessibilityLabel="Abrir atalhos"
            accessibilityState={{ expanded: drawerOpen }}
            onPress={() => { Keyboard.dismiss(); setDrawerOpen(true); }} style={styles.avatarTouch}>
            <View style={[styles.avatar, { backgroundColor: palette.accentSoft }]}>
              <KomaIcon name="profile" size={19} color={palette.accentText} />
            </View>
          </Pressable>
        </View>
        <View style={[styles.search, { backgroundColor: palette.raised, borderColor: palette.border }]}>
          <KomaIcon name="search" size={18} color={palette.textMuted} />
          <TextInput accessibilityLabel="Buscar restaurante" placeholder="Buscar restaurante"
            placeholderTextColor={palette.textMuted} value={search} onChangeText={setSearch}
            returnKeyType="search" style={[styles.searchInput, { color: palette.textPrimary }]} />
        </View>
        {showHomeBanner && <HomeEditorialBanner hideClub={!!clubHome} city={city} categories={relevantCategories.map(({ id }) => id)} onExplore={openExplore} blocked={drawerOpen || prefsOpen || clubPreviewOpen || interestOpen || choosingCity || Boolean(selection) || !campaignVisible}
          onVisibilityLayout={(y, height) => {
            campaignViewport.current.y = y;
            campaignViewport.current.height = height;
            syncCampaignVisibility();
          }} />}
        {relevantCategories.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {relevantCategories.map((entry) => {
            const selected = category === entry.id;
            return (
              <Pressable
                key={entry.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setCategory(entry.id)}
                style={styles.category}
              >
                <View style={[styles.categoryGlyph, { backgroundColor: KOMI_CATEGORY_TILES[theme][selected ? 'selected' : 'resting'], borderColor: selected ? palette.actionBg : 'transparent', borderWidth: 1 }]}>
                  <KomaVitrine25d name={komaCategoryIcon(entry.id)} size={39} palette="komi" />
                </View>
                <Text style={[styles.meta, styles.semibold, { color: selected ? palette.accentText : palette.textMuted }]}>{MARKET_CATEGORY_LABELS[entry.id] ?? entry.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        )}
        {noCityRestaurants ? <NativeCityEmpty city={city} theme={theme} onInterest={() => setInterestOpen(true)} /> : <View style={[styles.feedSection, relevantCategories.length > 1 && styles.afterCategories]}>
          <View style={styles.sectionHeader}>
            <Text accessibilityRole="header" style={[styles.sectionHeading, { color: palette.textPrimary }]}>
              {savedOnly ? 'Quero Provar' : query ? 'Restaurantes encontrados' : homeRestaurantHeading(city)}
            </Text>
            {!query && !savedOnly && <Pressable accessibilityRole="button" accessibilityLabel="Ver todos os restaurantes" onPress={openExplore} style={styles.sectionLink}>
              <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>Ver todos</Text>
              <KomaIcon name="arrow" size={16} color={palette.accentText} />
            </Pressable>}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills} keyboardShouldPersistTaps="handled">
            {HOME_FILTERS.map((filter) => {
              const id = filter.id;
              const active = homeFilters.includes(id);
              return <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: active }}
                onPress={() => setHomeFilters((value) => toggleHomeFilter(value, id))}
                style={styles.pillTouch}>
                <View style={[styles.pill, { borderColor: active ? palette.actionBg : palette.border, backgroundColor: active ? palette.actionBg : palette.raised }]}>
                  <Text style={[styles.meta, styles.semibold, { color: active ? palette.actionText : palette.textPrimary }]}>{filter.label}</Text>
                </View>
              </Pressable>;
            })}
            {(hasFilters || savedOnly) && <Pressable accessibilityRole="button" accessibilityLabel="Limpar filtros"
              onPress={clearFilters} style={[styles.pillTouch, styles.clearPills]}>
              <Text style={[styles.meta, styles.semibold, { color: palette.accentText, textDecorationLine: 'underline' }]}>Limpar</Text>
            </Pressable>}
          </ScrollView>
          {storefront.length > 0 ? (
            <View style={styles.posters}>
              {storefront.map((restaurant) => (
                <NativeHomeRestaurantRow
                  key={restaurant.id}
                  theme={theme}
                  restaurant={restaurant}
                  saved={savedIds.includes(restaurant.id)}
                  onOpen={() => setSelection({ restaurant })}
                  onSave={() => toggleSaved(restaurant.id)}
                />
              ))}
            </View>
          ) : (
            <View>
              <View style={styles.inline}>
                <KomaIcon name="empty-search" size={22} color={palette.accentText} />
                <Text accessibilityLiveRegion="polite" style={[styles.body, styles.emptyMessage, { color: palette.textMuted }]}>
                  {savedOnly ? 'Nenhum restaurante salvo com essa seleção.' : query ? 'Nenhum restaurante encontrado para essa busca.' : hasFilters ? 'Nenhum restaurante com esses filtros.' : 'Nenhum restaurante com pedidos pelo KÔMI nesta cidade.'}
                </Text>
              </View>
              {(query || hasFilters || savedOnly) && <Pressable accessibilityRole="button"
                onPress={() => { clearFilters(); setSearch(''); }} style={styles.sectionLink}>
                <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>Mostrar todos os restaurantes</Text>
              </Pressable>}
            </View>
          )}
        </View>}
        {clubHome && <NativeClubStrip key={clubHome.state} theme={theme} view={clubHome}
          onLearnMore={() => { setClubPreviewOpen(true); openNativeClubPreview(() => setClubPreviewOpen(false), clubHome); }} />}
        {showSuggestions && <NativeHomeDiscovery title={homeCollectionTitle(suggestions, minute)} city={city} scrollMemory={discoveryScroll} items={suggestions} theme={theme} savedIds={savedIds} onSave={toggleSaved}
          onOpen={restaurant => setSelection({ restaurant })} />}
      </ScrollView>
      {interestOpen && noCityRestaurants && <NativeCityInterest city={city} theme={theme} onClose={() => setInterestOpen(false)} />}
      {choosingCity && <NativeCityPicker city={city} theme={theme} onClose={closeCityPicker} onSelect={chooseCity} />}
      {prefsOpen && <NativeHomePreferenceSheet theme={theme} preferences={discoveryPrefs}
        options={homePreferenceOptions(SYNTHETIC_RESTAURANTS)} onClose={() => setPrefsOpen(false)}
        onApply={next => { setDiscoveryPrefs(next); setPrefsOpen(false); }} />}
      {bagQuantity > 0 && <FloatingBag theme={theme} quantity={bagQuantity} totalCents={bagTotalCents} onPress={() => router.navigate('/pedidos')} />}
      {drawerOpen && <NativeHomeShortcuts theme={theme} onClose={closeDrawer} onSaved={showSaved} onPreferences={() => { setDrawerOpen(false); setPrefsOpen(true); }} />}
      <NativeLocalMenu
        theme={theme}
        selection={selection}
        onSelection={setSelection}
        onClose={() => setSelection(null)}
        onAdd={addToCart}
        onRegister={(restaurant, item) => { setJournalSelection({ restaurantId: restaurant.id, itemId: item?.id ?? '' }); router.navigate('/registrar'); }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  pageContent: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 48, gap: 12 },
  pageWithBag: { paddingBottom: 94 },
  topbar: { minHeight: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', columnGap: 4 },
  wordmark: { width: 80, height: 36.5 },
  brand: { fontSize: 13, fontWeight: '800' },
  cityButton: { flexShrink: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, borderRadius: 14 },
  search: { minHeight: 46, borderWidth: 1, borderRadius: 11, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
  searchInput: { flex: 1, minHeight: 44, fontSize: 15 },
  pills: { gap: 6 },
  clearPills: { paddingHorizontal: 5 },
  pillTouch: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  pill: { borderRadius: 999, minHeight: 31, paddingHorizontal: 10, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  avatarTouch: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 35, height: 35, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  feedSection: { gap: 3 },
  afterCategories: { marginTop: -5 },
  sectionHeader: { gap: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  sectionHeading: { fontSize: 20, fontWeight: '800', letterSpacing: -0.6, flexShrink: 1 },
  sectionLink: { minWidth: 44, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5 },
  emptyMessage: { flexShrink: 1 },
  filters: { gap: 10, paddingHorizontal: 2 },
  category: { minWidth: 50, minHeight: 60, alignItems: 'center', gap: 4 },
  categoryGlyph: { width: 46, height: 44, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  posters: { width: '100%' },
  meta: { fontSize: 12, lineHeight: 18 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  semibold: { fontWeight: '700' },
  tabular: { fontVariant: ['tabular-nums'] },
  body: { fontSize: 14 },
  float: { position: 'absolute', left: 16, right: 16, bottom: 19 },
  bagButton: { minHeight: 48, borderRadius: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5, padding: 12 },
});
