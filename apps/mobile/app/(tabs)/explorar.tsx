import { useEffect, useRef, useState } from 'react';
import { Image, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { CATALOG_RESULT_MODES, getExploreResults, getStoreCollections, normalizeExplore, type CatalogResultMode, type ExploreOccasion, type StoreCollection } from '@koma-b2c/domain/prototype-explore';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { usePrototype } from '../../src/PrototypeContext';
import { KomaIcon } from '../../src/components/KomaIcon';
import { JourneyAction, JourneyHeading, journeyStyles as journey } from '../../src/components/NativeJourney';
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
  const cardWidth = Math.min((width - 42) / 2, 320);

  function reset() {
    setQuery('');
    setMode('restaurants');
    setFilter('todas');
    setOccasion(null);
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} testID="explore-local" style={[styles.screen, { backgroundColor: p.page }]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={journey.content}>
        <JourneyHeading title="Guia da cidade" description={city} palette={p} />
        <View style={[styles.search, { backgroundColor: p.raised, borderColor: p.border }]}>
          <KomaIcon name="search" size={18} color={p.textMuted} />
          <TextInput ref={searchInput} value={query} onChangeText={setQuery} returnKeyType="search" accessibilityLabel="Buscar no Explorar"
            placeholder="Buscar prato ou restaurante" placeholderTextColor={p.textMuted} style={[styles.input, { color: p.textPrimary }]} />
          {query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" style={styles.clear}
            onPress={() => { setQuery(''); searchInput.current?.focus(); }}>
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
          <JourneyAction label="Quero Provar" palette={p} onPress={() => router.navigate({ pathname: '/perfil', params: { secao: 'quero-provar', origem: 'explorar' } })} />
        </View>
        {(selected !== 'todas' || selectedOccasion) && <Pressable accessibilityRole="button" onPress={reset} style={styles.reset}>
          <Text style={[journey.label, { color: p.accentText }]}>Limpar seleção</Text>
        </Pressable>}
        {showDishes ? (
          dishes.length ? <View style={journey.section}>
            {dishes.map(({ restaurant, item, notice }) => <NativeDishRow key={`${restaurant.id}/${item.id}`} theme={theme} item={item}
              restaurantName={notice && notice !== 'Indisponível' ? `${restaurant.name} · ${notice}` : restaurant.name}
              onPress={() => { Keyboard.dismiss(); setSelection({ restaurant, item, returnToResults: true }); }} />)}
          </View> : <Text accessibilityLiveRegion="polite" style={{ color: p.textMuted }}>
            {stores.length === 0 ? 'O guia desta cidade ainda está vazio.' : 'Nenhum prato encontrado. Tente outro termo ou ajuste os filtros.'}
          </Text>
        ) : matches.length ? <View style={styles.grid}>
          {matches.map(restaurant => <NativeRestaurantPoster key={restaurant.id} theme={theme} restaurant={restaurant}
            width={cardWidth} saved={savedIds.includes(restaurant.id)}
            onOpen={() => { Keyboard.dismiss(); setSelection({ restaurant }); }} onSave={() => toggleSaved(restaurant.id)} />)}
        </View> : <Text accessibilityLiveRegion="polite" style={{ color: p.textMuted }}>
          {stores.length === 0 ? 'O guia desta cidade ainda está vazio.' : selected === 'salvas' ? 'Nenhum restaurante salvo neste recorte.' : selected === 'visitadas' ? 'Nenhuma visita registrada neste recorte.' : 'Nenhum restaurante encontrado.'}
        </Text>}
      </ScrollView>
      <NativeLocalMenu theme={theme} selection={selection} onSelection={setSelection} onClose={() => setSelection(null)} onAdd={addToCart}
        onRegister={(restaurant, item) => { setJournalSelection({ restaurantId: restaurant.id, itemId: item?.id ?? '' }); router.navigate('/registrar'); }} />
    </SafeAreaView>
  );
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 16 },
  reset: { minWidth: 44, minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
});
