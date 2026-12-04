import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { KomaNativeEditorialArt, type LocalTheme } from './KomaNativeEditorialArt';
import { KomaIcon } from './KomaIcon';
import { formatLocalMoney } from './NativeLocalMenu';

export function NativeHomeRestaurantRow({ theme, restaurant, saved, onOpen, onSave }: {
  theme: LocalTheme; restaurant: PrototypeRestaurant; saved: boolean; onOpen: () => void; onSave: () => void;
}) {
  const p = KOMA_TOKENS[theme];
  const { status, hasRating, delivery, estimate, feeCents, thumbnailUrl } = getHomeRestaurantRow(restaurant);
  const label = status === 'guia' ? 'Ver detalhes' : 'Ver cardápio';
  const availability = status === 'guia' ? 'Só no guia' : status === 'pedidos' ? 'Aberto' : 'Fechado';
  const rating = hasRating && restaurant.verifiedRating !== null
    ? restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) : null;
  const deliveryLabel = !delivery ? null : feeCents === null ? 'Entrega' : feeCents === 0 ? 'Entrega grátis' : `Entrega ${formatLocalMoney(feeCents)}`;
  const details = [availability, rating && `${rating} de 5 em ${restaurant.verifiedCount} avaliações verificadas`, restaurant.category, restaurant.neighborhood, estimate, deliveryLabel].filter(Boolean).join('. ');

  return (
    <View style={[styles.row, { borderColor: p.border }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label} de ${restaurant.name}. ${details}`}
        onPress={onOpen} style={({ pressed }) => [styles.open, pressed && { opacity: .78 }]}>
        <View style={[styles.thumb, { backgroundColor: restaurant.category === 'Marmitaria' ? p.raised : p.accentSoft }]}>
          {thumbnailUrl?.startsWith('https://') ? <Image source={{ uri: thumbnailUrl }} style={styles.image} accessible={false} />
            : <KomaNativeEditorialArt theme={theme} variant="cover" />}
        </View>
        <View style={styles.copy}>
          <Text style={[styles.name, { color: p.textPrimary }]}>{restaurant.name}</Text>
          <View style={styles.metaRow}>
            {rating && <View style={styles.rating}><KomaIcon name="verified" size={13} color={p.warmAccent} />
              <Text style={[styles.meta, styles.tabular, { color: p.textPrimary }]}>{rating}</Text></View>}
            <Text style={[styles.meta, styles.category, { color: p.textMuted }]}>{restaurant.category} · {restaurant.neighborhood}</Text>
          </View>
          <View style={styles.metaRow}>
            <Text style={[styles.meta, { color: status === 'pedidos' ? p.accentText : p.textMuted }]}>{availability}</Text>
            {estimate && <Text style={[styles.meta, styles.tabular, { color: p.textMuted }]}>{estimate}</Text>}
            {deliveryLabel && <Text style={[styles.meta, styles.tabular, { color: p.textMuted }]}>{deliveryLabel}</Text>}
          </View>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} em Quero Provar`}
        accessibilityState={{ selected: saved }} onPress={onSave} style={styles.save}>
        <KomaIcon name="bookmark" size={17} color={saved ? p.accentText : p.textMuted} />
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  open: { flex: 1, minWidth: 0, minHeight: 88, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 68, height: 68, borderRadius: 9, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  name: { fontWeight: '800', fontSize: 15, letterSpacing: -.25 },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 7, rowGap: 2 },
  meta: { fontSize: 11, lineHeight: 15 },
  category: { flexShrink: 1 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  tabular: { fontVariant: ['tabular-nums'] },
  save: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
