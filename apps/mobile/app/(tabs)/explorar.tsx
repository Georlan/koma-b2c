import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { buildPrototypeExplore, filterPrototypeExplore, normalizeExplore, type ExploreCollectionId } from '@koma-b2c/domain/prototype-explore';
import { usePrototype } from '../../src/PrototypeContext';
import { KomaIcon } from '../../src/components/KomaIcon';
import { KomaCatalogArt } from '../../src/components/KomaNativeEditorialArt';
import { NativeRestaurantPoster } from '../../src/components/NativeRestaurantPoster';
import { canOrderLocally, NativeLocalMenu, type LocalSelection } from '../../src/components/NativeLocalMenu';

export default function ExplorarScreen() {
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const p = KOMA_TOKENS[theme];
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const places = mode === 'restaurantes';
  const [query, setQuery] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [filter, setFilter] = useState<ExploreCollectionId>('todos');
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { city, savedIds, toggleSaved, savedPins, toggleSavedPin, addToCart } = usePrototype();
  const stores = SYNTHETIC_RESTAURANTS.filter((r) => city === 'Todas as cidades' || r.city === city);
  const term = normalizeExplore(query);
  const matches = stores.filter((r) => (!onlyOpen || canOrderLocally(r)) &&
    (!term || normalizeExplore(`${r.name} ${r.category} ${r.neighborhood} ${r.menu.map((item) => item.name).join(' ')}`).includes(term)));
  const { pins, collections } = buildPrototypeExplore(stores, query);
  const showSaved = pins.some(({ key }) => savedPins.includes(key)) || filter === 'salvos';
  const options: { id: ExploreCollectionId; label: string }[] = [
    { id: 'todos', label: 'Tudo' }, ...collections, ...(showSaved ? [{ id: 'salvos' as const, label: 'Salvos' }] : []),
  ];
  const selected = options.some(({ id }) => id === filter) ? filter : 'todos';
  const displayed = filterPrototypeExplore(pins, selected, savedPins);
  const cardWidth = Math.min((width - 42) / 2, 320);
  function switchMode(value: 'pratos' | 'restaurantes') {
    router.setParams({ mode: value });
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} testID="explore-local" style={[styles.screen, { backgroundColor: p.page }]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={[styles.heading, { color: p.textPrimary }]}>Explorar</Text>
          <Text style={[styles.note, { color: p.textMuted }]}>{city}</Text>
        </View>
        <TextInput value={query} onChangeText={setQuery} accessibilityLabel="Buscar no Explorar" placeholder="Buscar prato ou restaurante"
          placeholderTextColor={p.textMuted} style={[styles.input, { backgroundColor: p.input, color: p.textPrimary, borderColor: p.border }]} />
        <View style={[styles.mode, { borderColor: p.border }]}>
          {(['pratos', 'restaurantes'] as const).map((value) => {
            const active = places === (value === 'restaurantes');
            return <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: active }}
              onPress={() => switchMode(value)} style={[styles.modeButton, { borderBottomColor: active ? p.actionBg : 'transparent' }]}>
              <Text style={[styles.label, { color: active ? p.accentText : p.textSecondary }]}>{value === 'pratos' ? 'Pratos' : 'Restaurantes'}</Text>
            </Pressable>;
          })}
        </View>
        {places ? <>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: onlyOpen }} onPress={() => setOnlyOpen((value) => !value)}
            style={[styles.pill, { alignSelf: 'flex-start', backgroundColor: onlyOpen ? p.accentSoft : p.raised, borderColor: onlyOpen ? p.actionBg : p.border }]}>
            <Text style={[styles.label, { color: onlyOpen ? p.accentText : p.textPrimary }]}>Aceita pedidos agora</Text>
          </Pressable>
          <View style={styles.grid}>
            {matches.map((restaurant) => <NativeRestaurantPoster key={restaurant.id} theme={theme} restaurant={restaurant}
              width={cardWidth} saved={savedIds.includes(restaurant.id)} onOpen={() => setSelection({ restaurant })} onSave={() => toggleSaved(restaurant.id)} />)}
          </View>
          {!matches.length && <Text style={{ color: p.textMuted }}>Nenhum restaurante encontrado nesta busca.</Text>}
        </> : <>
          {options.length > 1 && <View style={styles.filters}>
            {options.map(({ id, label }) => <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: id === selected }}
              onPress={() => setFilter(id)} style={[styles.pill, { backgroundColor: id === selected ? p.accentSoft : p.raised, borderColor: id === selected ? p.actionBg : p.border }]}>
              <Text style={[styles.label, { color: id === selected ? p.accentText : p.textPrimary }]}>{label}</Text>
            </Pressable>)}
          </View>}
          <View style={styles.grid}>
            {displayed.map((entry) => {
              const saved = savedPins.includes(entry.key);
              return <View key={entry.key} style={{ width: cardWidth }}>
                <Pressable accessibilityRole="button" accessibilityLabel={`Ver prato: ${entry.item.name}`} onPress={() => setSelection({ item: entry.item, restaurant: entry.restaurant })}>
                  <View style={styles.art}><KomaCatalogArt theme={theme} category={entry.item.category} imageUrl={entry.item.imageUrl} /></View>
                  <Text style={[styles.title, { color: p.textPrimary }]}>{entry.item.name}</Text>
                  <Text style={[styles.note, { color: p.textMuted }]}>{entry.restaurant.name}{!entry.restaurant.isOpen && ' · Fechado'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityState={{ selected: saved }}
                  accessibilityLabel={`${saved ? 'Remover dos salvos' : 'Salvar prato'}: ${entry.item.name}`}
                  onPress={() => toggleSavedPin(entry.key)} style={[styles.save, { backgroundColor: saved ? p.accentSoft : p.card }]}>
                  <KomaIcon name="bookmark" size={18} color={saved ? p.accentText : p.textPrimary} />
                </Pressable>
              </View>;
            })}
          </View>
          {!displayed.length && <View>
            <Text style={{ color: p.textMuted }}>{selected === 'salvos' ? 'Nenhum prato salvo nesta busca.' : term ? 'Nenhum prato encontrado.' : 'Ainda não há pratos para explorar nesta cidade.'}</Text>
            {selected !== 'salvos' && <Pressable accessibilityRole="button" onPress={() => switchMode('restaurantes')} style={styles.modeButton}>
              <Text style={[styles.label, { color: p.accentText }]}>Ver restaurantes</Text>
            </Pressable>}
          </View>}
        </>}
      </ScrollView>
      <NativeLocalMenu theme={theme} selection={selection} onSelection={setSelection} onClose={() => setSelection(null)} onAdd={addToCart} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', padding: 16, gap: 12 },
  header: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7, flexWrap: 'wrap' },
  heading: { fontSize: 27, fontWeight: '800', letterSpacing: -.7 },
  input: { minHeight: 44, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 },
  mode: { flexDirection: 'row', gap: 16, borderBottomWidth: 1, flexWrap: 'wrap' },
  modeButton: { minHeight: 44, minWidth: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent', paddingHorizontal: 3 },
  filters: { gap: 6, flexDirection: 'row', flexWrap: 'wrap' },
  pill: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: 9, borderRadius: 12, borderWidth: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 17 },
  art: { width: '100%', aspectRatio: 1, borderRadius: 13, overflow: 'hidden' },
  save: { position: 'absolute', top: 5, right: 5, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '800', fontSize: 14, marginTop: 6 },
  label: { fontWeight: '700', fontSize: 13 },
  note: { fontSize: 11, marginTop: 3 },
});
