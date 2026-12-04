import { Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaIcon } from '../../src/components/KomaIcon';
import { fulfillmentOptions, usePrototype } from '../../src/PrototypeContext';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function PedidosScreen() {
  const p = KOMA_TOKENS[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const { bag, removeLine, modality, setModality, checkout, busy, error, order } = usePrototype();
  const totalCents = bag?.lines.reduce((total, line) => total + line.unitPriceCents * line.quantity, 0) ?? 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.page }} contentContainerStyle={{ padding: 16, gap: 14 }}>
      <Text accessibilityRole="header" style={{ color: p.textPrimary, fontSize: 27, fontWeight: '700' }}>Sua sacola</Text>
      {bag ? (
        <>
          <Text style={{ color: p.textPrimary, fontSize: 18, fontWeight: '700' }}>{bag.restaurant.name}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            {bag.restaurant.modalities.map((option) => {
              const selected = modality === fulfillmentOptions[option];
              return (
                <Pressable key={option} disabled={busy} accessibilityRole="button" accessibilityState={{ selected, disabled: busy }}
                  onPress={() => setModality(fulfillmentOptions[option])}
                  style={{ minHeight: 44, paddingHorizontal: 13, justifyContent: 'center', borderRadius: 9, backgroundColor: selected ? p.actionBg : p.raised }}>
                  <Text style={{ fontWeight: '600', color: selected ? p.actionText : p.textPrimary }}>{option}</Text>
                </Pressable>
              );
            })}
          </View>
          {bag.lines.map(({ id, item, configuration, quantity, unitPriceCents }) => (
            <View key={id} style={{ borderBottomWidth: 1, borderColor: p.border, paddingVertical: 8, gap: 4 }}>
              <Text style={{ color: p.textPrimary, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                {quantity}× {item.name}
              </Text>
              {configuration.sizeId && (
                <Text style={{ color: p.textMuted }}>{item.sizes?.find((option) => option.id === configuration.sizeId)?.label}</Text>
              )}
              {!!configuration.addonIds?.length && (
                <Text style={{ color: p.textMuted }}>
                  {item.addons?.filter((option) => configuration.addonIds?.includes(option.id)).map((option) => option.label).join(' · ')}
                </Text>
              )}
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: p.accentText, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                  {brl.format(unitPriceCents * quantity / 100)}
                </Text>
                <Pressable disabled={busy} accessibilityRole="button" accessibilityLabel={`Remover ${item.name}`} onPress={() => removeLine(id)}
                  style={{ minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: 6 }}>
                  <Text style={{ color: p.textSecondary }}>Remover</Text>
                </Pressable>
              </View>
            </View>
          ))}
          <Text style={{ color: p.textMuted, fontVariant: ['tabular-nums'] }}>Taxa de serviço KÔMA · R$ 0,00</Text>
          <Text style={{ color: p.textPrimary, fontSize: 19, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            Total da simulação · {brl.format(totalCents / 100)}
          </Text>
          {!!error && <Text accessibilityRole="alert" style={{ color: p.textPrimary }}>{error}</Text>}
          <Pressable disabled={busy} accessibilityRole="button" accessibilityState={{ busy, disabled: busy }} onPress={() => void checkout()}
            style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 10, backgroundColor: p.actionBg, opacity: busy ? .55 : 1 }}>
            <Text style={{ color: p.actionText, fontWeight: '700' }}>{busy ? 'Validando sacola…' : 'Finalizar pedido (simulado)'}</Text>
          </Pressable>
        </>
      ) : order ? (
        <View accessible accessibilityLiveRegion="polite" style={{ backgroundColor: p.accentSoft, borderRadius: 12, padding: 16, gap: 8 }}>
          <KomaIcon name="checked" size={38} color={p.accentText} />
          <Text style={{ color: p.textPrimary, fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            Pedido #{order.order_id.slice(0, 8).toUpperCase()} · {brl.format(order.total_cents / 100)}
          </Text>
          <Text style={{ color: p.textSecondary }}>Pagamento simulado, sem cobrança real.</Text>
          <Text style={{ color: p.textPrimary }}>Status operacional · aguardando aceite do restaurante.</Text>
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <KomaIcon name="empty-bag" size={38} color={p.accentText} />
          <Text style={{ color: p.textMuted }}>Sacola vazia. Escolha um prato na aba Início.</Text>
        </View>
      )}
    </ScrollView>
  );
}
