import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import { Alert, AppState, Image, Pressable, StyleSheet, Text, View, useColorScheme, type ImageSourcePropType } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { FadeInRight, FadeInUp, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KOMA_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/editorial';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, listHomeEditorial, localEditorialMinute, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import { HOME_EDITORIAL_GEOMETRY as geometry } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { KomaIcon } from './KomaIcon';

const artwork: Record<EditorialArtwork, ImageSourcePropType> = {
  cuscuz: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
  burger: require('../../../web/public/images/koma-campanha-burger.webp'),
  cafe: require('../../../web/public/images/koma-campanha-cafe.webp'),
};

export function HomeEditorialBanner({ city, categories, onExplore }: {
  city: string; categories: readonly string[]; onExplore: () => void;
}) {
  const [fontLoaded] = useFonts({ KomaFachada: require('../../assets/brand/koma-fachada.ttf') });
  const reduced = useReducedMotion();
  const theme = KOMA_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  const [width, setWidth] = useState(328);
  const [minute, setMinute] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const scale = useSharedValue(1);
  const pressMotion = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  useEffect(() => {
    if (!HAS_TIMED_HOME_EDITORIAL) return;
    const update = () => setMinute(localEditorialMinute(new Date()));
    update();
    const timer = setInterval(update, 30_000);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') update(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  const slides = listHomeEditorial(HOME_EDITORIAL_HIGHLIGHTS, { city, categories, localMinute: minute });
  const index = Math.max(0, slides.findIndex(({ id }) => id === selected));
  const slide = slides[index];
  if (!slide) return null;
  const inks = KOMA_CAMPAIGN_INKS[slide.tone];
  const fontSize = Math.min(41, Math.max(23, width * .076));
  const animate = !reduced;
  const stageIn = animate ? FadeInRight.duration(220).withInitialValues({ opacity: 0, transform: [{ translateX: 6 }] }).reduceMotion(ReduceMotion.System) : undefined;
  const ribbonIn = animate ? FadeInRight.duration(520).withInitialValues({ opacity: 1, transform: [{ translateX: 3 }] }).reduceMotion(ReduceMotion.System) : undefined;
  const plateIn = animate ? FadeInUp.duration(540).withInitialValues({ opacity: 1, transform: [{ translateY: 5 }] }).reduceMotion(ReduceMotion.System) : undefined;
  const takeAction = slide.cta.to === 'guide' ? onExplore : () => Alert.alert(
    'Clube KÔMA', 'Prévia dos benefícios de restaurantes parceiros. Não há ofertas ativas nesta demonstração.',
  );

  return (
    <View testID="home-editorial-banner" onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      <Animated.View key={slide.id} entering={stageIn} style={[styles.stage, { minHeight: Math.min(166, Math.max(135, width * .4)) }]}>
        <View style={styles.copy}>
          {slide.badge && <Text style={[styles.badge, { color: theme.accentText, borderColor: theme.accentText }]}>{slide.badge}</Text>}
          <Text accessibilityRole="header" accessibilityLabel={slide.title}
            style={[styles.title, { fontSize, lineHeight: Math.ceil(fontSize * 1.04), color: theme.textPrimary }, fontLoaded ? styles.fachada : styles.fallback]}>
            {slide.title.toLocaleUpperCase('pt-BR')}
          </Text>
          {slide.subtitle && <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{slide.subtitle}</Text>}
          <Animated.View style={pressMotion}>
            <Pressable accessibilityRole="button" accessibilityLabel={slide.cta.label} onPress={takeAction}
              onPressIn={() => { if (animate) scale.value = withTiming(.97, { duration: KOMA_TOKENS.motion.fastMs }); }}
              onPressOut={() => { if (animate) scale.value = withTiming(1, { duration: KOMA_TOKENS.motion.fastMs }); }}
              style={styles.cta}>
              <View style={[styles.ctaSurface, { backgroundColor: theme.actionBg }]} pointerEvents="none" />
              <Text style={[styles.ctaText, { color: theme.actionText }]}>{slide.cta.label}</Text>
              <KomaIcon name="arrow" size={14} color={theme.actionText} />
            </Pressable>
          </Animated.View>
        </View>
        <View style={[styles.art, width <= 310 && styles.artNarrow, width >= 560 && { right: Math.min(width * .06, 68) }]}
          accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
          <Animated.View style={StyleSheet.absoluteFill} entering={ribbonIn}>
            <Svg width="100%" height="100%" viewBox={geometry.viewBox} preserveAspectRatio="none">
              <Path d={geometry.ribbon} fill={inks.ribbon} />
              <Path d={geometry.fold} fill={inks.fold} />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.plate, slide.artwork === 'burger' && styles.burger, slide.artwork === 'cafe' && styles.cafe]} entering={plateIn}>
            <Image accessible={false} source={artwork[slide.artwork]} resizeMode="contain" style={styles.image} />
          </Animated.View>
          <View style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" viewBox={geometry.viewBox} preserveAspectRatio="none"><Path d={geometry.hem} fill={inks.hem} /></Svg>
          </View>
        </View>
      </Animated.View>
      {slides.length > 1 && <View style={styles.pages}>
        {slides.map((entry, i) => (
          <Pressable key={entry.id} accessibilityRole="button" accessibilityLabel={`${i + 1} de ${slides.length}: ${entry.title}`}
            accessibilityState={{ selected: i === index }} onPress={() => setSelected(entry.id)} style={styles.dotButton}>
            <View style={[styles.dot, { width: i === index ? 22 : 7, backgroundColor: i === index ? theme.accentText : theme.textMuted }]} />
          </Pressable>
        ))}
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: 'relative', flexDirection: 'row', alignItems: 'center', paddingVertical: 3 },
  copy: { width: '54%', minWidth: 0, paddingLeft: 4, zIndex: 1, alignItems: 'flex-start' },
  title: { letterSpacing: -.8, includeFontPadding: false },
  fachada: { fontFamily: 'KomaFachada' },
  fallback: { fontWeight: '800' },
  badge: { fontSize: 9, fontWeight: '700', borderWidth: 1, borderRadius: 3, paddingVertical: 3, paddingHorizontal: 6, marginBottom: 6 },
  subtitle: { fontSize: 11, lineHeight: 14, marginTop: 5 },
  cta: { minHeight: 44, minWidth: 44, alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 6, paddingHorizontal: 10, marginTop: 3 },
  ctaSurface: { ...StyleSheet.absoluteFillObject, top: 5, bottom: 5, borderRadius: 7 },
  ctaText: { fontSize: 11, fontWeight: '700' },
  art: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '60%', maxWidth: 420 },
  artNarrow: { width: '56%' },
  plate: { position: 'absolute', width: '91%', height: '87%', top: '2%', right: '2%' },
  burger: { width: '83%', height: '92%', top: '-1%', right: '3%' },
  cafe: { width: '88%', height: '88%', top: '2%', right: 0 },
  image: { width: '100%', height: '100%' },
  pages: { position: 'relative', zIndex: 2, flexDirection: 'row', alignSelf: 'flex-start', paddingLeft: 4, marginTop: -10 },
  dotButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { height: 6, borderRadius: 6 },
});
