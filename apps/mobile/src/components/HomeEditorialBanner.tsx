import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AccessibilityInfo, AppState, Image, Pressable, StyleSheet, Text, View, useColorScheme, type ImageSourcePropType } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
import Animated, { cancelAnimation, runOnJS, runOnUI, Easing, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KOMI_CAMPAIGN_INKS as KOMA_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { BUNDLED_HOME_CAMPAIGNS, nextHomeCampaignBoundary, resolveHomeCampaigns, type CampaignArtwork, type HomeCampaignManifest } from '@koma-b2c/domain/home-campaign-manifest';
import type { GuideIntent } from '@koma-b2c/domain/prototype-home-personal';
import { KOMI_CAMPAIGN_COMPOSITION, KOMI_CAMPAIGN_GEOMETRY, HOME_EDITORIAL_VIEWBOX, KOMI_GUIDE_CAMPAIGN_FRAME, KOMI_NATAL_CAMPAIGN_GEOMETRY, KOMI_NATAL_CAMPAIGN_FRAME } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { campaignIndex, campaignProgressRatio, nativeCampaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS, HOME_PUBLIC_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { BURGER_MOTION_MS, BURGER_REVEAL_MS, EDITORIAL_MOTION, resolveCampaignChoreography, type CampaignMotionLayerName } from '@koma-b2c/domain/prototype-home-campaign-motion';
import { CampaignMotionLayer } from './CampaignMotionLayer';
import { openNativeClubPreview } from './NativeClubStrip';
import { KomaIcon } from './KomaIcon';

const QA_MOTION_TRACE = process.env.EXPO_PUBLIC_KOMI_QA_MOTION_TRACE === '1';
const QA_CAMPAIGNS = process.env.EXPO_PUBLIC_KOMI_QA_CAMPAIGNS === '1';

const artwork: Record<CampaignArtwork, ImageSourcePropType> = {
  cuscuz: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
  burger: require('../../../web/public/images/koma-campanha-burger.webp'),
  cafe: require('../../../web/public/images/komi-clube-cartao.webp'),
  regional: require('../../../web/public/images/komi-descoberta-regional.webp'),
  coffee: require('../../../web/public/images/koma-campanha-cafe.webp'),
  fullDemo: require('../../../web/public/images/komi-campanha-arte-inteira-demo.webp'),
};

export function HomeEditorialBanner({ city, categories, onExplore, blocked = false, visible = true, hideClub = false, autoRotate = true, manifest = BUNDLED_HOME_CAMPAIGNS, onVisibilityLayout }: {
  city: string; categories: readonly string[]; onExplore: (intent: GuideIntent) => void; blocked?: boolean; visible?: boolean; hideClub?: boolean; autoRotate?: boolean; manifest?: HomeCampaignManifest; onVisibilityLayout?: (y: number, height: number) => void;
}) {
  const reduced = useReducedMotion();
  const mode = useColorScheme() === 'light' ? 'light' : 'dark';
  const theme = KOMA_TOKENS[mode];
  const [width, setWidth] = useState(328);
  const [clock, setClock] = useState(() => new Date());
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const [failedFallback, setFailedFallback] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ id: string; direction: number } | null>(null);
  const [focused, setFocused] = useState(false);
  const [foreground, setForeground] = useState(AppState.currentState === null || AppState.currentState === 'active');
  const [screenReader, setScreenReader] = useState<boolean | null>(null);
  const [controlFocused, setControlFocused] = useState(false);
  const [interaction, setInteraction] = useState({ touching: false });
  const interactionActive = useRef(false);
  const gestureInFlight = useSharedValue(false);
  const touchOrigin = useSharedValue({ x: 0, y: 0 });
  const holdForInteraction = useCallback((touching: boolean) => {
    interactionActive.current = touching;
    // Even a start + finish batched into one render must arm a fresh timer.
    setInteraction({ touching });
  }, []);
  const clearInteraction = useCallback(() => {
    gestureInFlight.value = false;
    holdForInteraction(false);
  }, [gestureInFlight, holdForInteraction]);
  const [showingInfo, setShowingInfo] = useState(false);
  const scale = useSharedValue(1);
  const reveal = useSharedValue(0);
  const scene = useSharedValue('');
  const [trace, setTrace] = useState<{ scene: string; phase: string } | null>(null);
  const reportTrace = useCallback((key: string, phase: string, revealMs: number, dwellMs: number) => {
    if (__DEV__ || QA_MOTION_TRACE) console.info('[komi-campaign-qa]', key, phase, 'revealMs', revealMs, 'dwellMs', dwellMs);
    setTrace({ scene: key, phase });
  }, []);
  const dwell = useSharedValue(0);
  const pressMotion = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => { setFocused(false); setControlFocused(false); clearInteraction(); };
  }, [clearInteraction]));
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setForeground(state === 'active');
      if (state !== 'active') clearInteraction();
    });
    return () => subscription.remove();
  }, [clearInteraction]);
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
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      clearTimeout(timer);
      const now = new Date();
      setClock(now);
      const boundary = nextHomeCampaignBoundary(manifest, now.getTime());
      if (boundary !== null) timer = setTimeout(update, Math.min(2_000_000_000, boundary - now.getTime()));
    };
    update();
    const subscription = AppState.addEventListener('change', (state) => { if (state === 'active') update(); });
    return () => { clearTimeout(timer); subscription.remove(); };
  }, [manifest]);
  const slides = resolveHomeCampaigns(manifest, { city, categories, at: clock, hideClub });
  const index = Math.max(0, slides.findIndex(({ id }) => id === selected?.id));
  const slide = slides[index];
  const nextId = slides[campaignIndex(index, 1, slides.length)]?.id;
  const fullArt = slide?.presentation === 'full-art';
  const preset = fullArt ? undefined : slide?.motionPreset;
  const authored = fullArt ? undefined : resolveCampaignChoreography(slide?.choreography);
  const natal = Boolean(authored && slide?.choreography === 'camadas-natal');
  const revision = slide && slide.id + ':' + slide.contentVersion + (slide.choreography ? ':' + slide.choreography : '');
  const isPilot = preset === 'brasa';
  const editorial = preset && preset !== 'brasa' ? EDITORIAL_MOTION[preset] : null;
  const revealDuration = authored?.duration ?? editorial?.duration ?? BURGER_REVEAL_MS;
  const layer = (name: CampaignMotionLayerName) => authored?.tracks[name] ?? (name !== 'progress' && name !== 'matte' && name !== 'subtitle' && name !== 'lettering' && name !== 'foreground' ? editorial?.tracks[name] : undefined);
  const rotationAvailable = !reduced && screenReader === false;
  const holdDuration = QA_CAMPAIGNS && !fullArt ? (isPilot && !authored ? BURGER_MOTION_MS : HOME_CAMPAIGN_HOLD_MS) : (slide?.holdMs ?? HOME_PUBLIC_CAMPAIGN_HOLD_MS);
  const progressStyle = useAnimatedStyle(() => ({
    transformOrigin: '0% 50%',
    transform: [{ scaleX: campaignProgressRatio(dwell.value, holdDuration) }],
  }), [holdDuration, dwell]);
  const autoplay = rotationAvailable && autoRotate && focused && foreground && visible && !controlFocused && !interaction.touching && !blocked && !showingInfo && slides.length > 1;
  // A finger holds rotation, not the entrance. This avoids pinning a photo in its travel pose.
  const allowReveal = focused && foreground && visible && !blocked && !showingInfo && !reduced;
  const sceneKey = preset && revision ? revision : '';
  useLayoutEffect(() => {
    // Reset, resume and read the elapsed time on the same thread. A JS read taken
    // immediately after a queued reset can otherwise see the previous slide's end.
    runOnUI((key: string, duration: number, play: boolean, settle: boolean) => {
      'worklet';
      cancelAnimation(reveal);
      if (scene.value !== key) {
        scene.value = key;
        reveal.value = 0;
      }
      if (!key) return;
      if (settle) { reveal.value = duration; return; }
      const remaining = Math.max(0, duration - reveal.value);
      if (play && remaining > 0) {
        reveal.value = withTiming(duration, { duration: remaining, easing: Easing.linear });
      }
    })(sceneKey, revealDuration, allowReveal, reduced);
  }, [sceneKey, revealDuration, allowReveal, reduced, reveal, scene]);
  useEffect(() => () => cancelAnimation(reveal), [reveal]);
  useAnimatedReaction(
    () => {
      if (!QA_MOTION_TRACE || !scene.value) return null;
      const revealMs = Math.round(reveal.value), dwellMs = Math.round(dwell.value);
      const phase = revealMs >= revealDuration ? 'estável' : dwellMs >= 1250 && revealMs < 735 && preset === 'brasa'
        ? 'atraso' : revealMs <= 0 ? 'início' : 'entrada';
      return { key: scene.value, phase, revealMs, dwellMs };
    },
    (current, previous) => {
      if (current && (current.key !== previous?.key || current.phase !== previous?.phase)) {
        runOnJS(reportTrace)(current.key, current.phase, current.revealMs, current.dwellMs);
      }
    },
    [revealDuration, reportTrace, preset],
  );
  useLayoutEffect(() => {
    if (!autoplay || !nextId) return;
    dwell.value = 0;
    dwell.value = withTiming(holdDuration, { duration: holdDuration, easing: Easing.linear });
    const timer = setTimeout(() => {
      // Native touch begins before the JS pause can render. Do not replace content underneath it.
      if (!interactionActive.current && !gestureInFlight.value) setSelected({ id: nextId, direction: 1 });
    }, holdDuration);
    return () => { clearTimeout(timer); cancelAnimation(dwell); dwell.value = 0; };
  }, [autoplay, nextId, selected, revision, holdDuration, dwell, interaction, gestureInFlight]);
  const swipeEnabled = focused && !blocked && slides.length > 1;
  const swipeContext = useRef({ slides, enabled: swipeEnabled });
  useLayoutEffect(() => { swipeContext.current = { slides, enabled: swipeEnabled }; }, [slides, swipeEnabled]);
  const finishSwipe = useCallback((direction: -1 | 0 | 1) => {
    const { slides: current, enabled } = swipeContext.current;
    if (direction && enabled) {
      setSelected(previous => {
        const activeIndex = Math.max(0, current.findIndex(({ id }) => id === previous?.id));
        const next = current[campaignIndex(activeIndex, direction, current.length)];
        return next ? { id: next.id, direction } : previous;
      });
    }
    clearInteraction();
  }, [clearInteraction]);
  const swipe = useMemo(() => Gesture.Pan()
    .enabled(swipeEnabled)
    .maxPointers(1)
    .activeOffsetX([-14, 14])
    .failOffsetY([-13, 13])
    .onBegin(({ absoluteX, absoluteY }) => {
      touchOrigin.value = { x: absoluteX, y: absoluteY };
      gestureInFlight.value = true;
      runOnJS(holdForInteraction)(true);
    })
    .onFinalize(({ absoluteX, absoluteY, velocityX }, success) => {
      // Android resets translation at activation; use the whole finger path, including touch slop.
      const { x, y } = touchOrigin.value;
      const direction = success ? nativeCampaignSwipeDirection(absoluteX - x, absoluteY - y, velocityX) : 0;
      runOnJS(finishSwipe)(direction);
    }), [swipeEnabled, gestureInFlight, touchOrigin, holdForInteraction, finishSwipe]);
  if (!slide) return null;

  const inks = KOMA_CAMPAIGN_INKS.tiles[natal ? 'clube' : slide.tone];
  const geometry = natal ? KOMI_NATAL_CAMPAIGN_GEOMETRY : KOMI_CAMPAIGN_GEOMETRY[slide.tone];
  const composition = KOMI_CAMPAIGN_COMPOSITION[slide.tone];
  const guide = composition === 'open-album';
  const guideFrame = natal ? KOMI_NATAL_CAMPAIGN_FRAME : guide ? KOMI_GUIDE_CAMPAIGN_FRAME : null;
  const club = composition === 'member-card';
  const brasa = slide.tone === 'brasa';
  const fontSize = Math.min(guide ? 34 : 38, Math.max(22, width * (guide ? .064 : .068)));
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
  const motionProps = { reveal, dwell, qaExit: QA_CAMPAIGNS && isPilot && !authored, authored: Boolean(authored), enabled: !reduced, direction: selected?.direction ?? 1 };
  const label = badge && <Text numberOfLines={1} style={[styles.badge, club && styles.centeredText, { color: inks.mint }]}>{badge}</Text>;
  const title = <Text numberOfLines={2} accessibilityRole="header" accessibilityLabel={slide.accessibleText}
    style={[styles.title, club && styles.centeredText, { fontSize, lineHeight: Math.ceil(fontSize * 1.06), color: inks.paper }]}>{slide.title}</Text>;
  const subtitle = slide.subtitle && <Text numberOfLines={1} style={[styles.subtitle, club && styles.centeredText, { color: inks.paper }]}>{slide.subtitle}</Text>;
  const product = slide.product;
  const productKey = revision + ':' + ('url' in product ? product.url : product.local);
  const source = failedSource === productKey ? artwork[slide.fallback] : 'url' in product ? { uri: product.url } : artwork[product.local];
  const photo = <Image accessible={false} source={source} resizeMode="contain" style={styles.image}
    onError={() => { if (failedSource !== productKey) setFailedSource(productKey); }} />;
  const photoStyle = [styles.photo, guide ? styles.guideDish : club ? styles.clubCard : styles.burger];
  const press = (
    <Animated.View style={pressMotion}>
      <Pressable accessibilityRole="button" accessibilityLabel={slide.cta.label} onPress={takeAction}
        onFocus={() => setControlFocused(true)} onBlur={() => setControlFocused(false)}
        onPressIn={() => { if (!reduced) scale.value = withTiming(.97, { duration: KOMA_TOKENS.motion.fastMs }); }}
        onPressOut={() => { if (!reduced) scale.value = withTiming(1, { duration: KOMA_TOKENS.motion.fastMs }); }}
        style={[styles.cta, fullArt && styles.fullCta]}>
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
      <GestureDetector gesture={swipe}>
        <View testID="home-editorial-stage" collapsable={false}>
          <View key={revision} testID={`campaign-layout-${slide.tone}`}
            style={[styles.stage, { minHeight: Math.min(172, Math.max(146, width * .44)), backgroundColor: inks.brand }]}>
            {fullArt ? <>
              <View style={styles.fullImage}>
                {failedFallback === productKey
                  ? title
                  : <Image accessible accessibilityRole="image" accessibilityLabel={slide.accessibleText} testID="campaign-full-art-image"
                      source={source} resizeMode="contain" style={styles.image}
                      onError={() => { if (failedSource === productKey) setFailedFallback(productKey); else setFailedSource(productKey); }} />}
              </View>
              <View style={styles.fullFooter}>
                <Text numberOfLines={1} style={[styles.badge, styles.fullBadge, { color: inks.mint }]}>
                  {slide.demo ? 'Demonstração' : badge}
                </Text>
                {press}
              </View>
            </> : <>
            <View testID="campaign-copy" style={[styles.copy, guide ? styles.guideCopy : club ? styles.clubCopy : styles.promoCopy]}>
              <CampaignMotionLayer name="benefit" editorialTrack={layer('benefit')} {...motionProps}>{label}</CampaignMotionLayer>
              <CampaignMotionLayer name="title" editorialTrack={layer('title')} {...motionProps}>
                {title}
                {!authored && subtitle}
              </CampaignMotionLayer>
              {authored && subtitle && <CampaignMotionLayer name="subtitle" editorialTrack={layer('subtitle')} {...motionProps}>{subtitle}</CampaignMotionLayer>}
              <CampaignMotionLayer name="cta" editorialTrack={layer('cta')} {...motionProps}>{press}</CampaignMotionLayer>
            </View>
            <View testID="campaign-product" style={[styles.art, guide ? styles.guideArt : club ? styles.clubArt : styles.promoArt]}
              accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
              <CampaignMotionLayer name="backdrop" editorialTrack={layer('backdrop')} {...motionProps} style={StyleSheet.absoluteFill}>
                <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                  <Path d={geometry.block} fill={inks.panel} fillOpacity={guideFrame?.panelOpacity} />
                </Svg>
              </CampaignMotionLayer>
              <CampaignMotionLayer name="arc" editorialTrack={layer('arc')} {...motionProps} style={StyleSheet.absoluteFill}>
                <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                  <Path d={geometry.arc} fill={inks.arc} fillOpacity={guideFrame?.arcOpacity} />
                </Svg>
              </CampaignMotionLayer>
              {brasa && <CampaignMotionLayer name="matte" editorialTrack={layer('matte')} {...motionProps} enabled={!reduced && isPilot} style={StyleSheet.absoluteFill}>
                <Svg testID="campaign-brasa-matte" width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                  <Path d={KOMI_CAMPAIGN_GEOMETRY.brasa.matte} fill={inks.edge} fillOpacity={.38} />
                </Svg>
              </CampaignMotionLayer>}
              <CampaignMotionLayer name="rule" editorialTrack={layer('rule')} {...motionProps} style={StyleSheet.absoluteFill}>
                <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                  <Path d={geometry.edge} stroke={inks.edge} fill="none" strokeOpacity={guideFrame?.lineOpacity ?? (brasa ? .7 : .68)} strokeWidth={guideFrame?.lineWidth ?? 1.2} />
                </Svg>
              </CampaignMotionLayer>
              {authored ? <CampaignMotionLayer name="foreground" editorialTrack={layer('foreground')} {...motionProps} style={StyleSheet.absoluteFill}>{contactShadow}</CampaignMotionLayer> : contactShadow}
              <CampaignMotionLayer name="food" editorialTrack={layer('food')} {...motionProps} style={photoStyle}>{photo}</CampaignMotionLayer>
              <CampaignMotionLayer name="accent" editorialTrack={layer('accent')} {...motionProps}
                style={club ? styles.clubSeal : [StyleSheet.absoluteFill, styles.artAccent]}>
                {club ? (
                  <Image testID="campaign-clube-seal" accessible={false} source={require('../../../web/public/brand/komi/komi-icon-dark.png')} style={styles.image} />
                ) : (
                  <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                    <Path d={geometry.accent} stroke={inks.edge} strokeWidth={brasa ? 2.5 : 2} strokeLinecap="round" fill="none" />
                  </Svg>
                )}
              </CampaignMotionLayer>
            </View>
            </>}
          </View>
        </View>
      </GestureDetector>
      {slides.length > 1 && <View style={styles.pages}>
        {slides.map((entry, i) => (
          <Pressable key={entry.id} accessibilityRole="button" accessibilityLabel={`${i + 1} de ${slides.length}: ${entry.title}`}
            accessibilityState={{ selected: i === index }} onPressIn={() => holdForInteraction(true)} onPressOut={() => holdForInteraction(false)}
            onFocus={() => setControlFocused(true)} onBlur={() => setControlFocused(false)}
            onPress={() => { if (i !== index) setSelected({ id: entry.id, direction: i > index ? 1 : -1 }); }} style={styles.dotButton}>
            {i === index && autoplay ? (
              <View style={[styles.dot, { width: 22, height: 4, backgroundColor: theme.border }]}>
                <Animated.View testID="campaign-time-fill" style={[StyleSheet.absoluteFill, { backgroundColor: theme.accentText }, progressStyle]} />
              </View>
            ) : (
              <View style={[styles.dot, { width: i === index ? 22 : 8, height: i === index ? 4 : 3, backgroundColor: i === index ? theme.accentText : theme.textMuted }]} />
            )}
          </Pressable>
        ))}
      </View>}
      {QA_MOTION_TRACE && trace?.scene === sceneKey && <Text testID="campaign-motion-trace" style={{ color: theme.textMuted, fontSize: 10 }}>{slide.tone} · {trace.phase}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { position: 'relative', flexDirection: 'row', alignItems: 'center', paddingVertical: 4, borderRadius: 13, overflow: 'hidden' },
  fullImage: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 44, justifyContent: 'center', alignItems: 'center' },
  fullFooter: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 44, paddingHorizontal: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  fullBadge: { marginBottom: 0, flexShrink: 1 },
  fullCta: { marginTop: 0 },
  copy: { width: '56%', minWidth: 0, paddingLeft: 14, paddingRight: 4, zIndex: 1, alignItems: 'flex-start' },
  title: { fontWeight: '700', letterSpacing: -.5, includeFontPadding: false },
  badge: { fontSize: 10, fontWeight: '700', marginBottom: 5 },
  guideCopy: { width: '59%', marginLeft: '41%', paddingLeft: 8, paddingRight: 10 },
  promoCopy: { width: '54%' },
  clubCopy: { width: '55%', alignItems: 'center', paddingLeft: 10, paddingRight: 8 },
  centeredText: { textAlign: 'center' },
  artAccent: { zIndex: 2 },
  clubSeal: { position: 'absolute', zIndex: 2, right: '9%', top: '11%', width: 31, height: 31, overflow: 'hidden', borderRadius: 8 },
  subtitle: { fontSize: 11, lineHeight: 15, marginTop: 5 },
  cta: { minHeight: 44, minWidth: 44, alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 5, paddingHorizontal: 9, marginTop: 4 },
  ctaSurface: { ...StyleSheet.absoluteFillObject, top: 8, bottom: 8, borderRadius: 999 },
  ctaText: { fontSize: 10, fontWeight: '700', flexShrink: 1 },
  art: { position: 'absolute', top: 0, bottom: 0, overflow: 'hidden' },
  guideArt: { left: 0, width: '40%' },
  promoArt: { right: 0, width: '49%', overflow: 'visible' },
  clubArt: { right: 0, width: '45%' },
  photo: { position: 'absolute' },
  guideDish: { width: '84%', height: '78%', top: '12%', left: '8%' },
  burger: { width: '84%', height: '82%', top: '8%', right: '12%' },
  clubCard: { width: '85%', height: '82%', right: '8%', top: '11%' },
  image: { width: '100%', height: '100%' },
  pages: { position: 'relative', zIndex: 2, flexDirection: 'row', alignSelf: 'center', marginTop: -9, marginBottom: -4 },
  dotButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { height: 3, borderRadius: 999, overflow: 'hidden' },
});
