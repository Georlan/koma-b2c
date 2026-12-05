import type { Ref } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import type { ClubBenefitCardData } from '@koma-b2c/domain/prototype-club-home';
import type { GuideIntent, homeSections } from '@koma-b2c/domain/prototype-home-personal';
import { KomaIcon } from './KomaIcon';
import type { JourneyPalette } from './NativeJourney';
import { formatLocalMoney } from './NativeLocalMenu';

const artwork = {
  almoco: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
  lanche: require('../../../web/public/images/koma-campanha-burger.webp'),
} as const;

export function NativeHomeQuickActions({ p, onGuide, onOccasions, onSaved, savedRef }: {
  p: JourneyPalette; onGuide: (intent: GuideIntent) => void; onOccasions: () => void; onSaved: () => void; savedRef?: Ref<View>;
}) {
  const reduced = useReducedMotion();
  const actions = [
    { icon: 'bag', label: 'Pedir agora', run: () => onGuide({ collection: 'pedidos' }) },
    { icon: 'explore', label: 'Por ocasião', run: onOccasions },
    { icon: 'bookmark', label: 'Quero Provar', run: onSaved },
  ] as const;
  return <View style={styles.quick}>
    {actions.map(({ icon, label, run }, index) => <Pressable key={label} ref={label === 'Quero Provar' ? savedRef : undefined} accessibilityRole="button" accessibilityLabel={label} onPress={run}
      style={({ pressed }) => [styles.quickAction, (index === 0 || pressed) && { backgroundColor: p.raised }, pressed && { opacity: .82 }]}>
      {({ pressed }) => <>
      <View style={pressed && !reduced ? { transform: [{ translateY: 1 }, { scale: .94 }] } : undefined}>
        <KomaIcon name={icon} size={17} color={p.accentText} />
      </View>
      <Text style={[styles.quickLabel, { color: p.textPrimary }]}>{label}</Text>
    </>}
    </Pressable>)}
  </View>;
}

export function NativeFeedTitle({ title, p }: { title: string; p: JourneyPalette }) {
  return <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>{title}</Text>;
}

export function NativeHomeRecentAndOccasions({ p, sections, onRestaurant, onGuide, onOccasionsLayout }: {
  p: JourneyPalette; sections: ReturnType<typeof homeSections>; onRestaurant: (store: PrototypeRestaurant) => void;
  onGuide: (intent: GuideIntent) => void; onOccasionsLayout: (event: LayoutChangeEvent) => void;
}) {
  return <>
    {sections.recents.length > 0 && <View style={styles.block}>
      <NativeFeedTitle title="Vistos recentemente" p={p} />
      <View style={styles.grid}>{sections.recents.map(store => <Pressable key={store.id} accessibilityRole="button"
        accessibilityLabel={`Reabrir ${store.name}`} onPress={() => onRestaurant(store)}
        style={[styles.tile, { backgroundColor: p.panel, borderColor: p.border }]}>
        <View style={[styles.recentGlyph, { backgroundColor: p.accentSoft }]}>
          <KomaIcon name="clock" size={19} color={p.accentText} />
        </View>
        <View style={styles.copy}><Text style={[styles.label, { color: p.textPrimary }]}>{store.name}</Text><Text style={[styles.meta, { color: p.textMuted }]}>{store.category} · {store.neighborhood}</Text></View>
      </Pressable>)}</View>
    </View>}
    {sections.occasions.length > 0 && <View onLayout={onOccasionsLayout} style={styles.block}>
      <NativeFeedTitle title="Escolha pela ocasião" p={p} />
      <View style={styles.grid}>{sections.occasions.map(occasion => <Pressable key={occasion.id} accessibilityRole="button" accessibilityLabel={occasion.label}
        onPress={() => onGuide({ occasion: occasion.id })} style={[styles.tile, styles.occasion, { backgroundColor: p.raised, borderColor: p.border }]}>
        <View style={styles.copy}><Text style={[styles.label, { color: p.textPrimary }]}>{occasion.label}</Text>
          <Text style={[styles.meta, { color: p.textMuted }]}>{occasion.stores.length} {occasion.stores.length === 1 ? 'restaurante' : 'restaurantes'}</Text>
        </View>
        {occasion.id === 'almoco' || occasion.id === 'lanche'
          ? <Image accessible={false} source={artwork[occasion.id]} resizeMode="contain" style={styles.art} />
          : <KomaIcon name={occasion.icon} size={29} color={p.accentText} />}
      </Pressable>)}</View>
    </View>}
  </>;
}

