import { Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { usePrototype } from '../../src/PrototypeContext';

export default function InicioScreen() {
  const scheme = useColorScheme() === 'light' ? 'light' : 'dark';
  const p = KOMA_TOKENS[scheme];
  const { savedIds, toggleSaved, addToCart } = usePrototype();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.page }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <Text style={{ color: p.textPrimary, fontSize: 24, fontWeight: '700' }}>Descubra sua cidade</Text>
      {SYNTHETIC_RESTAURANTS.map((r) => {
        const isSaved = savedIds.includes(r.id);
        return (
          <View key={r.id} style={{ backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <Text style={{ color: p.textPrimary, fontSize: 17, fontWeight: '700', flex: 1 }}>{r.name}</Text>
              <Pressable
                onPress={() => toggleSaved(r.id)}
                accessibilityLabel={`Salvar ${r.name} em Quero Provar`}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, backgroundColor: isSaved ? p.accentSoft : p.raised, borderWidth: 1, borderColor: p.border }}
              >
                <Text style={{ color: isSaved ? p.accentText : p.textSecondary, fontSize: 12, fontWeight: '600' }}>
                  {isSaved ? 'Salvo' : 'Quero Provar'}
                </Text>
              </Pressable>
            </View>
            <Text style={{ color: p.textMuted, fontSize: 13, fontVariant: ['tabular-nums'] }}>
              {r.category} · {r.city} · {r.priceTier}{r.verifiedRating ? ` · Nota ${r.verifiedRating}` : ''}
            </Text>
            {r.clubOfferLabel ? (
              <View style={{ backgroundColor: p.accentSoft, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 }}>
                <Text style={{ color: p.accentText, fontSize: 12, fontWeight: '600' }}>{r.clubOfferLabel}</Text>
              </View>
            ) : null}
            {r.menu.map((item) => (
              <View key={item.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: p.raised, padding: 10, borderRadius: 12, gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: p.textPrimary, fontWeight: '600', fontSize: 14 }}>{item.name}</Text>
                  <Text style={{ color: p.textMuted, fontSize: 12, fontVariant: ['tabular-nums'] }}>
                    R$ {(item.priceCents / 100).toFixed(2)}
                  </Text>
                </View>
                <Pressable
                  onPress={() => addToCart(item, r.name)}
                  style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, backgroundColor: p.actionBg }}
                >
                  <Text style={{ color: p.actionText, fontWeight: '700', fontSize: 13 }}>Pedir</Text>
                </Pressable>
              </View>
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}
