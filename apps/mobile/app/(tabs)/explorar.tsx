import { View, Text, useColorScheme } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';

export default function ExplorarScreen() {
  const p = KOMA_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  return (
    <View style={{ flex: 1, backgroundColor: p.page, padding: 16 }}>
      <Text style={{ color: p.textPrimary, fontSize: 20, fontWeight: '700' }}>Explorar &amp; Mapa</Text>
      <Text style={{ color: p.textSecondary, marginTop: 8 }}>Filtros de preço, categoria, horário e lista Quero Provar (protótipo).</Text>
    </View>
  );
}
