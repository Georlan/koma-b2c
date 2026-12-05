import { Pressable, StyleSheet, Text, View } from 'react-native';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { restaurantStateInk } from './nativeRestaurantPresentation';
import { KomaCatalogArt, KomaNativeEditorialArt, type LocalTheme } from './KomaNativeEditorialArt';
import { NativeKomiSymbol, useConfirmedSymbolFeedback } from './NativeKomiSymbol';
import { KomaIcon } from './KomaIcon';

export function NativeRestaurantPoster({ theme, restaurant, saved, width, variant = 'guide', onOpen, onSave }: {
  theme: LocalTheme; restaurant: PrototypeRestaurant; saved: boolean; width: number;
  variant?: 'home' | 'guide'; onOpen: () => void; onSave: () => boolean | void;
}) {
  const p = KOMA_TOKENS[theme];
  const saveFeedback = useConfirmedSymbolFeedback(onSave);
  const { status, availability, stateLabel, stateDetail, hasRating } = getHomeRestaurantRow(restaurant);
  const stateInk = restaurantStateInk(availability, p);
  const rating = hasRating && restaurant.verifiedRating !== null
    ? restaurant.verifiedRating.toLocaleString('pt-BR', { minimumFractionDigits: 1 }) : null;
  const action = status === 'guia' ? 'Ver detalhes' : 'Ver cardápio';
  const home = variant === 'home';
  return (
    <View style={[styles.poster, { width, borderColor: p.border, backgroundColor: p.panel }]}>
      <Pressable accessibilityRole="button"
        accessibilityLabel={[`${action} de ${restaurant.name}`, stateLabel, stateDetail,
          rating && `${rating} de 5 em ${restaurant.verifiedCount} avaliações verificadas`].filter(Boolean).join('. ')}
        onPress={onOpen} style={({ pressed }) => [pressed && styles.pressed]}>
        <View style={[styles.art, home ? styles.homeArt : styles.guideArt, { backgroundColor: home ? (restaurant.category === 'Marmitaria' ? p.warmSoft : p.accentSoft) : p.raised }]}>
          {home ? <KomaNativeEditorialArt theme={theme} variant="cover" /> : <KomaCatalogArt theme={theme} category="" imageUrl={restaurant.heroImageUrl} />}
        </View>
        <View style={styles.copy}>
          <Text style={[styles.name, { color: p.textPrimary }]}>{restaurant.name}</Text>
          <Text style={[styles.meta, { color: p.textMuted }]}>{restaurant.category} · {restaurant.neighborhood}</Text>
          <View style={styles.status}>
            <View style={styles.state}>
              <View style={[styles.stateDot, { backgroundColor: stateInk }]} />
              <Text style={[styles.meta, styles.semibold, styles.stateText, { color: stateInk }]}>{stateLabel}</Text>
            </View>
            {rating && <View style={styles.inline}><KomaIcon name="verified" size={14} color={p.warmAccent} />
              <Text style={[styles.meta, styles.tabular, { color: p.textSecondary }]}>{rating} ({restaurant.verifiedCount})</Text></View>}
          </View>
          <View style={styles.action}>
            <Text style={[styles.meta, styles.semibold, { color: p.accentText }]}>{action}</Text>
            <KomaIcon name="arrow" size={15} color={p.accentText} />
          </View>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${restaurant.name} em Quero Provar`}
        accessibilityState={{ selected: saved }} onPress={saveFeedback.trigger}
        style={[styles.save, styles.saveRight, { backgroundColor: saved ? p.accentSoft : p.card }]}>
        <NativeKomiSymbol name={saved ? 'guardar' : 'desmarcar'} signal={saveFeedback.signal}
          color={saved ? p.accentText : p.textPrimary} detail={saved ? p.actionBg : p.accentSoft} size={18} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: { borderWidth: 1, borderRadius: 14, overflow: 'hidden' },
  pressed: { opacity: 0.78 },
  art: { overflow: 'hidden' },
  homeArt: { width: '100%', aspectRatio: 1.36 },
  guideArt: { width: '100%', aspectRatio: 1.05 },
  copy: { padding: 10, paddingBottom: 0, gap: 3 },
  name: { fontWeight: '800', fontSize: 15, letterSpacing: -.3 },
  meta: { fontSize: 12, lineHeight: 17 },
  status: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  state: { flexDirection: 'row', gap: 4, alignItems: 'center', flexShrink: 1 },
  stateDot: { width: 6, height: 6, borderRadius: 3 },
  stateText: { flexShrink: 1 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  action: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  save: { position: 'absolute', top: 5, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  saveRight: { right: 5 },
  semibold: { fontWeight: '700' },
  tabular: { fontVariant: ['tabular-nums'] },
});
