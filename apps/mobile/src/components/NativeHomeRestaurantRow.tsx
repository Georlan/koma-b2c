import Svg, { Path } from 'react-native-svg';
import { komaGlyph } from '@koma-b2c/design-tokens/icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { useReducedMotion } from 'react-native-reanimated';
import type { LocalTheme } from './KomaNativeEditorialArt';
import { KomaVitrine25d } from './KomaVitrine25d';
import { NativeMotionGlyph } from './NativeKomiMotion';
import { KomaIcon } from './KomaIcon';
import { formatLocalMoney } from './NativeLocalMenu';

export function NativeHomeRestaurantRow({ theme, restaurant, saved, showCity = false, onOpen, onSave }: {
  theme: LocalTheme; restaurant: PrototypeRestaurant; saved: boolean; showCity?: boolean; onOpen: () => void; onSave: () => void;
}) {
  const p = KOMA_TOKENS[theme];
  const reduced = useReducedMotion();
  const { status, availability, stateLabel, stateDetail, hasRating, delivery, pickup, dineIn, estimate, feeCents, thumbnailUrl } = getHomeRestaurantRow(restaurant);
  const label = status === 'guia' ? 'Ver detalhes' : 'Ver cardápio';
  const rating = hasRating && restaurant.verifiedRating !== null
    ? restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) : null;
  const deliveryLabel = !delivery ? null : feeCents === null ? 'Entrega' : feeCents === 0 ? 'Entrega grátis' : `Entrega ${formatLocalMoney(feeCents)}`;
  const availabilityExtras = [stateDetail, ...(status === 'pedidos' ? [estimate, deliveryLabel, pickup && 'Retirada', dineIn && 'Salão'] : [])].filter((label): label is string => Boolean(label));
  const place = showCity ? restaurant.city : restaurant.neighborhood;
  const closed = availability === 'fechada';
  const stateColor = availability === 'pedidos' ? p.orderOpen : availability === 'fechada' ? p.orderClosed : availability === 'indisponivel' ? p.orderPaused : p.textMuted;
  const details = [stateLabel, rating && `${rating} de 5 em ${restaurant.verifiedCount} avaliações verificadas`, restaurant.category, place, ...availabilityExtras].filter(Boolean).join('. ');

  return (
    <View style={[styles.row, { borderColor: p.border }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label} de ${restaurant.name}. ${details}`}
        onPress={onOpen} style={({ pressed }) => [styles.open, pressed && { backgroundColor: p.raised }]}>
        {({ pressed }) => <>
        <View style={[styles.thumb, { backgroundColor: closed || restaurant.category === 'Marmitaria' ? p.raised : p.accentSoft }, pressed && !reduced && styles.pressAvatar]}>
          <View style={[styles.thumbContent, closed && styles.dimmedAvatar]}>
            {thumbnailUrl?.startsWith('https://') ? <Image source={{ uri: thumbnailUrl }} style={styles.image} accessible={false} />
              : closed ? <KomaIcon name="restaurant" size={28} color={p.textMuted} />
              : <KomaVitrine25d name="restaurant" size={34} palette="komi" />}
          </View>
          {closed && <Svg width={48} height={48} viewBox="0 0 48 48" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
            <Path d="M12 36L36 12" stroke={p.raised} strokeWidth={5} strokeLinecap="round" />
            <Path d="M12 36L36 12" stroke={p.textMuted} strokeWidth={3} strokeLinecap="round" />
          </Svg>}
        </View>
        <View style={styles.copy}>
          <Text style={[styles.name, { color: p.textPrimary }]}>{restaurant.name}</Text>
          <View style={styles.metaRow}>
            {rating && <View style={styles.rating}><KomaIcon name="verified" size={13} color={p.warmAccent} />
              <Text style={[styles.meta, styles.tabular, { color: p.textPrimary }]}>{rating}</Text></View>}
            <Text style={[styles.meta, styles.category, { color: p.textMuted }]}>{restaurant.category} · {place}</Text>
          </View>
          <View style={styles.metaRow}>
            <View style={styles.state}><View style={[styles.stateDot, { backgroundColor: stateColor }]} /><Text style={[styles.meta, { color: stateColor, fontWeight: '700', flexShrink: 1 }]}>{stateLabel}</Text></View>
            {availabilityExtras.map((value) => (
              <Text key={value} style={[styles.meta, styles.tabular, { color: p.textMuted }]}>· {value}</Text>
            ))}
          </View>
        </View>
        </>}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} em Quero Provar`}
        accessibilityState={{ selected: saved }} onPress={onSave} style={styles.save}>
        <NativeMotionGlyph cue={saved ? 'save' : 'remove'} signal={saved}>
          <Svg width={17} height={17} viewBox="0 0 24 24" accessible={false}>
            <Path d={komaGlyph('bookmark').outline} stroke={saved ? p.accentText : p.textMuted}
              fill={saved ? p.accentSoft : 'none'} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </NativeMotionGlyph>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  open: { flex: 1, minWidth: 0, minHeight: 68, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 9 },
  thumb: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  thumbContent: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  dimmedAvatar: { opacity: .28 },
  image: { width: '100%', height: '100%' },
  pressAvatar: { transform: [{ scale: .96 }] },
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
