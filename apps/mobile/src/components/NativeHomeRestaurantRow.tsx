import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { useReducedMotion } from 'react-native-reanimated';
import type { LocalTheme } from './KomaNativeEditorialArt';
import { restaurantStateInk } from './nativeRestaurantPresentation';
import { NativeRestaurantAvatar } from './NativeRestaurantAvatar';
import { NativeKomiSymbol, useConfirmedSymbolFeedback } from './NativeKomiSymbol';
import { KomaIcon } from './KomaIcon';
import { formatLocalMoney } from './NativeLocalMenu';

export function NativeHomeRestaurantRow({ theme, restaurant, saved, showCity = false, compact = false, onOpen, onSave }: {
  theme: LocalTheme; restaurant: PrototypeRestaurant; saved: boolean; showCity?: boolean; compact?: boolean; onOpen: (source: View | null) => void; onSave: () => boolean | void;
}) {
  const p = KOMA_TOKENS[theme];
  const reduced = useReducedMotion();
  const saveFeedback = useConfirmedSymbolFeedback(onSave);
  const source = useRef<View>(null);
  const { status, availability, stateLabel, stateDetail, hasRating, delivery, pickup, dineIn, estimate, feeCents, thumbnailUrl } = getHomeRestaurantRow(restaurant);
  const label = status === 'guia' ? 'Ver detalhes' : 'Ver cardápio';
  const rating = hasRating && restaurant.verifiedRating !== null
    ? restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) : null;
  const deliveryLabel = !delivery ? null : feeCents === null ? 'Entrega' : feeCents === 0 ? 'Entrega grátis' : `Entrega ${formatLocalMoney(feeCents)}`;
  const availabilityExtras = [stateDetail, ...(status === 'pedidos' ? [estimate, deliveryLabel, pickup && (!delivery && !dineIn ? 'Só retirada' : 'Retirada'), dineIn && 'Salão'] : [])].filter((label): label is string => Boolean(label));
  const summary = compact && delivery && availability === 'pedidos'
    ? [estimate, deliveryLabel].filter((value): value is string => !!value)
    : availabilityExtras;
  const place = showCity ? restaurant.city : restaurant.neighborhood;
  const closed = availability === 'fechada';
  const stateColor = restaurantStateInk(availability, p);
  const details = [stateLabel, rating && `${rating} de 5 em ${restaurant.verifiedCount} avaliações verificadas`, restaurant.category, place, ...availabilityExtras].filter(Boolean).join('. ');

  return (
    <View style={[styles.row, { borderColor: p.border }]}>
      <Pressable ref={source} accessibilityRole="button" accessibilityLabel={`${label} de ${restaurant.name}. ${details}`}
        onPress={() => onOpen(source.current)} style={({ pressed }) => [styles.open, pressed && { backgroundColor: p.raised }]}>
        {({ pressed }) => <>
        <NativeRestaurantAvatar theme={theme} category={restaurant.category} closed={closed} thumbnailUrl={thumbnailUrl} pressed={pressed && !reduced} />
        <View style={styles.copy}>
          <View style={styles.metaRow}>
            <Text style={[styles.name, styles.category, { color: p.textPrimary }]}>{restaurant.name}</Text>
            {rating && <View style={styles.rating}><KomaIcon name="verified" size={13} color={p.warmAccent} />
              <Text style={[styles.meta, styles.tabular, { color: p.textPrimary }]}>{rating}</Text></View>}
          </View>
          <Text style={[styles.meta, styles.category, { color: p.textMuted }]}>{restaurant.category} · {place}</Text>
          <View style={styles.metaRow}>
            <View style={[styles.state, availability === 'guia' && { backgroundColor:p.raised, borderRadius:12, paddingHorizontal:7 }]}>
              {availability !== 'guia' && <View style={[styles.stateDot, { backgroundColor: stateColor }]} />}
              <Text style={[styles.meta, { color: stateColor, fontWeight: '700', flexShrink: 1 }]}>{stateLabel}</Text></View>
            {summary.map((value) => (
              <Text key={value} style={[styles.meta, styles.tabular, { color: p.textMuted }]}>· {value}</Text>
            ))}
          </View>
        </View>
        </>}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} em Quero Provar`}
        accessibilityState={{ selected: saved }} onPress={saveFeedback.trigger} style={styles.save}>
        <NativeKomiSymbol name={saved ? 'guardar' : 'desmarcar'} signal={saveFeedback.signal}
          color={saved ? p.accentText : p.textMuted} detail={p.accentSoft} size={17} />
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  open: { flex: 1, minWidth: 0, minHeight: 68, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 9 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontWeight: '800', fontSize: 15, letterSpacing: -.25 },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 6, rowGap: 1 },
  meta: { fontSize: 11, lineHeight: 15 },
  category: { flexShrink: 1 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  state: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  stateDot: { width: 6, height: 6, borderRadius: 3 },
  tabular: { fontVariant: ['tabular-nums'] },
  save: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
