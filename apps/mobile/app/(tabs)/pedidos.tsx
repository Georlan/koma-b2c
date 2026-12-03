import { Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { usePrototype } from '../../src/PrototypeContext';

export default function PedidosScreen() {
  const p = KOMA_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  const { cart, clearCart } = usePrototype();
  const totalCents = cart.reduce((acc, c) => acc + c.priceCents * c.qty, 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.page }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ color: p.textPrimary, fontSize: 20, fontWeight: '700' }}>Sacola e Pedidos</Text>
      {cart.length === 0 ? (
        <Text style={{ color: p.textMuted }}>Nenhum item na sacola. Adicione pratos na aba Início.</Text>
      ) : (
        <>
          {cart.map((c) => (
            <View key={c.id} style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 12, padding: 12 }}>
              <Text style={{ color: p.textPrimary }}>{c.qty}x {c.name}</Text>
              <Text style={{ color: p.accentText, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                R$ {((c.priceCents * c.qty) / 100).toFixed(2)}
              </Text>
            </View>
          ))}
          <Text style={{ color: p.textPrimary, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            Total (Taxa KÔMA R$ 0,00): R$ {(totalCents / 100).toFixed(2)}
          </Text>
          <Pressable
            onPress={clearCart}
            style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: p.actionBg }}
          >
            <Text style={{ color: p.actionText, fontWeight: '700' }}>Confirmar Simulação (Sem Pagamento)</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}
