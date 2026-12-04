import { ScrollView, Text, View, useColorScheme } from 'react-native';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { usePrototype } from '../../src/PrototypeContext';

export default function PerfilScreen() {
  const p = KOMA_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  const { savedIds, diaryLogs } = usePrototype();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.page }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ color: p.textPrimary, fontSize: 20, fontWeight: '700' }}>Perfil Gastronômico</Text>
      <Text style={{ color: p.textMuted, fontSize: 13 }}>Gastos e informações financeiras privados por padrão (LGPD).</Text>
      <View style={{ backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 14, padding: 14, gap: 6 }}>
        <Text style={{ color: p.textPrimary, fontWeight: '700' }}>4 Favoritos</Text>
        <Text style={{ color: p.textSecondary, fontSize: 13 }}>Smash Duplo · Marmita M · Café Coado · Pizza Marguerita</Text>
      </View>
      <View style={{ backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 14, padding: 14 }}>
        <Text style={{ color: p.accentText, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
          Quero Provar: {savedIds.length} · Registros no Diário: {diaryLogs.length}
        </Text>
      </View>
    </ScrollView>
  );
}
