import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AccessibilityInfo, findNodeHandle, Image, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme, useWindowDimensions } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import {
  CATALOG_RESULT_MODES, countGuideFilters, EMPTY_GUIDE_FILTERS, getExploreResults, getGuideFilterOptions, getStoreCollections,
  guideFiltersFromCollection, normalizeExplore, withGuideQuickCollection,
  type CatalogResultMode, type ExploreOccasion, type GuideFilters, type StoreCollection,
} from '@koma-b2c/domain/prototype-explore';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { usePrototype } from '../../src/PrototypeContext';
import { KomaIcon } from '../../src/components/KomaIcon';
import { JourneyAction, JourneyHeading, type JourneyPalette, journeyStyles as journey } from '../../src/components/NativeJourney';
import { isKomiSymbolInView, NativeKomiSymbol } from '../../src/components/NativeKomiSymbol';
import { NativeGuideFiltersSheet } from '../../src/components/NativeGuideFiltersSheet';
import { NativeHomeRestaurantRow } from '../../src/components/NativeHomeRestaurantRow';
import { NativeRestaurantPoster } from '../../src/components/NativeRestaurantPoster';
import { NativeDishRow, NativeLocalMenu, type LocalSelection } from '../../src/components/NativeLocalMenu';

const occasionArt = {
  almoco: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
  lanche: require('../../../web/public/images/koma-campanha-burger.webp'),
} as const;

