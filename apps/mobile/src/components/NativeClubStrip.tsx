import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { CLUB_HOME_COPY, CLUB_HOME_NAME, type ClubHomeView } from '@koma-b2c/domain/prototype-club-home';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import type { LocalTheme } from './KomaNativeEditorialArt';
import { NativeFoldMark, NativeMotionGlyph } from './NativeKomiMotion';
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

export function NativeClubStrip({ view, theme, onLearnMore, top = false }: {
  view: ClubHomeView; theme: LocalTheme; onLearnMore: () => void; top?: boolean;
}) {
  const p = KOMI_TOKENS[theme], reduced = useReducedMotion(), { width } = useWindowDimensions();
  const [motionCue, setMotionCue] = useState(0);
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
  return <Animated.View testID="komi-club-home" entering={reduced ? undefined : FadeIn.duration(180)}>
    <View style={[styles.strip, { backgroundColor: top ? p.accentSoft : p.panel, borderColor: p.border }, top && styles.top]}>
      <View style={[styles.mark, top && styles.topMark, { backgroundColor: top ? p.actionBg : p.raised }]}>
        <NativeMotionGlyph cue={top ? "stamp" : "fold"} signal={top ? "club-top" : motionCue} enter={top}><NativeFoldMark color={top ? p.actionText : p.textPrimary} /></NativeMotionGlyph>
      </View>
      <View style={styles.copy} accessibilityLiveRegion="polite">
        <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>{CLUB_HOME_NAME}</Text>
        <Text style={text}>{copy.label}{view.demonstration ? ' · Demonstração' : ''}</Text>
        {priceVisible && <Text style={[text, styles.num]}>{formatLocalMoney(KOMA_CLUBE_PLANS.monthlyCents)}/mês · preço previsto</Text>}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Ver Clube KÔMI, prévia" onPress={onLearnMore}
        onPressIn={view.state === 'member' && view.benefits.length > 0 ? () => setMotionCue(v => v + 1) : undefined}
        style={({ pressed }) => [styles.action, pressed && { backgroundColor: p.accentSoft }]}>
        <Text style={[styles.meta, { color: p.accentText, fontWeight: '700' }]}>Ver Clube</Text>
        <KomaIcon name="arrow" size={13} color={p.accentText} />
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
  top: { paddingVertical: 5 },
  topMark: { borderRadius: 12 },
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
