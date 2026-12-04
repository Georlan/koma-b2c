import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import { AppState, Image, Pressable, StyleSheet, Text, View, useColorScheme, type ImageSourcePropType } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeIn, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { KOMA_EDITORIAL_TOKENS, KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, localEditorialMinute, pickHomeEditorial, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import { HOME_EDITORIAL_GEOMETRY as geometry, HOME_EDITORIAL_HEIGHT as height } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { KomaIcon } from './KomaIcon';

const artwork: Record<EditorialArtwork, ImageSourcePropType> = {
  cuscuz: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
};

export function HomeEditorialBanner({ city, categories, onExplore }: {
  city: string; categories: readonly string[]; onExplore: () => void;
}) {
  const [fontLoaded] = useFonts({ KomaFachada: require('../../assets/brand/koma-fachada.ttf') });
  const reduced = useReducedMotion();
  const isLight = useColorScheme() === 'light';
  const theme = KOMA_TOKENS[isLight ? 'light' : 'dark'];
  const [width, setWidth] = useState(328);
  const minHeight = Math.min(height.max, Math.max(height.min, (width + 32) * .35));
  const fontSize = Math.min(38, Math.max(23, width * .075));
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
    <View style={[styles.banner, { minHeight }]} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)} testID="home-editorial-banner">
      <View style={styles.copy}>
        <Text style={[styles.caption, { color: theme.accentText }]}>{content.caption}</Text>
        <Text accessibilityRole="header" accessibilityLabel={content.title}
          style={[styles.title, { fontSize, lineHeight: Math.ceil(fontSize * 1.03), color: theme.textPrimary }, fontLoaded ? styles.titleFachada : styles.titleFallback]}>
          {content.title.toLocaleUpperCase('pt-BR')}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Explorar lojas da cidade"
          onPress={onExplore} style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
          <Text style={[styles.ctaText, { color: theme.accentText }]}>Explorar lojas</Text>
          <KomaIcon name="arrow" size={16} color={theme.accentText} />
        </Pressable>
      </View>
      <View style={[styles.art, width <= 310 && styles.artNarrow, width >= 560 && { right: Math.min(width * .06, 68) }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
        <Svg width="100%" height="100%" viewBox={geometry.viewBox} preserveAspectRatio="none">
          <Path d={geometry.silhouette} fill={KOMA_TOKENS.brand} />
          <Path d={geometry.fold} fill={isLight ? KOMA_EDITORIAL_TOKENS.ink : KOMA_EDITORIAL_TOKENS.line} />
        </Svg>
        <Animated.View key={content.id} style={styles.artContent}
          entering={!reduced && HOME_EDITORIAL_HIGHLIGHTS.length > 1 ? FadeIn.duration(150).reduceMotion(ReduceMotion.System) : undefined}>
          <Image accessible={false} source={artwork[content.artwork]} resizeMode="contain" style={styles.image} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { position: 'relative', flexDirection: 'row', alignItems: 'center' },
  copy: { width: '49%', minWidth: 0, paddingVertical: 4, paddingLeft: 4, zIndex: 1 },
  title: { letterSpacing: -.8 },
  titleFachada: { fontFamily: 'KomaFachada', includeFontPadding: false },
  titleFallback: { fontWeight: '800', includeFontPadding: false },
  caption: { fontSize: 9, lineHeight: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 },
  cta: { minHeight: 44, minWidth: 44, alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 6 },
  ctaText: { fontSize: 12, fontWeight: '700' },
  pressed: { opacity: 0.8 },
  art: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '63%', maxWidth: 440 },
  artNarrow: { width: '60%' },
  artContent: { position: 'absolute', width: '91%', height: '94%', top: '4%', right: '-3%' },
  image: { width: '100%', height: '100%' },
});
