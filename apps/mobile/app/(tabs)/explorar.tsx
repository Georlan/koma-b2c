import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KOMI_EDITORIAL_TOKENS, KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { getStoreCollections, filterStoreCollection, normalizeExplore, restaurantMatches, type StoreCollection } from '@koma-b2c/domain/prototype-explore';
import { usePrototype } from '../../src/PrototypeContext';
import { KomaIcon } from '../../src/components/KomaIcon';
import { NativeRestaurantPoster } from '../../src/components/NativeRestaurantPoster';
import { NativeLocalMenu, type LocalSelection } from '../../src/components/NativeLocalMenu';

export default function ExplorarScreen() {
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const p = KOMI_TOKENS[theme];
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StoreCollection>('todas');
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { city, savedIds, toggleSaved, addToCart } = usePrototype();
  const stores = SYNTHETIC_RESTAURANTS.filter((r) => city === 'Todas as cidades' || r.city === city);
  const term = normalizeExplore(query);
  const options = getStoreCollections(stores, savedIds);
  const selected = options.some(({ id }) => id === filter) || filter === 'salvas' ? filter : 'todas';
  const matches = filterStoreCollection(stores, selected, savedIds).filter((store) => restaurantMatches(store, term));
  const cardWidth = Math.min((width - 42) / 2, 320);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} testID="explore-local" style={[styles.screen, { backgroundColor: p.page }]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.kicker}>EXPLORAR</Text>
            <Text accessibilityRole="header" style={styles.heading}>Guia da cidade</Text>
            <Text style={styles.city}>{city}</Text>
          </View>
          <KomaIcon name="explore" size={38} color={KOMI_EDITORIAL_TOKENS.mint} />
        </View>
        <View style={[styles.search, { backgroundColor: p.raised, borderColor: p.border }]}>
          <KomaIcon name="search" size={18} color={p.textMuted} />
          <TextInput value={query} onChangeText={setQuery} accessibilityLabel="Buscar no Explorar" placeholder="Buscar restaurante"
            placeholderTextColor={p.textMuted} style={[styles.input, { color: p.textPrimary }]} />
        </View>
        {options.length > 1 && <View style={styles.filters}>
          {options.map(({ id, label }) => <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: id === selected }}
            onPress={() => setFilter(id)} style={[styles.pill, { backgroundColor: id === selected ? p.accentSoft : p.raised, borderColor: id === selected ? p.actionBg : p.border }]}>
            <Text style={[styles.label, { color: id === selected ? p.accentText : p.textPrimary }]}>{label}</Text>
          </Pressable>)}
        </View>}
        <View style={styles.grid}>
          {matches.map((restaurant) => <NativeRestaurantPoster key={restaurant.id} theme={theme} restaurant={restaurant}
            width={cardWidth} saved={savedIds.includes(restaurant.id)} onOpen={() => setSelection({ restaurant })} onSave={() => toggleSaved(restaurant.id)} />)}
        </View>
        {!matches.length && <View>
          <Text style={{ color: p.textMuted }}>{selected === 'salvas' ? 'Nenhum restaurante salvo neste recorte.' : 'Nenhum restaurante encontrado.'}</Text>
          {selected !== 'todas' && <Pressable accessibilityRole="button" onPress={() => setFilter('todas')} style={styles.reset}>
            <Text style={[styles.label, { color: p.accentText }]}>Ver todas</Text>
          </Pressable>}
        </View>}
      </ScrollView>
      <NativeLocalMenu theme={theme} selection={selection} onSelection={setSelection} onClose={() => setSelection(null)} onAdd={addToCart} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', padding: 16, gap: 12 },
  hero: { minHeight: 100, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, gap: 10,
    borderRadius: 14, borderBottomRightRadius: 26, backgroundColor: KOMI_EDITORIAL_TOKENS.ink },
  heroCopy: { flex: 1, gap: 3 },
  kicker: { color: KOMI_EDITORIAL_TOKENS.mint, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  heading: { color: KOMI_EDITORIAL_TOKENS.paper, fontSize: 27, fontWeight: '800', letterSpacing: -.7 },
  city: { color: KOMI_EDITORIAL_TOKENS.paper, fontSize: 12 },
  search: { minHeight: 44, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, gap: 8 },
  input: { flex: 1, minHeight: 44 },
  filters: { gap: 6, flexDirection: 'row', flexWrap: 'wrap' },
  pill: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: 9, borderRadius: 12, borderWidth: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 16 },
  label: { fontWeight: '700', fontSize: 12 },
  reset: { minWidth: 44, minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
});
