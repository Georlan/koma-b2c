import { useState } from 'react';
import { ScrollView, Text, TextInput, View, useColorScheme } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KOMA_CLUBE_PLANS, SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { usePrototype } from '../../src/PrototypeContext';

export default function ExplorarScreen() {
  const p = KOMA_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  const [query, setQuery] = useState('');
  const { savedIds } = usePrototype();

  const matches = SYNTHETIC_RESTAURANTS.filter((r) =>
    !query.trim() || r.name.toLowerCase().includes(query.toLowerCase()) || r.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.page }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Buscar restaurante ou categoria..."
        placeholderTextColor={p.textMuted}
        style={{ minHeight: 44, backgroundColor: p.input, color: p.textPrimary, borderColor: p.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 }}
      />
      <View style={{ backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 14, padding: 14 }}>
        <Text style={{ color: p.textPrimary, fontWeight: '700', fontSize: 15 }}>Quero Provar ({savedIds.length})</Text>
        <Text style={{ color: p.textMuted, fontSize: 13, marginTop: 4 }}>
          {matches.map((m) => m.name).join(' · ')}
        </Text>
      </View>
      <View style={{ backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 14, padding: 14 }}>
        <Text style={{ color: p.textPrimary, fontWeight: '700', fontSize: 15 }}>KÔMA Clube (Demonstração)</Text>
        <Text style={{ color: p.accentText, fontSize: 13, marginTop: 4, fontVariant: ['tabular-nums'] }}>
          R$ {(KOMA_CLUBE_PLANS.monthlyCents / 100).toFixed(2)}/mês · R$ {(KOMA_CLUBE_PLANS.annualCents / 100).toFixed(2)}/ano
        </Text>
      </View>
    </ScrollView>
  );
}
