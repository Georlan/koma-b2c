import { renaissanceQA } from '../../src/renaissance/gate';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getJournalStore } from '@koma-b2c/domain/prototype-journal';
import { activeDeliveryAddress, deliveryAddressLine } from '@koma-b2c/domain/prototype-home-personal';
import { Pressable, ScrollView, Text, View, useColorScheme } from 'react-native';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { JourneyAction, JourneyHeading, journeyStyles } from '../../src/components/NativeJourney';
import { NativeLocalMenu, type LocalSelection } from '../../src/components/NativeLocalMenu';
import { KomaIcon } from '../../src/components/KomaIcon';
import { NativeAddressPanel } from '../../src/components/NativeHomePanels';
import { fulfillmentOptions, usePrototype } from '../../src/PrototypeContext';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function PedidosScreen() {
  if (renaissanceQA) {
    const { Orders } = require('../../src/renaissance/orders') as typeof import('../../src/renaissance/orders');
    return <Orders />;
  }
  return <StandardPedidosScreen />;
}

function StandardPedidosScreen() {
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const p = KOMA_TOKENS[theme];
  const router = useRouter();
  const [selection, setSelection] = useState<LocalSelection | null>(null);
  const [addressOpen, setAddressOpen] = useState(false);
  const { bag, removeLine, modality, setModality, checkout, busy, error, order, addToCart, setJournalSelection, city,
    homePersonal, setHomePersonal, viewOrderReceipt, setViewOrderReceipt, setGuideIntent } = usePrototype();
  const address = activeDeliveryAddress(homePersonal);
  const lastStore = order ? getJournalStore(order.restaurant_id) : undefined;
  const totalCents = bag?.lines.reduce((total, line) => total + line.unitPriceCents * line.quantity, 0) ?? 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.page }} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={journeyStyles.content}>
      <JourneyHeading title="Sua sacola" description={bag?.restaurant.name} palette={p} />
      {bag && !(order && viewOrderReceipt) ? (
        <>
          <Text accessibilityRole="header" style={[journeyStyles.sectionTitle, { color: p.textPrimary }]}>Como receber</Text>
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
          {modality === 'delivery' && <View style={[journeyStyles.card, { borderColor: p.border, backgroundColor: p.raised }]}>
            <Text style={[journeyStyles.label, { color: p.textPrimary }]}>Endereço de entrega</Text>
            <Text style={[journeyStyles.muted, { color: p.textMuted }]}>{address ? deliveryAddressLine(address) : 'Nenhum endereço selecionado.'}</Text>
            {address && address.city !== bag.restaurant.city && <Text accessibilityLiveRegion="polite" style={{ color: p.accentText }}>Endereço de outra cidade. A entrega é simulada.</Text>}
            <JourneyAction label={address ? 'Trocar endereço' : 'Selecionar endereço'} palette={p} onPress={() => setAddressOpen(true)} />
          </View>}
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
          <Text style={{ color: p.textMuted, fontVariant: ['tabular-nums'] }}>Taxa de serviço KÔMI · R$ 0,00</Text>
          <Text style={{ color: p.textPrimary, fontSize: 19, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            Total da simulação · {brl.format(totalCents / 100)}
          </Text>
          {!!error && <Text accessibilityRole="alert" style={{ color: p.textPrimary }}>{error}</Text>}
          <Pressable disabled={busy} accessibilityRole="button" accessibilityState={{ busy, disabled: busy }} onPress={() => void checkout()}
            style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 10, backgroundColor: p.actionBg, opacity: busy ? .55 : 1 }}>
            <Text style={{ color: p.actionText, fontWeight: '700' }}>{busy ? 'Validando sacola…' : 'Finalizar pedido (simulado)'}</Text>
          </Pressable>
          {order && <JourneyAction label="Ver último pedido" palette={p} onPress={() => setViewOrderReceipt(true)} />}
        </>
      ) : order ? (
        <View accessibilityLiveRegion="polite" style={{ backgroundColor: p.accentSoft, borderRadius: 12, padding: 16, gap: 8 }}>
          <KomaIcon name="checked" size={38} color={p.accentText} />
          <Text style={{ color: p.textPrimary, fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] }}>
            Pedido #{order.order_id.slice(0, 8).toUpperCase()} · {brl.format(order.total_cents / 100)}
          </Text>
          <Text style={{ color: p.textSecondary }}>Pagamento simulado, sem cobrança real.</Text>
          <Text style={{ color: p.textPrimary }}>Aguardando aceite do restaurante.</Text>
          {bag && <JourneyAction label="Voltar à sacola" palette={p} onPress={() => setViewOrderReceipt(false)} />}
          {lastStore && <JourneyAction label="Ver cardápio" palette={p} onPress={() => setSelection({ restaurant: lastStore })} />}
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <KomaIcon name="empty-bag" size={38} color={p.accentText} />
          <Text style={{ color: p.textMuted }}>Sacola vazia.</Text>
          <JourneyAction label="Explorar restaurantes" palette={p} onPress={() => { setGuideIntent({}); router.navigate('/explorar'); }} />
        </View>
      )}
      </ScrollView>
      {addressOpen && <NativeAddressPanel personal={homePersonal} city={city} p={p} onUpdate={setHomePersonal} onClose={() => setAddressOpen(false)} />}
      <NativeLocalMenu theme={theme} selection={selection} onSelection={setSelection} onClose={() => setSelection(null)} onAdd={addToCart}
        onRegister={(restaurant, item) => { setJournalSelection({ restaurantId: restaurant.id, itemId: item?.id ?? '' }); router.navigate('/registrar'); }} />
    </SafeAreaView>
  );
}
