import { Image, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import type { ClubBenefitCardData } from '@koma-b2c/domain/prototype-club-home';
import type { GuideIntent, homeSections } from '@koma-b2c/domain/prototype-home-personal';
import { KomaIcon } from './KomaIcon';
import { JourneyAction, type JourneyPalette } from './NativeJourney';
import { formatLocalMoney } from './NativeLocalMenu';

const artwork = {
  almoco: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
  lanche: require('../../../web/public/images/koma-campanha-burger.webp'),
} as const;

export function NativeHomeQuickActions({ p, onGuide, onOccasions, onSaved, onDiary }: {
  p: JourneyPalette; onGuide: (intent: GuideIntent) => void; onOccasions: () => void; onSaved: () => void; onDiary: () => void;
}) {
  const actions = [
    { icon: 'bag', label: 'Pedir agora', run: () => onGuide({ collection: 'pedidos' }) },
    { icon: 'explore', label: 'Por ocasião', run: onOccasions },
    { icon: 'bookmark', label: 'Quero Provar', run: onSaved },
    { icon: 'journal', label: 'Registrar visita', run: onDiary },
  ] as const;
  return <View style={styles.quick}>
    {actions.map(({ icon, label, run }, index) => <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} onPress={run}
      style={[styles.quickAction, { borderColor: index === 0 ? p.actionBg : p.border, backgroundColor: index === 0 ? p.actionBg : p.panel }]}>
      <KomaIcon name={icon} size={17} color={index === 0 ? p.actionText : p.accentText} />
      <Text style={[styles.quickLabel, { color: index === 0 ? p.actionText : p.textPrimary }]}>{label}</Text>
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
    {sections.recents.length > 0 && <View style={[styles.block, { borderColor: p.border }]}>
      <NativeFeedTitle title="Vistos recentemente" p={p} />
      <View style={styles.grid}>{sections.recents.map(store => <Pressable key={store.id} accessibilityRole="button"
        accessibilityLabel={`Reabrir ${store.name}`} onPress={() => onRestaurant(store)}
        style={[styles.tile, { backgroundColor: p.panel, borderColor: p.border }]}>
        <KomaIcon name="clock" size={19} color={p.accentText} />
        <View style={styles.copy}><Text style={[styles.label, { color: p.textPrimary }]}>{store.name}</Text><Text style={[styles.meta, { color: p.textMuted }]}>{store.category} · {store.neighborhood}</Text></View>
      </Pressable>)}</View>
    </View>}
    {sections.occasions.length > 0 && <View onLayout={onOccasionsLayout} style={[styles.block, { borderColor: p.border }]}>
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

export function NativeHomeOffers({ p, offers, allCities, onCity, onOffer, onLayout }: {
  p: JourneyPalette; offers: readonly ClubBenefitCardData[]; allCities: boolean; onCity: () => void;
  onOffer: (offer: ClubBenefitCardData) => void; onLayout: (event: LayoutChangeEvent) => void;
}) {
  return <View onLayout={onLayout} style={[styles.offerBlock, { backgroundColor: p.accentSoft, borderColor: p.border }]}>
    <View style={styles.offerHeader}>
      <View style={styles.copy}><NativeFeedTitle title="Ofertas da cidade" p={p} /><Text style={[styles.meta, { color: p.textMuted }]}>Benefícios em prévia do Clube KÔMI</Text></View>
      <KomaIcon name="club" size={29} color={p.accentText} />
    </View>
    {allCities ? <JourneyAction label="Escolher cidade" palette={p} onPress={onCity} /> : offers.length === 0
      ? <Text style={[styles.meta, { color: p.textMuted }]}>Sem benefícios demonstrativos disponíveis nesta cidade.</Text>
      : <View style={styles.grid}>{offers.map(offer => <View key={offer.id} style={[styles.offerCard, { backgroundColor: p.panel }]}>
        <Text style={[styles.meta, { color: p.accentText, fontWeight: '700' }]}>Demonstração</Text>
        <Text style={[styles.label, { color: p.textPrimary }]}>{offer.dish}</Text>
        <Text style={[styles.meta, { color: p.textMuted }]}>{offer.restaurant}</Text>
        <View style={styles.prices}><Text style={[styles.meta, { color: p.textMuted, textDecorationLine: 'line-through' }]}>{formatLocalMoney(offer.price.normalCents)}</Text>
          <Text style={[styles.label, { color: p.accentText, fontVariant: ['tabular-nums'] }]}>{formatLocalMoney(offer.price.memberCents)}</Text></View>
        <Text style={[styles.meta, styles.offerCondition, { color: p.textMuted }]}>{offer.conditions}</Text>
        <JourneyAction label="Ver condições" palette={p} onPress={() => onOffer(offer)} />
      </View>)}</View>}
  </View>;
}

export function NativeHomeYourKomi({ p, saved, visits, hasBag, hasOrder, onGuide, onDiary, onOrder }: {
  p: JourneyPalette; saved: number; visits: number; hasBag: boolean; hasOrder: boolean;
  onGuide: (intent: GuideIntent) => void; onDiary: () => void; onOrder: () => void;
}) {
  const links = [
    { icon: 'bookmark', label: 'Quero Provar', detail: `${saved} ${saved === 1 ? 'salvo' : 'salvos'}`, run: () => onGuide({ collection: 'salvas' }) },
    { icon: 'checked', label: 'Já provei', detail: `${visits} ${visits === 1 ? 'lugar' : 'lugares'}`, run: () => onGuide({ collection: 'visitadas' }) },
    { icon: 'journal', label: 'Ver diário', run: onDiary },
    { icon: 'bag', label: hasBag ? 'Abrir sacola' : hasOrder ? 'Ver último pedido' : 'Ver Pedidos', run: onOrder },
  ] as const;
  return <View style={[styles.block, { borderColor: p.border }]}>
    <NativeFeedTitle title="Seu KÔMI" p={p} />
    <View style={styles.grid}>{links.map(link => <Pressable key={link.label} accessibilityRole="button" accessibilityLabel={link.label} onPress={link.run}
      style={[styles.tile, { backgroundColor: p.panel, borderColor: p.border }]}>
      <KomaIcon name={link.icon} size={18} color={p.accentText} />
      <View style={styles.copy}><Text style={[styles.label, { color: p.textPrimary }]}>{link.label}</Text>
        {'detail' in link && <Text style={[styles.meta, { color: p.textMuted }]}>{link.detail}</Text>}</View>
    </Pressable>)}</View>
  </View>;
}

export const nativeFeedStyles = StyleSheet.create({
  block: { borderTopWidth: 1, marginTop: 12, paddingTop: 13, gap: 10 },
  title: { fontSize: 23, lineHeight: 28, fontWeight: '800', letterSpacing: -.7 },
  quick: { flexDirection: 'row', gap: 4 },
  quickAction: { flex: 1, minWidth: 44, minHeight: 48, gap: 3, alignItems: 'center', justifyContent: 'center', paddingVertical: 4, borderWidth: 1, borderRadius: 9 },
  quickLabel: { fontSize: 11, lineHeight: 13, fontWeight: '700', textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { width: '48%', minHeight: 56, flexGrow: 0, flexDirection: 'row', alignItems: 'center', gap: 7, padding: 9, borderRadius: 9, borderWidth: 1 },
  occasion: { minHeight: 82, borderTopRightRadius: 23 },
  art: { width: '35%', height: 57 },
  copy: { flex: 1, gap: 4 },
  label: { fontSize: 13, lineHeight: 17, fontWeight: '700' },
  meta: { fontSize: 11, lineHeight: 16, fontVariant: ['tabular-nums'] },
  offerBlock: { padding: 12, gap: 10, marginTop: 14, borderWidth: 1, borderRadius: 16 },
  offerHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  offerCard: { width: '48%', gap: 4, padding: 9, borderRadius: 9 },
  prices: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, alignItems: 'center' },
  offerCondition: { flexGrow: 1 },
});

const styles = nativeFeedStyles;
