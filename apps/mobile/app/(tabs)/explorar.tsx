import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View, useColorScheme, useWindowDimensions } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { usePrototype } from '../../src/PrototypeContext';
import { NativeRestaurantPoster } from '../../src/components/NativeRestaurantPoster';
import { NativeLocalMenu, type LocalSelection } from '../../src/components/NativeLocalMenu';

export default function ExplorarScreen() {
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const p = KOMA_TOKENS[theme];
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const { city, savedIds, toggleSaved, addToCart } = usePrototype();
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
  const term = normalize(query);
  const matches = SYNTHETIC_RESTAURANTS.filter((r) =>
    (city === 'Todas as cidades' || r.city === city) &&
    (!term || normalize(`${r.name} ${r.category} ${r.neighborhood} ${r.menu.map((item) => item.name).join(' ')}`).includes(term)),
  );

  return (
    <View testID="explore-local" style={[styles.screen, { backgroundColor: p.page }]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.heading, { color: p.textPrimary }]}>
          {city === 'Todas as cidades' ? 'Restaurantes da região' : `Restaurantes em ${city}`}
        </Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          accessibilityLabel="Buscar no Explorar"
          placeholder="Buscar prato ou restaurante"
          placeholderTextColor={p.textMuted}
          style={[styles.input, { backgroundColor: p.input, color: p.textPrimary, borderColor: p.border }]}
        />
        <View style={styles.grid}>
          {matches.map((restaurant) => (
            <NativeRestaurantPoster key={restaurant.id} theme={theme} restaurant={restaurant}
              width={Math.min((width - 42) / 2, 320)} saved={savedIds.includes(restaurant.id)}
              onOpen={() => setSelection({ restaurant })} onSave={() => toggleSaved(restaurant.id)} />
          ))}
        </View>
        {!matches.length && <Text style={{ color: p.textMuted }}>Nenhum restaurante encontrado nesta busca.</Text>}
        <View style={[styles.card, { backgroundColor: p.card, borderColor: p.border }]}>
          <Text style={[styles.label, { color: p.textPrimary }]}>KÔMA Clube (Demonstração)</Text>
          <Text style={[styles.price, { color: p.accentText }]}>
            R$ {(KOMA_CLUBE_PLANS.monthlyCents / 100).toFixed(2)}/mês · R$ {(KOMA_CLUBE_PLANS.annualCents / 100).toFixed(2)}/ano
          </Text>
        </View>
      </ScrollView>
      <NativeLocalMenu theme={theme} selection={selection} onSelection={setSelection} onClose={() => setSelection(null)} onAdd={addToCart} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', padding: 16, gap: 12 },
  heading: { fontSize: 21, fontWeight: '800' },
  input: { minHeight: 44, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14 },
  label: { fontWeight: '700', fontSize: 15 },
  price: { fontSize: 13, marginTop: 4, fontVariant: ['tabular-nums'] },
});