function OfferAction({ label, p, onPress }: { label: string; p: JourneyPalette; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.offerAction}>
    <Text style={[styles.label, { color: p.accentText }]}>{label}</Text>
    <KomaIcon name="arrow" size={15} color={p.accentText} />
  </Pressable>;
}

export function NativeHomeOffers({ p, offers, allCities, onCity, onOffer, onLayout }: {
  p: JourneyPalette; offers: readonly ClubBenefitCardData[]; allCities: boolean; onCity: () => void;
  onOffer: (offer: ClubBenefitCardData) => void; onLayout: (event: LayoutChangeEvent) => void;
}) {
  return <View onLayout={onLayout} style={[styles.offerBlock, { backgroundColor: p.accentSoft, borderColor: p.border }]}>
    <View style={styles.offerHeader}>
      <View style={styles.copy}><NativeFeedTitle title="Ofertas da cidade" p={p} /><Text style={[styles.meta, { color: p.textMuted }]}>Benefícios em prévia do Clube KÔMI</Text></View>
      <KomaIcon name="club" size={29} color={p.accentText} />
    </View>
    {allCities ? <OfferAction label="Escolher cidade" p={p} onPress={onCity} /> : offers.length === 0
      ? <Text style={[styles.meta, { color: p.textMuted }]}>Sem benefícios demonstrativos disponíveis nesta cidade.</Text>
      : <View style={styles.offerList}>{offers.map(offer => <View key={offer.id} style={[styles.offerCard, { backgroundColor: p.panel }]}>
        <Text style={[styles.meta, { color: p.accentText, fontWeight: '700' }]}>Demonstração</Text>
        <View style={styles.offerCardHeading}>
          <View style={styles.offerCopy}>
            <Text style={[styles.dish, { color: p.textPrimary }]}>{offer.dish}</Text>
            <Text style={[styles.meta, { color: p.textMuted }]}>{offer.restaurant}</Text>
          </View>
          <View style={styles.prices}>
            <Text style={[styles.meta, { color: p.textMuted, textDecorationLine: 'line-through' }]}>{formatLocalMoney(offer.price.normalCents)}</Text>
            <Text style={[styles.dish, { color: p.accentText, fontVariant: ['tabular-nums'] }]}>{formatLocalMoney(offer.price.memberCents)}</Text>
          </View>
        </View>
        <Text style={[styles.meta, { color: p.textMuted }]}>{offer.conditions}</Text>
        <OfferAction label="Ver condições" p={p} onPress={() => onOffer(offer)} />
      </View>)}</View>}
  </View>;
}

export function NativeHomeLastOrder({ p, onOpen }: { p: JourneyPalette; onOpen: () => void }) {
  return <View style={styles.block}><OfferAction label="Ver último pedido" p={p} onPress={onOpen} /></View>;
}

export const nativeFeedStyles = StyleSheet.create({
  block: { marginTop: 16, gap: 10 },
  title: { fontSize: 21, lineHeight: 26, fontWeight: '800', letterSpacing: -.55 },
  quick: { flexDirection: 'row', gap: 4, marginTop: -6 },
  quickAction: { flex: 1, minWidth: 44, minHeight: 44, gap: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 2, paddingHorizontal: 2, borderRadius: 8 },
  quickLabel: { fontSize: 11, lineHeight: 13, fontWeight: '700', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { flexBasis: '46%', flexGrow: 1, minWidth: 0, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1 },
  recentGlyph: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  occasion: { minHeight: 80, borderTopRightRadius: 22 },
  art: { width: '30%', maxWidth: 64, height: 56 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  label: { fontSize: 13, lineHeight: 17, fontWeight: '700' },
  meta: { fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] },
  offerBlock: { padding: 12, gap: 10, marginTop: 16, borderWidth: 1, borderRadius: 16 },
  offerHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  offerList: { gap: 8 },
  offerCard: { gap: 5, paddingTop: 10, paddingHorizontal: 12, paddingBottom: 4, borderRadius: 10 },
  offerCardHeading: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between' },
  offerCopy: { flexBasis: 132, flexGrow: 1 },
  dish: { fontSize: 15, lineHeight: 19, fontWeight: '700' },
  prices: { gap: 1 },
  offerAction: { alignSelf: 'flex-start', minWidth: 44, minHeight: 44, flexDirection: 'row', gap: 5, alignItems: 'center' },
});

const styles = nativeFeedStyles;
