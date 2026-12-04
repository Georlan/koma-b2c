import { Pressable, StyleSheet, Text, View } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { getPrototypeSignatureDish, type PrototypeRestaurant } from '@koma-b2c/domain';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { KomaCatalogArt, type LocalTheme } from './KomaNativeEditorialArt';
import { KomaIcon } from './KomaIcon';
import { formatLocalMoney } from './NativeLocalMenu';

export function NativeRestaurantPoster({ theme, restaurant, saved, width, variant = 'guide', showSignature = true, onOpen, onSave }: {
  theme: LocalTheme; restaurant: PrototypeRestaurant; saved: boolean; width: number;
  variant?: 'home' | 'guide'; showSignature?: boolean; onOpen: () => void; onSave: () => void;
}) {
  const p = KOMA_TOKENS[theme];
  const kind = getStoreStatus(restaurant);
  const state = kind === 'guia' ? 'Só no guia' : kind === 'pedidos' ? 'Aberto' : 'Fechado';
  const rating = restaurant.verifiedCount > 0 && restaurant.verifiedRating !== null
    ? restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) : null;
  const action = kind === 'guia' ? 'Ver detalhes' : 'Ver cardápio';
  const home = variant === 'home';
  const signature = home && showSignature ? getPrototypeSignatureDish(restaurant) : null;
  return (
    <View style={[styles.poster, { width, borderColor: p.border, backgroundColor: p.panel }]}>
      <Pressable accessibilityRole="button"
        accessibilityLabel={`${action} de ${restaurant.name}. ${state}${rating ? `. ${rating} de 5 em ${restaurant.verifiedCount} avaliações verificadas` : ''}`}
        onPress={onOpen} style={({ pressed }) => [pressed && styles.pressed]}>
        <View style={[styles.art, home ? styles.homeArt : styles.guideArt, { backgroundColor: p.raised }]}>
          <KomaCatalogArt theme={theme} category={home ? restaurant.category : ""} imageUrl={restaurant.heroImageUrl} />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.name, { color: p.textPrimary }]}>{restaurant.name}</Text>
          <Text style={[styles.meta, { color: p.textMuted }]}>{restaurant.category} · {restaurant.neighborhood}</Text>
          <View style={styles.status}>
            <Text style={[styles.meta, { color: kind === 'pedidos' ? p.accentText : p.textMuted }]}>{state}</Text>
            {rating && <View style={styles.inline}><KomaIcon name="verified" size={14} color={p.warmAccent} />
              <Text style={[styles.meta, styles.tabular, { color: p.textSecondary }]}>{rating} ({restaurant.verifiedCount})</Text></View>}
          </View>
          {signature && (
            <View style={[styles.signature, { borderColor: p.border }]}>
              <Text style={[styles.meta, styles.semibold, { color: p.accentText }]}>Prato da casa</Text>
              <Text style={[styles.semibold, { color: p.textPrimary }]}>{signature.item.name}</Text>
              {signature.priceCents !== null && <Text style={[styles.meta, styles.tabular, { color: p.textMuted }]}>
                {signature.adjustable ? 'A partir de ' : ''}{formatLocalMoney(signature.priceCents)}
              </Text>}
            </View>
          )}
          <View style={styles.action}>
            <Text style={[styles.meta, styles.semibold, { color: p.accentText }]}>{action}</Text>
            <KomaIcon name="arrow" size={15} color={p.accentText} />
          </View>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} em Quero Provar`}
        accessibilityState={{ selected: saved }} onPress={onSave}
        style={[styles.save, styles.saveRight, { backgroundColor: saved ? p.accentSoft : p.card }]}>
        <KomaIcon name="bookmark" size={18} color={saved ? p.accentText : p.textPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: { borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  pressed: { opacity: 0.78 },
  art: { overflow: 'hidden' },
  homeArt: { width: '100%', aspectRatio: 1.36 },
  signature: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 5, paddingTop: 5 },
  guideArt: { width: '100%', aspectRatio: 1.05 },
  copy: { padding: 10, paddingBottom: 0, gap: 3 },
  name: { fontWeight: '800', fontSize: 15, letterSpacing: -.3 },
  meta: { fontSize: 12, lineHeight: 17 },
  status: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  action: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  save: { position: 'absolute', top: 5, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  saveRight: { right: 5 },
  semibold: { fontWeight: '700' },
  tabular: { fontVariant: ['tabular-nums'] },
});