export default function ExplorarScreen() {
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const p = KOMI_TOKENS[theme];
  const { width } = useWindowDimensions();
  const router = useRouter();
  const reduced = useReducedMotion();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<CatalogResultMode>('restaurants');
  const searchInput = useRef<TextInput>(null);
  const selectionOrigin = useRef<View | null>(null);
  const [focused, setFocused] = useState(false);
  const [emptyVisible, setEmptyVisible] = useState(false);
  const viewport = useRef({ top: 0, bottom: 0, y: 0, height: 0, visible: false });
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));
  const [filters, setFilters] = useState<GuideFilters>(EMPTY_GUIDE_FILTERS);
  const [filterDraft, setFilterDraft] = useState<GuideFilters | null>(null);
  const [occasionDraft, setOccasionDraft] = useState<ExploreOccasion | null>(null);
  const filterButton = useRef<View>(null);
  const [occasion, setOccasion] = useState<ExploreOccasion | null>(null);
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { city, savedIds, toggleSaved, addToCart, journal, setJournalSelection, guideIntent, setGuideIntent } = usePrototype();
  useEffect(() => {
    setQuery(''); setMode('restaurants'); setFilters(EMPTY_GUIDE_FILTERS); setFilterDraft(null); setOccasion(null); setOccasionDraft(null);
  }, [city]);
  useEffect(() => {
    if (!guideIntent) return;
    setQuery(guideIntent.query ?? '');
    setMode(guideIntent.mode ?? 'restaurants');
    setFilters(guideFiltersFromCollection(guideIntent.collection ?? 'todas'));
    setFilterDraft(null);
    setOccasion(guideIntent.occasion ?? null);
    setGuideIntent(null);
  }, [guideIntent, setGuideIntent]);
  const stores = SYNTHETIC_RESTAURANTS.filter((r) => city === 'Todas as cidades' || r.city === city);
  const visited = getVisitedStores(journal.entries);
  const options = getStoreCollections(stores, savedIds, visited).filter(({ id }) => id !== 'salvas');
  const filterOptions = getGuideFilterOptions(stores, savedIds, visited);
  const resultParams = { query, collection: 'todas' as const, occasion, savedIds, visitedIds: visited };
  const { matches, dishes, occasions, selectedOccasion } = getExploreResults(stores, { ...resultParams, advanced: filters });
  const hasTerm = Boolean(normalizeExplore(query));
  const showDishes = hasTerm && mode === 'dishes';
  const emptySearch = stores.length > 0 && (showDishes ? dishes.length === 0 : matches.length === 0);
  useLayoutEffect(() => {
    if (!emptySearch) {
      viewport.current.height = 0;
      viewport.current.visible = false;
      setEmptyVisible(false);
    }
  }, [emptySearch]);

  function syncGuideSymbolVisibility() {
    const box = viewport.current;
    const next = isKomiSymbolInView(box.top, box.bottom, box.y, box.height);
    if (next === box.visible) return;
    box.visible = next;
    setEmptyVisible(next);
  }

  const appliedCount = countGuideFilters(filters);
  const hasFilters = appliedCount > 0 || selectedOccasion !== null;
  const cardWidth = Math.min((width - 42) / 2, 320);
  const draftMatches = filterDraft ? getExploreResults(stores, { ...resultParams, occasion: occasionDraft, advanced: filterDraft }) : null;
  const draftOccasionLabel = occasions.find(item => item.id === occasionDraft)?.label;
  const compactRestaurants = hasTerm || matches.length === 1;
  const draftCount = draftMatches ? (showDishes ? draftMatches.dishes.length : draftMatches.matches.length) : 0;
  const countLabel = (count: number) => showDishes
    ? `${count} ${count === 1 ? 'prato' : 'pratos'}`
    : `${count} ${count === 1 ? 'restaurante' : 'restaurantes'}`;

  function isQuickSelected(id: StoreCollection) {
    if (id === 'todas') return filters.availability === 'all' && filters.personal === 'all';
    if (id === 'pedidos') return filters.availability === 'orderable';
    if (id === 'guia') return filters.availability === 'guide';
    if (id === 'visitadas') return filters.personal === 'visited';
    return filters.personal === 'saved';
  }

  function clearFilters() {
    setFilters(EMPTY_GUIDE_FILTERS);
    setOccasion(null);
  }

  function closeFilters() {
    setFilterDraft(null);
    requestAnimationFrame(() => {
      const node = findNodeHandle(filterButton.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
  }

  function openResult(next: LocalSelection, source: View | null = null) {
    Keyboard.dismiss();
    selectionOrigin.current = source;
    setSelection(next);
  }

  function closeResult() {
    setSelection(null);
    const source = selectionOrigin.current;
    selectionOrigin.current = null;
    if (source) requestAnimationFrame(() => {
      const node = findNodeHandle(source);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} testID="explore-local" style={[styles.screen, { backgroundColor: p.page }]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={journey.content}
        accessibilityElementsHidden={Boolean(filterDraft)} importantForAccessibility={filterDraft ? 'no-hide-descendants' : 'auto'}
        scrollEventThrottle={64} onLayout={({ nativeEvent: { layout } }) => {
          viewport.current.bottom = viewport.current.top + layout.height;
          syncGuideSymbolVisibility();
        }} onScroll={({ nativeEvent }) => {
          viewport.current.top = nativeEvent.contentOffset.y;
          viewport.current.bottom = viewport.current.top + nativeEvent.layoutMeasurement.height;
          if (emptySearch) syncGuideSymbolVisibility();
        }}>
        <JourneyHeading title="Guia da cidade" description={city} palette={p} />
        <View style={[styles.search, { backgroundColor: p.raised, borderColor: p.border }]}>
          <KomaIcon name="search" size={18} color={p.textMuted} />
          <TextInput ref={searchInput} value={query} onChangeText={setQuery} returnKeyType="search" onSubmitEditing={Keyboard.dismiss} accessibilityLabel="Buscar no Explorar"
            placeholder="Buscar prato ou restaurante" placeholderTextColor={p.textMuted} style={[styles.input, { color: p.textPrimary }]} />
          {query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" style={styles.clear}
            onPress={() => setQuery('')}>
            <KomaIcon name="close" size={18} color={p.textPrimary} />
          </Pressable>}
        </View>
        {occasions.length > 0 && !hasTerm && <View style={journey.section}>
          <Text accessibilityRole="header" style={[journey.sectionTitle, { color: p.textPrimary }]}>Por ocasião</Text>
          <ScrollView horizontal keyboardShouldPersistTaps="handled" contentContainerStyle={styles.occasionTrack} showsHorizontalScrollIndicator={false}>
            {occasions.map(({ id, label, icon, stores: places }) => {
              const active = selectedOccasion === id;
              const asset = id === 'almoco' || id === 'lanche' ? occasionArt[id] : null;
              return <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={label}
                onPress={() => setOccasion(active ? null : id)} style={[styles.occasion, { backgroundColor: active ? p.accentSoft : p.raised, borderColor: active ? p.actionBg : p.border }]}>
                <View style={styles.occasionCopy}>
                  <Text style={[journey.label, { color: p.textPrimary }]}>{label}</Text>
                  <Text style={[journey.muted, { color: p.textMuted }]}>{places.length} {places.length === 1 ? 'restaurante' : 'restaurantes'}</Text>
                </View>
                {asset ? <Image source={asset} accessible={false} style={styles.occasionArt} resizeMode="contain" />
                  : <KomaIcon name={icon} size={28} color={p.accentText} />}
              </Pressable>;
            })}
          </ScrollView>
        </View>}
        {hasTerm && <View accessibilityLabel="Tipo de resultado" style={[styles.modes, { backgroundColor: p.raised }]}>
          {CATALOG_RESULT_MODES.map(({ id, label }) => {
            const selectedMode = mode === id;
            return <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: selectedMode }}
              onPress={() => setMode(id)} style={({ pressed }) => [styles.mode, {
                borderColor: selectedMode ? p.border : 'transparent',
                backgroundColor: selectedMode ? p.panel : pressed ? p.accentSoft : 'transparent',
              }]}>
              <Text style={[journey.label, { color: selectedMode ? p.accentText : p.textMuted }]}>{label}</Text>
            </Pressable>;
          })}
        </View>}
        <View style={styles.resultHeading}>
          <Text accessibilityRole="header" style={[journey.sectionTitle, styles.resultTitle, { color: p.textPrimary }]}>
            {showDishes ? 'Pratos encontrados' : hasTerm ? 'Restaurantes encontrados' : 'Restaurantes'}
          </Text>
          {(hasTerm || hasFilters) && <Text accessibilityLiveRegion="polite" style={[journey.muted, styles.resultCount, { color: p.textSecondary }]}>
            {countLabel(showDishes ? dishes.length : matches.length)}
          </Text>}
        </View>
        <View style={journey.wrap}>
          {stores.length > 0 && <Pressable ref={filterButton} accessibilityRole="button"
            accessibilityLabel={appliedCount ? `Filtros, ${appliedCount} ${appliedCount === 1 ? 'ativo' : 'ativos'}` : 'Filtros'}
            onPress={() => { Keyboard.dismiss(); setOccasionDraft(selectedOccasion); setFilterDraft(filters); }} style={({ pressed }) => [
              journey.action, styles.filterButton, {
                backgroundColor: appliedCount || pressed ? p.accentSoft : p.panel,
                borderColor: appliedCount ? p.actionBg : p.border,
              },
            ]}>
            <Text style={[journey.label, { color: appliedCount ? p.accentText : p.textPrimary }]}>Filtros</Text>
            {appliedCount > 0 && <Animated.View key={appliedCount} entering={reduced ? undefined : FadeIn.duration(130).reduceMotion(ReduceMotion.System)}>
              <Text style={[journey.label, styles.filterBadge, { backgroundColor: p.actionBg, color: p.actionText }]}>{appliedCount}</Text>
            </Animated.View>}
          </Pressable>}
          {options.length > 1 && options.map(({ id, label }) => <JourneyAction key={id} label={label} palette={p}
            selected={isQuickSelected(id)} onPress={() => setFilters(prev => withGuideQuickCollection(prev, id))} />)}
          <JourneyAction label={showDishes ? "Quero Provar de restaurantes" : "Quero Provar"} palette={p}
            onPress={() => router.navigate({ pathname: '/perfil', params: { secao: 'quero-provar', origem: 'explorar' } })} />
        </View>
        {showDishes && dishes.length > 0 ? (
          <View testID="guide-dish-results">
            {dishes.map(({ restaurant, item, notice }) => <NativeDishRow key={`${restaurant.id}/${item.id}`} theme={theme} item={item}
              restaurantName={restaurant.name} availabilityNotice={notice ?? 'Disponível'}
              onPress={source => openResult({ restaurant, item, returnToResults: true }, source)} />)}
          </View>
        ) : !showDishes && matches.length > 0 ? compactRestaurants ? (
          <View testID="guide-compact-restaurant-results">
            {matches.map(restaurant => <NativeHomeRestaurantRow key={restaurant.id} theme={theme} restaurant={restaurant}
              showCity={city === 'Todas as cidades'} saved={savedIds.includes(restaurant.id)}
              onOpen={source => openResult({ restaurant }, source)} onSave={() => toggleSaved(restaurant.id)} />)}
          </View>
        ) : (
          <View testID="guide-editorial-restaurants" style={styles.grid}>
            {matches.map(restaurant => <NativeRestaurantPoster key={restaurant.id} theme={theme} restaurant={restaurant}
              width={cardWidth} saved={savedIds.includes(restaurant.id)}
              onOpen={() => openResult({ restaurant })} onSave={() => toggleSaved(restaurant.id)} />)}
          </View>
        ) : <GuideEmptyState palette={p} noCatalog={stores.length === 0} showDishes={showDishes} hasTerm={hasTerm} hasFilters={hasFilters}
          onClearFilters={clearFilters} onEditQuery={() => searchInput.current?.focus()}
          visible={focused && emptyVisible && !filterDraft && !selection}
          onLayout={(y, height) => {
            viewport.current.y = y;
            viewport.current.height = height;
            syncGuideSymbolVisibility();
          }}
          onClearQuery={() => { setQuery(''); Keyboard.dismiss(); }} onHome={() => { Keyboard.dismiss(); router.navigate('/'); }} />}
      </ScrollView>
      {filterDraft && <NativeGuideFiltersSheet palette={p} draft={filterDraft} options={filterOptions} countLabel={countLabel(draftCount)}
        dishesMode={showDishes} occasionLabel={draftOccasionLabel} onRemoveOccasion={() => setOccasionDraft(null)}
        onChange={setFilterDraft} onClear={() => setFilterDraft(EMPTY_GUIDE_FILTERS)} onCancel={closeFilters}
        onApply={() => { setFilters(filterDraft); setOccasion(occasionDraft); closeFilters(); }} />}
      <NativeLocalMenu theme={theme} selection={selection} onSelection={setSelection} onClose={closeResult} onAdd={addToCart}
        onRegister={(restaurant, item) => { setJournalSelection({ restaurantId: restaurant.id, itemId: item?.id ?? '' }); router.navigate('/registrar'); }} />
    </SafeAreaView>
  );
}

function GuideEmptyState({ palette: p, noCatalog, showDishes, hasTerm, hasFilters, visible, onLayout, onClearFilters, onEditQuery, onClearQuery, onHome }: {
  palette: JourneyPalette;
  noCatalog: boolean;
  showDishes: boolean;
  hasTerm: boolean;
  hasFilters: boolean;
  visible: boolean;
  onLayout: (y: number, height: number) => void;
  onClearFilters: () => void;
  onEditQuery: () => void;
  onClearQuery: () => void;
  onHome: () => void;
}) {
  const title = noCatalog ? 'O guia desta cidade ainda está vazio.' : showDishes
    ? 'Nenhum prato encontrado.' : 'Nenhum restaurante encontrado.';
  const description = noCatalog ? 'Escolha outra cidade para ver o que há no Guia.' : hasFilters
    ? 'Experimente remover filtros para ampliar os resultados.'
    : showDishes ? 'Tente o nome do prato ou um ingrediente.' : 'Tente o nome do restaurante, o bairro ou um tipo de comida.';
  return <View testID={noCatalog ? 'guide-empty-catalog' : 'guide-empty-search'}
    onLayout={noCatalog ? undefined : ({ nativeEvent: { layout } }) => onLayout(layout.y, layout.height)}
    style={[styles.empty, { backgroundColor: p.panel, borderColor: p.border }]}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.emptyArt, { backgroundColor: p.accentSoft }]}>
      {noCatalog ? <KomaIcon name="pin" size={22} color={p.accentText} treatment="outline" /> : <NativeKomiSymbol name="busca" color={p.accentText} size={30} signal={visible ? "no-results" : undefined} visible={visible} enter />}
    </View>
    <View style={styles.emptyCopy}>
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[styles.emptyTitle, { color: p.textPrimary }]}>{title}</Text>
      <Text style={[journey.muted, { color: p.textSecondary }]}>{description}</Text>
      <View style={journey.wrap}>
        {noCatalog ? <JourneyAction label="Voltar ao Início" palette={p} onPress={onHome} /> : <>
          {hasFilters
            ? <JourneyAction label="Remover filtros" palette={p} onPress={onClearFilters} />
            : hasTerm && <JourneyAction label="Alterar termo" palette={p} onPress={onEditQuery} />}
          {hasTerm && <JourneyAction label={hasFilters ? 'Limpar termo' : 'Voltar à descoberta'} palette={p} onPress={onClearQuery} />}
        </>}
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  search: { minHeight: 44, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, gap: 8 },
  input: { flex: 1, minHeight: 44, minWidth: 0 },
  clear: { width: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  modes: { flexDirection: 'row', gap: 3, padding: 3, borderRadius: 14 },
  mode: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 11, borderWidth: 1 },
  occasionTrack: { gap: 8 },
  occasion: { width: 163, minHeight: 77, borderWidth: 1, borderRadius: 10, borderBottomRightRadius: 18,
    padding: 7, flexDirection: 'row', alignItems: 'center', gap: 5 },
  occasionCopy: { flex: 1, gap: 4 },
  occasionArt: { width: 46, height: 60 },
  empty: { flexDirection: 'row', gap: 12, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14 },
  emptyArt: { height: 40, width: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  emptyCopy: { flex: 1, minWidth: 0, gap: 6 },
  emptyTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -.25 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 16 },
  resultHeading: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 8, rowGap: 2 },
  resultTitle: { flexGrow: 1, flexShrink: 1 },
  resultCount: { fontVariant: ['tabular-nums'] },
  filterButton: { flexDirection: 'row', gap: 5 },
  filterBadge: { minWidth: 18, textAlign: 'center', paddingHorizontal: 4, borderRadius: 9, fontSize: 11, lineHeight: 18, fontVariant: ['tabular-nums'] },

});
