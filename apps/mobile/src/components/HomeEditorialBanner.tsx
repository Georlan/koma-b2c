import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AccessibilityInfo, AppState, Image, Pressable, StyleSheet, Text, View, useColorScheme, type GestureResponderEvent, type ImageSourcePropType } from 'react-native';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KOMI_CAMPAIGN_INKS as KOMA_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { HAS_TIMED_HOME_EDITORIAL, HOME_EDITORIAL_HIGHLIGHTS, listHomeEditorial, localEditorialMinute, type EditorialArtwork } from '@koma-b2c/domain/prototype-home-editorial';
import type { GuideIntent } from '@koma-b2c/domain/prototype-home-personal';
import { KOMI_CAMPAIGN_GEOMETRY, HOME_EDITORIAL_VIEWBOX } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { campaignIndex, campaignIndicatorLabel, campaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS, HOME_PUBLIC_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { BURGER_MOTION_MS, BURGER_REVEAL_MS, EDITORIAL_MOTION } from '@koma-b2c/domain/prototype-home-campaign-motion';
import { CampaignMotionLayer } from './CampaignMotionLayer';
import { openNativeClubPreview } from './NativeClubStrip';
import { KomaIcon } from './KomaIcon';

const QA_CAMPAIGNS = process.env.EXPO_PUBLIC_KOMI_QA_CAMPAIGNS === '1';

const artwork: Record<EditorialArtwork, ImageSourcePropType> = {
  cuscuz: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
  burger: require('../../../web/public/images/koma-campanha-burger.webp'),
  cafe: require('../../../web/public/images/komi-clube-cartao.webp'),
};

export function HomeEditorialBanner({ city, categories, onExplore, blocked = false, hideClub = false, onVisibilityLayout }: {
  city: string; categories: readonly string[]; onExplore: (intent: GuideIntent) => void; blocked?: boolean; hideClub?: boolean; onVisibilityLayout?: (y: number, height: number) => void;
}) {
  const reduced = useReducedMotion();
  const mode = useColorScheme() === 'light' ? 'light' : 'dark';
  const theme = KOMA_TOKENS[mode];
  const [width, setWidth] = useState(328);
  const [minute, setMinute] = useState<number | null>(null);
  const [selected, setSelected] = useState<{ id: string; direction: number } | null>(null);
  const [focused, setFocused] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [paused, setPaused] = useState(false);
  const [screenReader, setScreenReader] = useState<boolean | null>(null);
  const [controlFocused, setControlFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [showingInfo, setShowingInfo] = useState(false);
  const finger = useRef<{ x: number; y: number; axis: 'horizontal' | 'vertical' | null } | null>(null);
  const scale = useSharedValue(1);
  const reveal = useSharedValue(0);
  const dwell = useSharedValue(0);
  const pressMotion = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => { setFocused(false); setControlFocused(false); setTouching(false); finger.current = null; };
  }, []));
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setForeground(state === 'active');
      if (state !== 'active') { setTouching(false); finger.current = null; }
    });
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    let mounted = true;
    let receivedUpdate = false;
    const subscription = AccessibilityInfo.addEventListener('screenReaderChanged', (enabled) => {
      receivedUpdate = true;
      setScreenReader(enabled);
    });
    AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      if (mounted && !receivedUpdate) setScreenReader(enabled);
    }, () => {
      // Stay manual if the platform cannot confirm that rotating is safe.
    });
    return () => { mounted = false; subscription.remove(); };
  }, []);
  useEffect(() => {
    if (!HAS_TIMED_HOME_EDITORIAL) return;
    const update = () => setMinute(localEditorialMinute(new Date()));
    update();
    const timer = setInterval(update, 30_000);
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') update(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  const slides = listHomeEditorial(hideClub ? HOME_EDITORIAL_HIGHLIGHTS.filter(entry => entry.cta.to !== 'club') : HOME_EDITORIAL_HIGHLIGHTS, { city, categories, localMinute: minute });
  const index = Math.max(0, slides.findIndex(({ id }) => id === selected?.id));
  const slide = slides[index];
  const nextId = slides[campaignIndex(index, 1, slides.length)]?.id;
  const tone = slide?.tone;
  const isPilot = tone === 'brasa';
  const editorial = tone && tone !== 'brasa' ? EDITORIAL_MOTION[tone] : null;
  const revealDuration = editorial?.duration ?? BURGER_REVEAL_MS;
  const rotationAvailable = !reduced && screenReader === false;
  const autoplay = rotationAvailable && focused && foreground && !paused && !controlFocused && !touching && !blocked && !showingInfo && slides.length > 1;
  const allowReveal = focused && foreground && !paused && !reduced && !touching && !blocked && !showingInfo;
  useEffect(() => {
    if (!tone || reduced) return;
    return () => { cancelAnimation(reveal); reveal.value = 0; };
  }, [tone, reduced, reveal]);
  useEffect(() => {
    if (!tone) return;
    if (paused) { reveal.value = revealDuration; return; }
    if (!allowReveal) return;
    const left = revealDuration - reveal.value;
    if (left > 0) reveal.value = withTiming(revealDuration, { duration: left, easing: Easing.linear });
    return () => cancelAnimation(reveal);
  }, [tone, revealDuration, allowReveal, paused, reveal]);
  useEffect(() => {
    if (!autoplay || !nextId) return;
    const duration = QA_CAMPAIGNS ? (isPilot ? BURGER_MOTION_MS : HOME_CAMPAIGN_HOLD_MS) : HOME_PUBLIC_CAMPAIGN_HOLD_MS;
    if (QA_CAMPAIGNS && isPilot) {
      dwell.value = 0;
      dwell.value = withTiming(duration, { duration, easing: Easing.linear });
    }
    const timer = setTimeout(() => setSelected({ id: nextId, direction: 1 }), duration);
    return () => {
      clearTimeout(timer);
      if (QA_CAMPAIGNS && isPilot) { cancelAnimation(dwell); dwell.value = 0; }
    };
  }, [autoplay, nextId, selected, isPilot, dwell]);
  if (!slide) return null;

  function watchTouch(event: GestureResponderEvent) {
    const { pageX: x, pageY: y, touches } = event.nativeEvent;
    if (!blocked && slides.length > 1 && touches.length === 1) {
      finger.current = { x, y, axis: null };
      setTouching(true);
    } else {
      finger.current = null;
    }
    // Do not take the responder on down: a normal tap must reach the CTA.
    return false;
  }
  function claimSwipe(event: GestureResponderEvent) {
    const start = finger.current;
    if (!start || event.nativeEvent.touches.length !== 1) return false;
    const dx = Math.abs(event.nativeEvent.pageX - start.x);
    const dy = Math.abs(event.nativeEvent.pageY - start.y);
    if (!start.axis && dy >= 12 && dy > dx) start.axis = 'vertical';
    if (!start.axis && dx >= 12 && dx >= 1.35 * dy) start.axis = 'horizontal';
    return start.axis === 'horizontal';
  }
  function endSwipe(event?: GestureResponderEvent) {
    const start = finger.current;
    finger.current = null;
    setTouching(false);
    if (start?.axis !== 'horizontal' || !event || blocked) return;
    const direction = campaignSwipeDirection(event.nativeEvent.pageX - start.x, event.nativeEvent.pageY - start.y);
    const next = direction && slides[campaignIndex(index, direction, slides.length)];
    if (next) setSelected({ id: next.id, direction });
  }
  const inks = KOMA_CAMPAIGN_INKS.tiles[slide.tone];
  const geometry = KOMI_CAMPAIGN_GEOMETRY[slide.tone];
  const fontSize = Math.min(38, Math.max(22, width * .068));
  const takeAction = slide.cta.to === 'guide' ? () => onExplore({ occasion: slide.cta.occasion }) : () => {
    setShowingInfo(true);
    const done = () => setShowingInfo(false);
    openNativeClubPreview(done);
  };
  const badge = slide.promotion?.status === 'demo' ? 'Promoção local · Exemplo' : slide.badge;
  const contactShadow = <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
    <Defs><RadialGradient id="komi-campaign-shadow">
      <Stop offset="0" stopColor={KOMA_CAMPAIGN_INKS.shadow} stopOpacity={.22} />
      <Stop offset="1" stopColor={KOMA_CAMPAIGN_INKS.shadow} stopOpacity={0} />
    </RadialGradient></Defs>
    <Ellipse cx={103} cy={140} rx={60} ry={11} fill="url(#komi-campaign-shadow)" />
  </Svg>;
  const motionProps = { reveal, dwell, enabled: !reduced, direction: selected?.direction ?? 1 };
  const label = badge && <Text style={[styles.badge, { color: inks.mint }]}>{badge}</Text>;
  const title = <Text accessibilityRole="header" accessibilityLabel={slide.title}
    style={[styles.title, { fontSize, lineHeight: Math.ceil(fontSize * 1.06), color: inks.paper }]}>{slide.title}</Text>;
  const photo = <Image accessible={false} source={artwork[slide.artwork]} resizeMode="contain" style={styles.image} />;
  const photoStyle = [styles.photo, slide.artwork === 'burger' && styles.burger, slide.artwork === 'cafe' && styles.clubCard];
  const press = (
    <Animated.View style={pressMotion}>
      <Pressable accessibilityRole="button" accessibilityLabel={slide.cta.label} onPress={takeAction}
        onFocus={() => setControlFocused(true)} onBlur={() => setControlFocused(false)}
        onPressIn={() => { setTouching(true); if (!reduced) scale.value = withTiming(.97, { duration: KOMA_TOKENS.motion.fastMs }); }}
        onPressOut={() => { if (finger.current?.axis !== 'horizontal') setTouching(false); if (!reduced) scale.value = withTiming(1, { duration: KOMA_TOKENS.motion.fastMs }); }}
        style={styles.cta}>
        <View style={[styles.ctaSurface, { backgroundColor: inks.button }]} pointerEvents="none" />
        <Text style={[styles.ctaText, { color: inks.buttonText }]}>{slide.cta.label}</Text>
        <KomaIcon name="arrow" size={12} color={inks.buttonText} />
      </Pressable>
    </Animated.View>
  );

  return (
    <View testID="home-editorial-banner" onLayout={({ nativeEvent }) => {
      setWidth(nativeEvent.layout.width);
      onVisibilityLayout?.(nativeEvent.layout.y, nativeEvent.layout.height);
    }}>
      <View key={slide.id} testID="home-editorial-stage" collapsable={false}
        style={[styles.stage, { minHeight: Math.min(172, Math.max(146, width * .44)), backgroundColor: inks.brand }]}
        onStartShouldSetResponderCapture={watchTouch}
        onMoveShouldSetResponderCapture={claimSwipe}
        onResponderRelease={endSwipe}
        onResponderTerminate={() => endSwipe()}
        onTouchEnd={() => { if (finger.current?.axis !== 'horizontal') endSwipe(); }}
        onTouchCancel={() => endSwipe()}>
        <View style={[styles.copy, slide.tone === 'territorio' ? styles.guideCopy : styles.promoCopy]}>
          <CampaignMotionLayer name="benefit" editorialTrack={editorial?.tracks.benefit} {...motionProps}>{label}</CampaignMotionLayer>
          <CampaignMotionLayer name="title" editorialTrack={editorial?.tracks.title} {...motionProps}>
            {title}
            {slide.subtitle && <Text style={[styles.subtitle, { color: inks.paper }]}>{slide.subtitle}</Text>}
          </CampaignMotionLayer>
          <CampaignMotionLayer name="cta" editorialTrack={editorial?.tracks.cta} {...motionProps}>{press}</CampaignMotionLayer>
        </View>
        <View style={[styles.art, width <= 310 && styles.artNarrow, slide.tone === 'brasa' && styles.promoArt]}
          accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
          {isPilot ? <>
            <CampaignMotionLayer name="backdrop" {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.block} fill={inks.panel} />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="arc" {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.arc} fill={inks.arc} />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="rule" {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.edge} stroke={inks.edge} fill="none" strokeOpacity={.7} strokeWidth={1.2} />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="accent" {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.accent} stroke={inks.edge} strokeWidth={2.5} strokeLinecap="round" fill="none" />
              </Svg>
            </CampaignMotionLayer>
            {contactShadow}
            <CampaignMotionLayer name="food" {...motionProps} style={photoStyle}>{photo}</CampaignMotionLayer>
          </> : <>
            <CampaignMotionLayer name="backdrop" editorialTrack={editorial?.tracks.backdrop} {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.block} fill={inks.panel} />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="arc" editorialTrack={editorial?.tracks.arc} {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.arc} fill={inks.arc} />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="rule" editorialTrack={editorial?.tracks.rule} {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.edge} stroke={inks.edge} fill="none" strokeOpacity={.68} strokeWidth={1.2} />
              </Svg>
            </CampaignMotionLayer>
            <CampaignMotionLayer name="accent" editorialTrack={editorial?.tracks.accent} {...motionProps}
              style={slide.tone === 'clube' ? styles.clubSeal : StyleSheet.absoluteFill}>
              {slide.tone === 'clube' ? (
                <Image accessible={false} source={require('../../../web/public/brand/komi/komi-icon-dark.png')} style={styles.image} />
              ) : (
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={geometry.accent} stroke={inks.edge} strokeWidth={2} fill="none" />
              </Svg>
              )}
            </CampaignMotionLayer>
            {contactShadow}
            <CampaignMotionLayer name="food" editorialTrack={editorial?.tracks.food} {...motionProps} style={photoStyle}>{photo}</CampaignMotionLayer>
          </>}
        </View>
      </View>
      {slides.length > 1 && <View style={styles.pages}>
        {slides.map((entry, i) => {
          const current = i === index;
          const control = !QA_CAMPAIGNS && rotationAvailable && current ? (paused ? 'resume' : 'pause') : null;
          return (
            <Pressable key={entry.id} accessibilityRole="button"
              accessibilityLabel={campaignIndicatorLabel(i, slides.length, entry.title, control)}
              accessibilityState={{ selected: current }} onPressIn={() => setTouching(true)} onPressOut={() => setTouching(false)}
              onFocus={() => setControlFocused(true)} onBlur={() => setControlFocused(false)}
              onPress={() => {
                if (control) setPaused(!paused);
                else if (!current) setSelected({ id: entry.id, direction: i > index ? 1 : -1 });
              }} style={styles.dotButton}>
              {control ? (
                <Svg width={14} height={14} viewBox="0 0 16 16" accessible={false}>
                  <Path fill={theme.accentText} d={paused ? 'M5.5 3.5 13 8l-7.5 4.5z' : 'M4.5 4h2.5v8H4.5zm4.5 0h2.5v8H9z'} />
                </Svg>
              ) : current && isPilot && QA_CAMPAIGNS && !reduced ? (
                <View style={[styles.dot, { width: 18, backgroundColor: theme.border }]}>
                  <CampaignMotionLayer name="progress" {...motionProps} style={[StyleSheet.absoluteFill, { backgroundColor: theme.accentText }]} />
                </View>
              ) : (
                <View style={[styles.dot, { width: current ? 18 : 8, backgroundColor: current ? theme.accentText : theme.textMuted }]} />
              )}
            </Pressable>
          );
        })}
        {QA_CAMPAIGNS && !reduced && <Pressable accessibilityRole="button" accessibilityLabel={paused ? 'Retomar rotação' : 'Pausar rotação'}
          onPressIn={() => setTouching(true)} onPressOut={() => setTouching(false)} onPress={() => setPaused(!paused)} style={({ pressed }) => [styles.dotButton, { opacity: pressed ? .65 : 1 }]}>
          <View style={[styles.pauseMark, { backgroundColor: theme.raised }]}><Svg width={14} height={14} viewBox="0 0 16 16">
            <Path fill={theme.textSecondary} d={paused ? 'M6 3.5 13 8l-7 4.5z' : 'M5 4h2v8H5zm4 0h2v8H9z'} />
          </Svg></View>
        </Pressable>}
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: 'relative', flexDirection: 'row', alignItems: 'center', paddingVertical: 4, borderRadius: 13, overflow: 'hidden' },
  copy: { width: '56%', minWidth: 0, paddingLeft: 14, paddingRight: 4, zIndex: 1, alignItems: 'flex-start' },
  title: { fontWeight: '700', letterSpacing: -.5, includeFontPadding: false },
  badge: { fontSize: 10, fontWeight: '700', marginBottom: 5 },
  guideCopy: { width: '58%' },
  promoCopy: { width: '54%' },
  promoArt: { width: '45%' },
  clubSeal: { position: 'absolute', zIndex: 2, right: '9%', top: '10%', width: 34, height: 34, overflow: 'hidden', borderRadius: 8 },
  subtitle: { fontSize: 11, lineHeight: 15, marginTop: 5 },
  cta: { minHeight: 44, minWidth: 44, alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 5, paddingHorizontal: 9, marginTop: 4 },
  ctaSurface: { ...StyleSheet.absoluteFillObject, top: 8, bottom: 8, borderRadius: 999 },
  ctaText: { fontSize: 10, fontWeight: '700', flexShrink: 1 },
  art: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '41%' },
  artNarrow: { width: '41%' },
  photo: { position: 'absolute', width: '91%', height: '84%', top: '8%', right: '4%' },
  burger: { width: '92%', height: '88%', top: '5%', right: '4%' },
  clubCard: { width: '96%', height: '90%', right: '1%', top: '5%' },
  image: { width: '100%', height: '100%' },
  pages: { position: 'relative', zIndex: 2, flexDirection: 'row', alignSelf: 'center', marginTop: -6 },
  dotButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pauseMark: { width: 27, height: 27, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  dot: { height: 3, borderRadius: 999, overflow: 'hidden' },
});
