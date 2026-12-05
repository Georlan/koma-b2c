import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { CLUB_HOME_COPY, CLUB_HOME_NAME, type ClubHomeView } from '@koma-b2c/domain/prototype-club-home';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import type { LocalTheme } from './KomaNativeEditorialArt';
import { NativeKomiSymbol } from './NativeKomiSymbol';
import { KomaIcon } from './KomaIcon';
import { formatLocalMoney } from './NativeLocalMenu';

const demoPhotos = {
  '/images/smash-duplo.jpg': require('../../../web/public/images/smash-duplo.jpg'),
} as const;

export function openNativeClubPreview(onDismiss?: () => void, view: ClubHomeView = { state: 'not-homologated', demonstration: false, benefits: [] }) {
  const copy = CLUB_HOME_COPY[view.state];
  const price = view.state === 'visitor' || view.state === 'not-homologated'
    ? ` Valores previstos: ${formatLocalMoney(KOMA_CLUBE_PLANS.monthlyCents)}/mês ou ${formatLocalMoney(KOMA_CLUBE_PLANS.annualCents)}/ano.` : '';
  Alert.alert(CLUB_HOME_NAME,
    `${copy.label}. ${copy.detail}${price} Sem contratação ou resgate nesta prévia.`,
    [{ text: 'Entendi', onPress: onDismiss }], { cancelable: true, onDismiss });
}

function ClubPhoto({ photo }: { photo?: number }) {
  const [failed, setFailed] = useState(false);
  return photo && !failed ? <Image source={photo} resizeMode="cover" accessible={false} style={styles.image} onError={() => setFailed(true)} />
    : <Image source={require('../../assets/brand/komi-app-icon.png')} accessible={false} style={styles.fallback} />;
}

export function NativeClubStrip({ view, theme, onLearnMore, compact = false, compactVisible = false, onVisibilityLayout }: {
  view: ClubHomeView; theme: LocalTheme; onLearnMore: () => void; compact?: boolean; compactVisible?: boolean;
  onVisibilityLayout?: (y: number, height: number) => void;
}) {
  const p = KOMI_TOKENS[theme], reduced = useReducedMotion(), { width } = useWindowDimensions();
  // Synthetic membership can only animate on an explicitly enabled dev build.
  const demoMotion = __DEV__ && process.env.EXPO_PUBLIC_KOMI_CLUB_DEMO === '1';
  const benefitSignal = view.state === 'member' && (!view.demonstration || demoMotion) && view.benefits.length
    ? view.benefits.map(({ id }) => id).sort().join('|') : undefined;
  const visible = compactVisible;
  const copy = CLUB_HOME_COPY[view.state];
  const priceVisible = view.state === 'visitor' || view.state === 'not-homologated';
  const text = [styles.meta, { color: p.textSecondary }];
  const itemWidth = Math.min(280, Math.max(215, (width - 32) * .76));
  const offers = view.benefits.map(item => {
    const photo = item.imageUrl && demoPhotos[item.imageUrl as keyof typeof demoPhotos];
    return <View key={item.id} style={[styles.benefit, { borderColor: p.border }, view.benefits.length > 1 ? { width: itemWidth } : undefined]}>
      <View style={[styles.photo, { backgroundColor: p.raised }]}>
        <ClubPhoto photo={photo || undefined} />
      </View>
      <View style={styles.copy}>
        <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>{item.dish}</Text>
        <Text style={text}>{item.restaurant}</Text>
        <Text style={[text, styles.num]}><Text style={{ textDecorationLine: 'line-through' }}>{formatLocalMoney(item.price.normalCents)}</Text> <Text style={{ color: p.textPrimary, fontWeight: '700' }}>{formatLocalMoney(item.price.memberCents)}</Text> · −{item.price.discountPercent}%</Text>
        <Text style={text}>{item.conditions}</Text>
      </View>
    </View>;
  });
  return <Animated.View testID="komi-club-home" entering={reduced ? undefined : FadeIn.duration(180)}
    onLayout={onVisibilityLayout ? ({ nativeEvent }) => onVisibilityLayout(nativeEvent.layout.y, nativeEvent.layout.height) : undefined}>
    <View style={[styles.strip, { backgroundColor: compact ? p.accentSoft : p.panel, borderColor: p.border }, compact && styles.compact]}>
      <View style={[styles.mark, compact && styles.compactMark, { backgroundColor: compact ? p.actionBg : p.raised }]}>
        <NativeKomiSymbol name="servir-pouso" color={compact ? p.actionText : p.textPrimary} size={26}
          signal={visible ? benefitSignal : undefined} visible={visible} enter />
      </View>
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <View style={styles.titleline}><Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>{CLUB_HOME_NAME}</Text>
          {compact && <Text style={[styles.tag, { color: p.accentText, backgroundColor: p.panel }]}>Prévia</Text>}</View>
        <Text style={text}>{compact && view.state === 'visitor' ? 'Benefícios de restaurantes parceiros' : copy.label}{view.demonstration ? ' · Demonstração' : ''}</Text>
        {priceVisible && !compact && <Text style={[text, styles.num]}>{formatLocalMoney(KOMA_CLUBE_PLANS.monthlyCents)}/mês · preço previsto</Text>}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={compact ? "Conhecer o Clube KÔMI, prévia" : "Ver Clube KÔMI, prévia"} onPress={onLearnMore}
        style={({ pressed }) => [styles.action, compact && { backgroundColor: p.actionBg, paddingHorizontal: 7 }, pressed && { opacity: .85 }]}>
        <Text style={[styles.meta, { color: compact ? p.actionText : p.accentText, fontWeight: '700' }]}>{compact ? 'Conhecer' : 'Ver Clube'}</Text>
        <KomaIcon name="arrow" size={13} color={compact ? p.actionText : p.accentText} />
      </Pressable>
    </View>
    {!!offers.length && <View style={styles.offers}>
      <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>Benefícios demonstrativos</Text>
      {offers.length > 1 ? <ScrollView horizontal snapToInterval={itemWidth + 10} decelerationRate="fast"
        showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>{offers}</ScrollView> : offers}
    </View>}
  </Animated.View>;
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 9, borderWidth: 1, borderRadius: 12 },
  compact: { paddingVertical: 5 },
  titleline: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 },
  tag: { paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, fontSize: 9, fontWeight: '800', textTransform: 'uppercase' },
  compactMark: { borderRadius: 12 },
  mark: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontSize: 15, fontWeight: '700', letterSpacing: -.2 },
  meta: { fontSize: 11, lineHeight: 15 },
  num: { fontVariant: ['tabular-nums'] },
  action: { minHeight: 44, minWidth: 44, alignItems: 'center', flexDirection: 'row', gap: 3, paddingHorizontal: 3, borderRadius: 8 },
  benefit: { flexDirection: 'row', gap: 8, paddingVertical: 8, borderTopWidth: 1 },
  fallback: { width: 32, height: 32, borderRadius: 7 },
  photo: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 9, overflow: 'hidden', marginBottom: 5 },
  image: { width: '100%', height: '100%' },
  offers: { paddingTop: 10, gap: 6 }, rail: { gap: 10 },
});
