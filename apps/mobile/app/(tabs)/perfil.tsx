import { View, Text, useColorScheme } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';

export default function PerfilScreen() {
  const p = KOMA_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  return (
    <View style={{ flex: 1, backgroundColor: p.page, padding: 16 }}>
      <Text style={{ color: p.textPrimary, fontSize: 20, fontWeight: '700' }}>Perfil &amp; KÔMA Clube</Text>
      <Text style={{ color: p.textSecondary, marginTop: 8 }}>4 Favoritos · Quero Provar · Gastos privados por padrão.</Text>
    </View>
  );
}
