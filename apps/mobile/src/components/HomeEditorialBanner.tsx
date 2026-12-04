import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import { AppState, Image, Pressable, StyleSheet, Text, View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import Animated, { FadeIn, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { KOMA_EDITORIAL_TOKENS as color } from '@koma-b2c/design-tokens';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, localEditorialMinute, pickHomeEditorial, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import { KomaIcon } from './KomaIcon';

const artwork: Record<EditorialArtwork, ImageSourcePropType> = {
  cuscuz: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
};

export function HomeEditorialBanner({ city, categories, onExplore }: {
  city: string; categories: readonly string[]; onExplore: () => void;
}) {
  const [fontLoaded] = useFonts({ KomaFachada: require('../../assets/brand/koma-fachada.ttf') });
  const reduced = useReducedMotion();
  const compact = useWindowDimensions().width <= 380;
  const [minute, setMinute] = useState<number | null>(null);
  useEffect(() => {
    if (!HAS_TIMED_HOME_EDITORIAL) return;
    const update = () => setMinute(localEditorialMinute(new Date()));
    update();
    const timer = setInterval(update, 30_000);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') update(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  const content = pickHomeEditorial(HOME_EDITORIAL_HIGHLIGHTS, { city, categories, localMinute: minute });
  if (!content) return null;

  return (
    <View style={[styles.banner, compact && styles.bannerNarrow]} testID="home-editorial-banner">
      <View style={styles.copy}>
        <Text accessibilityRole="header" accessibilityLabel={content.title}
          style={[styles.title, compact && styles.titleNarrow, fontLoaded ? styles.titleFachada : styles.titleFallback]}>
          {content.title.toLocaleUpperCase('pt-BR')}
        </Text>
        <Text style={styles.caption}>{content.caption}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Explorar lojas da cidade"
          onPress={onExplore} style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
          <Text style={styles.ctaText}>Explorar lojas</Text>
          <KomaIcon name="arrow" size={16} color={color.mint} />
        </Pressable>
      </View>
      <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
        <View style={styles.shape} />
        <Animated.View key={content.id} style={styles.artContent}
          entering={!reduced && HOME_EDITORIAL_HIGHLIGHTS.length > 1 ? FadeIn.duration(150).reduceMotion(ReduceMotion.System) : undefined}>
          <Image accessible={false} source={artwork[content.artwork]} resizeMode="contain" style={styles.image} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { position: 'relative', flexDirection: 'row', minHeight: 151, backgroundColor: color.ink, borderRadius: 17, borderBottomRightRadius: 29, overflow: 'hidden' },
  bannerNarrow: { minHeight: 115 },
  copy: { flex: 1.2, minWidth: 0, justifyContent: 'center', paddingLeft: 14, paddingTop: 7, paddingBottom: 3, zIndex: 1 },
  title: { color: color.paper, fontSize: 25, lineHeight: 25, letterSpacing: -.3 },
  titleNarrow: { fontSize: 20, lineHeight: 20 },
  titleFachada: { fontFamily: 'KomaFachada' },
  titleFallback: { fontWeight: '800' },
  caption: { color: color.paper, fontSize: 11, lineHeight: 15, marginTop: 4 },
  cta: { minHeight: 44, minWidth: 44, alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 6 },
  ctaText: { color: color.mint, fontSize: 13, fontWeight: '700' },
  pressed: { opacity: 0.8 },
  art: { flex: 1, position: 'relative' },
  shape: { position: 'absolute', top: '11%', left: '-12%', width: '119%', height: '114%',
    borderTopLeftRadius: 80, borderBottomLeftRadius: 42, borderTopRightRadius: 25, opacity: .48,
    backgroundColor: color.line, transform: [{ rotate: '-10deg' }] },
  artContent: { position: 'absolute', width: '109%', height: '110%', top: '-6%', left: '-10%' },
  image: { width: '100%', height: '100%' },
});
