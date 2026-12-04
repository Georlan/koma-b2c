import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Alert, AppState, Image, Pressable, StyleSheet, Text, View, useColorScheme, type GestureResponderEvent, type ImageSourcePropType } from 'react-native';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
import Animated, { cancelAnimation, Easing, FadeInRight, FadeInUp, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KOMA_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/editorial';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, listHomeEditorial, localEditorialMinute, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import { HOME_EDITORIAL_GEOMETRY, HOME_EDITORIAL_VIEWBOX } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { campaignIndex, campaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { BURGER_MOTION_MS, BURGER_REVEAL_MS } from '@koma-b2c/domain/prototype-home-campaign-motion';
import { CampaignMotionLayer } from './CampaignMotionLayer';
import { KomaIcon } from './KomaIcon';

const artwork: Record<EditorialArtwork, ImageSourcePropType> = {
  cuscuz: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
  burger: require('../../../web/public/images/koma-campanha-burger.webp'),
  cafe: require('../../../web/public/images/koma-campanha-cafe.webp'),
};

export function HomeEditorialBanner({ city, categories, onExplore, blocked = false, onVisibilityLayout }: {
  city: string; categories: readonly string[]; onExplore: () => void; blocked?: boolean; onVisibilityLayout?: (y: number, height: number) => void;
}) {
  const reduced = useReducedMotion();
  const mode = useColorScheme() === 'light' ? 'light' : 'dark';
  const theme = KOMA_TOKENS[mode];
  const [width, setWidth] = useState(328);
  const [minute, setMinute] = useState<number | null>(null);
  const [selected, setSelected] = useState<{ id: string; direction: number; fromPilot?: boolean } | null>(null);
  const [focused, setFocused] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [paused, setPaused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [showingInfo, setShowingInfo] = useState(false);
  const finger = useRef<{ x: number; y: number } | null>(null);
  const scale = useSharedValue(1);
  const reveal = useSharedValue(0);
  const dwell = useSharedValue(0);
  const pressMotion = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => { setFocused(false); setTouching(false); finger.current = null; };
  }, []));
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setForeground(state === 'active');
      if (state !== 'active') { setTouching(false); finger.current = null; }
    });
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (!HAS_TIMED_HOME_EDITORIAL) return;
    const update = () => setMinute(localEditorialMinute(new Date()));
    update();
    const timer = setInterval(update, 30_000);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') update(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  const slides = listHomeEditorial(HOME_EDITORIAL_HIGHLIGHTS, { city, categories, localMinute: minute });
  const index = Math.max(0, slides.findIndex(({ id }) => id === selected?.id));
  const slide = slides[index];
  const nextId = slides[campaignIndex(index, 1, slides.length)]?.id;
  const isPilot = slide?.tone === 'brasa';
  const autoplay = focused && foreground && !paused && !reduced && !touching && !blocked && !showingInfo && slides.length > 1;
  const allowReveal = focused && foreground && !paused && !reduced && !touching && !blocked && !showingInfo;
  useEffect(() => {
    if (!isPilot || reduced) return;
    return () => { cancelAnimation(reveal); reveal.value = 0; };
  }, [isPilot, reduced, reveal]);
  useEffect(() => {
    if (!isPilot || !allowReveal) return;
    const left = BURGER_REVEAL_MS - reveal.value;
    if (left > 0) reveal.value = withTiming(BURGER_REVEAL_MS, { duration: left, easing: Easing.linear });
    return () => cancelAnimation(reveal);
  }, [isPilot, allowReveal, reveal]);
  useEffect(() => {
    if (!autoplay || !nextId) return;
    const duration = isPilot ? BURGER_MOTION_MS : HOME_CAMPAIGN_HOLD_MS;
    if (isPilot) {
      dwell.value = 0;
      dwell.value = withTiming(duration, { duration, easing: Easing.linear });
    }
    const timer = setTimeout(() => setSelected({ id: nextId, direction: 1, fromPilot: isPilot }), duration);
    return () => {
      clearTimeout(timer);
      if (isPilot) { cancelAnimation(dwell); dwell.value = 0; }
    };
  }, [autoplay, nextId, selected, isPilot, dwell]);
  if (!slide) return null;

  function swipeStart(event: GestureResponderEvent) {
    const { pageX: x, pageY: y, touches } = event.nativeEvent;
    finger.current = touches.length === 1 ? { x, y } : null;
    setTouching(true);
  }
  function swipeEnd(event?: GestureResponderEvent) {
    const start = finger.current;
    finger.current = null;
    setTouching(false);
    if (!start || !event) return;
    const point = event.nativeEvent.changedTouches[0] ?? event.nativeEvent;
    const direction = campaignSwipeDirection(point.pageX - start.x, point.pageY - start.y);
    const next = slides[campaignIndex(index, direction, slides.length)];
    if (direction && next) setSelected({ id: next.id, direction, fromPilot: isPilot && next.id !== slide?.id });
  }
  const inks = KOMA_CAMPAIGN_INKS.tiles[slide.tone];
  const geometry = HOME_EDITORIAL_GEOMETRY;
  const fontSize = Math.min(38, Math.max(22, width * .0765));
  const shift = selected?.direction === -1 ? -7 : 7;
  const entering = !reduced && Boolean(selected) && !isPilot && !selected?.fromPilot;
  const headingIn = entering ? FadeInRight.duration(260).withInitialValues({ opacity: 0, transform: [{ translateX: shift }] }).reduceMotion(ReduceMotion.System) : undefined;
  const plateIn = entering ? FadeInRight.duration(300).withInitialValues({ opacity: 0, transform: [{ translateX: 0 }] }).reduceMotion(ReduceMotion.System) : undefined;
  const foodIn = entering ? FadeInRight.duration(320).delay(35).withInitialValues({ opacity: 0, transform: [{ translateX: 5 }] }).reduceMotion(ReduceMotion.System) : undefined;
  const ctaIn = entering ? FadeInUp.duration(220).delay(65).withInitialValues({ opacity: 0, transform: [{ translateY: 3 }] }).reduceMotion(ReduceMotion.System) : undefined;
  const takeAction = slide.cta.to === 'guide' ? onExplore : () => {
    setShowingInfo(true);
    const done = () => setShowingInfo(false);
    Alert.alert('KÔMA Clube', 'Prévia dos benefícios de restaurantes parceiros. Não há ofertas ativas nesta demonstração.',
      [{ text: 'Entendi', onPress: done }], { cancelable: true, onDismiss: done });
  };
  const badge = slide.promotion?.status === 'demo' ? 'Promoção local · Exemplo' : slide.badge;
  const motionProps = { reveal, dwell, enabled: !reduced };
  const label = badge && <Text style={[styles.badge, { color: KOMA_CAMPAIGN_INKS.mint }]}>{badge}</Text>;
  const title = <Text accessibilityRole="header" accessibilityLabel={slide.title}
    style={[styles.title, { fontSize, lineHeight: Math.ceil(fontSize * 1.06), color: KOMA_CAMPAIGN_INKS.paper }]}>{slide.title}</Text>;
  const photo = <Image accessible={false} source={artwork[slide.artwork]} resizeMode="contain" style={styles.image} />;
  const photoStyle = [styles.photo, slide.artwork === 'burger' && styles.burger, slide.artwork === 'cafe' && styles.cafe];
  const press = (
    <Animated.View style={pressMotion}>
      <Pressable accessibilityRole="button" accessibilityLabel={slide.cta.label} onPress={takeAction}
        onPressIn={() => { setTouching(true); if (!reduced) scale.value = withTiming(.97, { duration: KOMA_TOKENS.motion.fastMs }); }}
        onPressOut={() => { setTouching(false); if (!reduced) scale.value = withTiming(1, { duration: KOMA_TOKENS.motion.fastMs }); }}
        style={styles.cta}>
        <View style={[styles.ctaSurface, { backgroundColor: KOMA_CAMPAIGN_INKS.paper }]} pointerEvents="none" />
        <Text style={[styles.ctaText, { color: KOMA_CAMPAIGN_INKS.brand }]}>{slide.cta.label}</Text>
        <KomaIcon name="arrow" size={12} color={KOMA_CAMPAIGN_INKS.brand} />
      </Pressable>
    </Animated.View>
  );

  return (
    <View testID="home-editorial-banner" onLayout={({ nativeEvent }) => {
      setWidth(nativeEvent.layout.width);
      onVisibilityLayout?.(nativeEvent.layout.y, nativeEvent.layout.height);
    }}>
      <View key={slide.id} style={[styles.stage, { minHeight: Math.min(172, Math.max(146, width * .44)) }]}>
        <View style={styles.copy}>
          {isPilot ? <>
            <CampaignMotionLayer name="benefit" {...motionProps}>{label}</CampaignMotionLayer>
            <CampaignMotionLayer name="title" {...motionProps}>{title}</CampaignMotionLayer>
            <CampaignMotionLayer name="cta" {...motionProps}>{press}</CampaignMotionLayer>
          </> : <>
            <Animated.View entering={headingIn}>
              {label}{title}
              {slide.subtitle && <Text style={[styles.subtitle, { color: KOMA_CAMPAIGN_INKS.paper }]}>{slide.subtitle}</Text>}
            </Animated.View>
            <Animated.View entering={ctaIn}>{press}</Animated.View>
          </>}
        </View>
        <View style={[styles.art, width <= 310 && styles.artNarrow]}
          accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="box-only"
          onTouchStart={swipeStart} onTouchEnd={swipeEnd} onTouchCancel={() => swipeEnd()}>
          {isPilot ? <>
            <CampaignMotionLayer name="backdrop" {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.block} fill={inks.panel} />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="arc" {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Defs><RadialGradient id="campaign-pilot-contact-shadow">
                  <Stop offset="0" stopColor={KOMA_CAMPAIGN_INKS.shadow} stopOpacity={.24} />
                  <Stop offset="1" stopColor={KOMA_CAMPAIGN_INKS.shadow} stopOpacity={0} />
                </RadialGradient></Defs>
                <Path d={geometry.arc} fill={inks.arc} />
                <Ellipse cx={103} cy={140} rx={63} ry={12} fill="url(#campaign-pilot-contact-shadow)" />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="rule" {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.edge} stroke={inks.edge} fill="none" strokeOpacity={.7} strokeWidth={1.2} />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="accent" {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d="M21 38l6 5m1-17 3 9m9-11-3 10" stroke={inks.edge} strokeWidth={2.5} strokeLinecap="round" fill="none" />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="food" {...motionProps} style={photoStyle}>{photo}</CampaignMotionLayer>
          </> : <>
          <Animated.View style={StyleSheet.absoluteFill} entering={plateIn}>
            <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
              <Defs>
                <RadialGradient id="campaign-contact-shadow">
                  <Stop offset="0" stopColor={KOMA_CAMPAIGN_INKS.shadow} stopOpacity={.24} />
                  <Stop offset="1" stopColor={KOMA_CAMPAIGN_INKS.shadow} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Path d={geometry.block} fill={inks.panel} />
              <Path d={geometry.arc} fill={inks.arc} />
              <Path d={geometry.edge} fill="none" stroke={inks.edge} strokeOpacity={.7} strokeWidth={1.2} />
              <Ellipse cx={103} cy={140} rx={63} ry={12} fill="url(#campaign-contact-shadow)" />
            </Svg>
          </Animated.View>
          <Animated.View style={photoStyle} entering={foodIn}>{photo}</Animated.View>
          </>}
        </View>
      </View>
      {slides.length > 1 && <View style={styles.pages}>
        {slides.map((entry, i) => (
          <Pressable key={entry.id} accessibilityRole="button" accessibilityLabel={`${i + 1} de ${slides.length}: ${entry.title}`}
            accessibilityState={{ selected: i === index }} onPressIn={() => setTouching(true)} onPressOut={() => setTouching(false)}
            onPress={() => setSelected({ id: entry.id, direction: i >= index ? 1 : -1, fromPilot: isPilot && i !== index })} style={styles.dotButton}>
            {i === index && isPilot && !reduced ? (
              <View style={[styles.dot, { width: 18, backgroundColor: theme.border }]}>
                <CampaignMotionLayer name="progress" {...motionProps} style={[StyleSheet.absoluteFill, { backgroundColor: theme.accentText }]} />
              </View>
            ) : (
              <View style={[styles.dot, { width: i === index ? 18 : 8, backgroundColor: i === index ? theme.accentText : theme.textMuted }]} />
            )}
          </Pressable>
        ))}
        {!reduced && <Pressable accessibilityRole="button" accessibilityLabel={paused ? 'Retomar rotação' : 'Pausar rotação'}
          onPressIn={() => setTouching(true)} onPressOut={() => setTouching(false)} onPress={() => setPaused(!paused)} style={styles.dotButton}>
          <Svg width={14} height={14} viewBox="0 0 16 16">
            <Path fill={theme.textSecondary} d={paused ? 'M6 3.5 13 8l-7 4.5z' : 'M5 4h2v8H5zm4 0h2v8H9z'} />
          </Svg>
        </Pressable>}
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: 'relative', flexDirection: 'row', alignItems: 'center', paddingVertical: 4, borderRadius: 13, overflow: 'hidden', backgroundColor: KOMA_CAMPAIGN_INKS.brand },
  copy: { width: '56%', minWidth: 0, paddingLeft: 14, paddingRight: 4, zIndex: 1, alignItems: 'flex-start' },
  title: { fontWeight: '700', letterSpacing: -.5, includeFontPadding: false },
  badge: { fontSize: 10, fontWeight: '700', marginBottom: 6 },
  subtitle: { fontSize: 11, lineHeight: 15, marginTop: 5 },
  cta: { minHeight: 44, minWidth: 44, alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 5, paddingHorizontal: 9, marginTop: 4 },
  ctaSurface: { ...StyleSheet.absoluteFillObject, top: 8, bottom: 8, borderRadius: 999 },
  ctaText: { fontSize: 10, fontWeight: '700', flexShrink: 1 },
  art: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '49%' },
  artNarrow: { width: '47%' },
  photo: { position: 'absolute', width: '91%', height: '84%', top: '8%', right: '4%' },
  burger: { width: '92%', height: '88%', top: '5%', right: '4%' },
  cafe: { width: '90%', height: '83%', top: '8%', right: '5%' },
  image: { width: '100%', height: '100%' },
  pages: { position: 'relative', zIndex: 2, flexDirection: 'row', alignSelf: 'center', marginTop: -13 },
  dotButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { height: 3, borderRadius: 999, overflow: 'hidden' },
});
