import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, findNodeHandle, Image, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { CATALOG_RESULT_MODES, getExploreResults, getStoreCollections, normalizeExplore, type CatalogResultMode, type ExploreOccasion, type StoreCollection } from '@koma-b2c/domain/prototype-explore';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { usePrototype } from '../../src/PrototypeContext';
import { KomaIcon } from '../../src/components/KomaIcon';
import { JourneyAction, JourneyHeading, type JourneyPalette, journeyStyles as journey } from '../../src/components/NativeJourney';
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
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<CatalogResultMode>('restaurants');
  const searchInput = useRef<TextInput>(null);
  const selectionOrigin = useRef<View | null>(null);
  const [filter, setFilter] = useState<StoreCollection>('todas');
  const [occasion, setOccasion] = useState<ExploreOccasion | null>(null);
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { city, savedIds, toggleSaved, addToCart, journal, setJournalSelection, guideIntent, setGuideIntent } = usePrototype();
  useEffect(() => { setQuery(''); setMode('restaurants'); setFilter('todas'); setOccasion(null); }, [city]);
  useEffect(() => {
    if (!guideIntent) return;
    setQuery(guideIntent.query ?? '');
    setMode(guideIntent.mode ?? 'restaurants');
    setFilter(guideIntent.collection ?? 'todas');
    setOccasion(guideIntent.occasion ?? null);
    setGuideIntent(null);
  }, [guideIntent, setGuideIntent]);
  const stores = SYNTHETIC_RESTAURANTS.filter((r) => city === 'Todas as cidades' || r.city === city);
  const visited = getVisitedStores(journal.entries);
  const options = getStoreCollections(stores, savedIds, visited, filter).filter(({ id }) => id !== 'salvas');
  const selected = filter;
  const { matches, dishes, occasions, selectedOccasion } = getExploreResults(stores, {
    query, collection: selected, occasion, savedIds, visitedIds: visited,
  });
  const hasTerm = Boolean(normalizeExplore(query));
  const showDishes = hasTerm && mode === 'dishes';
  const hasFilters = selected !== 'todas' || selectedOccasion !== null;
  const cardWidth = Math.min((width - 42) / 2, 320);

  function clearFilters() {
    setFilter('todas');
    setOccasion(null);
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
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={journey.content}>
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
        <Text accessibilityRole="header" style={[journey.sectionTitle, { color: p.textPrimary }]}>
          {showDishes ? 'Pratos encontrados' : hasTerm ? 'Restaurantes encontrados' : 'Restaurantes'}
        </Text>
        <View style={journey.wrap}>
          {options.map(({ id, label }) => <JourneyAction key={id} label={label} palette={p}
            selected={id === selected} onPress={() => setFilter(id)} />)}
          <JourneyAction label={showDishes ? "Quero Provar de restaurantes" : "Quero Provar"} palette={p} onPress={() => router.navigate({ pathname: '/perfil', params: { secao: 'quero-provar', origem: 'explorar' } })} />
        </View>
        {hasFilters && (showDishes ? dishes.length > 0 : matches.length > 0) &&
          <Pressable accessibilityRole="button" onPress={clearFilters} style={styles.reset}>
            <Text style={[journey.label, { color: p.accentText }]}>Remover filtros</Text>
          </Pressable>}
        {showDishes && dishes.length > 0 ? (
          <View testID="guide-dish-results">
            {dishes.map(({ restaurant, item, notice }) => <NativeDishRow key={`${restaurant.id}/${item.id}`} theme={theme} item={item}
              restaurantName={restaurant.name} availabilityNotice={notice ?? 'Disponível'}
              onPress={source => openResult({ restaurant, item, returnToResults: true }, source)} />)}
          </View>
        ) : !showDishes && matches.length > 0 ? hasTerm ? (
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
          onClearQuery={() => { setQuery(''); Keyboard.dismiss(); }} onHome={() => { Keyboard.dismiss(); router.navigate('/'); }} />}
      </ScrollView>
      <NativeLocalMenu theme={theme} selection={selection} onSelection={setSelection} onClose={closeResult} onAdd={addToCart}
        onRegister={(restaurant, item) => { setJournalSelection({ restaurantId: restaurant.id, itemId: item?.id ?? '' }); router.navigate('/registrar'); }} />
    </SafeAreaView>
  );
}

function GuideEmptyState({ palette: p, noCatalog, showDishes, hasTerm, hasFilters, onClearFilters, onEditQuery, onClearQuery, onHome }: {
  palette: JourneyPalette;
  noCatalog: boolean;
  showDishes: boolean;
  hasTerm: boolean;
  hasFilters: boolean;
  onClearFilters: () => void;
  onEditQuery: () => void;
  onClearQuery: () => void;
  onHome: () => void;
}) {
  const title = noCatalog ? 'O guia desta cidade ainda está vazio.' : showDishes
    ? 'Nenhum prato encontrado.' : 'Nenhum restaurante encontrado.';
  const description = noCatalog ? 'Volte ao Início para escolher outra cidade.' : hasFilters
    ? 'Remova os filtros para ampliar o recorte.' : 'Tente um nome, ingrediente ou termo mais curto.';
  return <View testID={noCatalog ? 'guide-empty-catalog' : 'guide-empty-search'}
    style={[styles.empty, { backgroundColor: p.panel, borderColor: p.border }]}>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.emptyArt, { backgroundColor: p.accentSoft }]}>
      <KomaIcon name={noCatalog ? 'restaurant' : 'search'} size={22} color={p.accentText} treatment="outline" />
    </View>
    <View style={styles.emptyCopy}>
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[journey.label, { color: p.textPrimary }]}>{title}</Text>
      <Text style={[journey.muted, { color: p.textSecondary }]}>{description}</Text>
      <View style={journey.wrap}>
        {noCatalog ? <JourneyAction label="Voltar ao Início" palette={p} onPress={onHome} /> : <>
          {hasFilters
            ? <JourneyAction label="Remover filtros" palette={p} onPress={onClearFilters} />
            : hasTerm && <JourneyAction label="Alterar termo" palette={p} onPress={onEditQuery} />}
          {hasTerm && <JourneyAction label="Voltar à descoberta" palette={p} onPress={onClearQuery} />}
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
  empty: { flexDirection: 'row', gap: 10, padding: 12, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14 },
  emptyArt: { height: 36, width: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  emptyCopy: { flex: 1, minWidth: 0, gap: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 16 },
  reset: { minWidth: 44, minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
});
