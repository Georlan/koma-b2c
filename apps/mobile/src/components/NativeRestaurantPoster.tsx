import { Pressable, StyleSheet, Text, View } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { getPrototypeSignatureDish, type PrototypeRestaurant } from '@koma-b2c/domain';
import { KomaCatalogArt, type LocalTheme } from './KomaNativeEditorialArt';
import { KomaIcon } from './KomaIcon';
import { canOrderLocally, formatLocalMoney } from './NativeLocalMenu';

export function NativeRestaurantPoster({ theme, restaurant, saved, width, onOpen, onSave }: {
  theme: LocalTheme;
  restaurant: PrototypeRestaurant;
  saved: boolean;
  width: number;
  onOpen: () => void;
  onSave: () => void;
}) {
  const palette = KOMA_TOKENS[theme];
  const open = canOrderLocally(restaurant);
  const signature = getPrototypeSignatureDish(restaurant);
  const state = !restaurant.isPartner || !restaurant.menu.length ? 'Só no guia' : open ? 'Aberto' : 'Fechado';
  const rating = restaurant.verifiedCount > 0 && restaurant.verifiedRating !== null
    ? restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })
    : null;

  const action = restaurant.isPartner && restaurant.menu.length ? 'Ver cardápio' : 'Ver detalhes';
  const status = [state, rating && `${rating} de 5 em ${restaurant.verifiedCount} avaliações verificadas`].filter(Boolean).join('. ');

  return (
    <View style={[styles.poster, { width, borderColor: palette.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${action} de ${restaurant.name}. ${status}${signature ? `. Prato da casa: ${signature.item.name}` : ''}`}
        onPress={onOpen}
        style={({ pressed }) => ({ opacity: pressed ? 0.78 : 1 })}
      >
        <View style={[styles.posterArt, { backgroundColor: palette.raised }]}>
          <KomaCatalogArt theme={theme} category={restaurant.category} imageUrl={restaurant.heroImageUrl} />
        </View>
        <Text style={[styles.restaurantName, { color: palette.textPrimary }]}>{restaurant.name}</Text>
        <Text style={[styles.meta, { color: palette.textMuted }]}>{restaurant.category} · {restaurant.neighborhood}</Text>
        <View style={styles.posterMeta}>
          <Text style={[styles.meta, { color: open ? palette.accentText : palette.textMuted }]}>{state}</Text>
          {rating && (
            <View style={styles.inline}>
              <KomaIcon name="verified" size={15} color={palette.warmAccent} />
              <Text style={[styles.meta, styles.tabular, { color: palette.textSecondary }]}>{rating} ({restaurant.verifiedCount})</Text>
            </View>
          )}
        </View>
        {signature && (
          <View style={[styles.signature, { borderColor: palette.border }]}>
            <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>Prato da casa</Text>
            <Text style={[styles.body, styles.semibold, { color: palette.textPrimary }]}>{signature.item.name}</Text>
            {signature.priceCents !== null && (
              <Text style={[styles.meta, styles.tabular, { color: palette.textMuted }]}>
                {signature.adjustable ? 'A partir de ' : ''}{formatLocalMoney(signature.priceCents)}
              </Text>
            )}
          </View>
        )}
        <View style={styles.posterAction}>
          <Text style={[styles.meta, styles.semibold, { color: palette.accentText }]}>
            {action}
          </Text>
          <KomaIcon name="arrow" size={16} color={palette.accentText} />
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} em Quero Provar`}
        accessibilityState={{ selected: saved }}
        onPress={onSave}
        style={[styles.posterSave, { backgroundColor: saved ? palette.accentSoft : palette.card }]}
      >
        <KomaIcon name="bookmark" size={18} color={saved ? palette.accentText : palette.textPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: { borderBottomWidth: 1 },
  posterArt: { aspectRatio: 1.36, overflow: 'hidden', borderRadius: 12 },
  posterSave: { position: 'absolute', top: 5, right: 5, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  restaurantName: { fontSize: 15, marginTop: 7, fontWeight: '800', letterSpacing: -0.5 },
  meta: { fontSize: 12, lineHeight: 18 },
  posterAction: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5 },
  signature: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 7, paddingTop: 5 },
  posterMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9, marginTop: 2 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  semibold: { fontWeight: '700' },
  tabular: { fontVariant: ['tabular-nums'] },
  body: { fontSize: 14 },
});
