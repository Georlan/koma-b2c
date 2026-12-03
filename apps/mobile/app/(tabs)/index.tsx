import { ScrollView, Text, View, useColorScheme } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';

export default function InicioScreen() {
  const scheme = useColorScheme() === 'light' ? 'light' : 'dark';
  const p = KOMA_TOKENS[scheme];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.page }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ color: p.textPrimary, fontSize: 22, fontWeight: '700' }}>KÔMA Local — Sua cidade</Text>
      {SYNTHETIC_RESTAURANTS.map((r) => (
        <View key={r.id} style={{ backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 14, padding: 14 }}>
          <Text style={{ color: p.textPrimary, fontSize: 16, fontWeight: '700' }}>{r.name}</Text>
          <Text style={{ color: p.textMuted, fontSize: 13, marginTop: 4 }}>
            {r.category} · {r.city} · {r.isPartner ? 'Parceiro' : 'Catalogado'}
          </Text>
          {r.clubOfferLabel ? (
            <Text style={{ color: p.accentText, fontSize: 13, marginTop: 6 }}>{r.clubOfferLabel}</Text>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}
