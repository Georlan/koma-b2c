import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Pressable, StyleSheet, useWindowDimensions, View, type ImageSourcePropType, type LayoutRectangle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { CampaignMotionLayer } from '../components/CampaignMotionLayer';
import { useFocusEffect } from 'expo-router';
import { campaignIndex, HOME_CAMPAIGN_HOLD_MS, nativeCampaignSwipeDirection } from '@koma-b2c/domain/prototype-home-carousel';
import { homeBannerDestination, homeBannerSlides, RENAISSANCE_HOME_BANNER_ART, type HomeBannerArt, type RestaurantCampaign } from '@koma-b2c/domain/renaissance-home-campaigns';
import { KOMI_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { HOME_EDITORIAL_VIEWBOX } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { RENAISSANCE_POSTER_ART } from '@koma-b2c/domain/renaissance-poster-art';
import type { CampaignMotionLayerName, MotionTrack } from '@koma-b2c/domain/prototype-home-campaign-motion';
import { KomaIcon, komaCategoryIcon } from '../components/KomaIcon';
import { useStudio } from './context';
import { usePrototype } from '../PrototypeContext';
import { Copy, design } from './ui';

const art = {
  brasa: require('../../../web/public/images/koma-campanha-burger.webp'),
  raiz: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
};

const fullArtSources: Record<string, ImageSourcePropType> = {
  '/images/komi-campanha-arte-inteira-demo.webp': require('../../../web/public/images/komi-campanha-arte-inteira-demo.webp'),
};

function useRotationMotion() {
  const [reduced, setReduced] = useState(useReducedMotion());
  const [reader, setReader] = useState(true);
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [focused, setFocused] = useState(false);
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));
  useEffect(() => {
    const app = AppState.addEventListener('change', next => setActive(next === 'active'));
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    let pending = true;
    const readerChange = AccessibilityInfo.addEventListener('screenReaderChanged', enabled => {
      pending = false;
      setReader(enabled);
    });
    // Keep manual controls until the device can confirm auto-rotation is appropriate.
    AccessibilityInfo.isScreenReaderEnabled().then(enabled => { if (pending) setReader(enabled); }, () => {});
    return () => { pending = false; app.remove(); motion.remove(); readerChange.remove(); };
  }, []);
  return { motion: !reduced && !reader, foreground: focused && active };
}

export function RestaurantPosters({ campaigns, visible, paused = false, onLayout, artwork = RENAISSANCE_HOME_BANNER_ART }: {
  campaigns: readonly RestaurantCampaign[]; artwork?: readonly HomeBannerArt[]; visible: boolean; paused?: boolean; onLayout: (layout: LayoutRectangle) => void;
}) {
  const { p, panel, push, prefs, stores, explore, navigate, guideStudy } = useStudio();
  const { city } = usePrototype();
  const { fontScale } = useWindowDimensions();
  const { motion, foreground } = useRotationMotion();
  const [focus, setFocus] = useState('');
  const [selected, select] = useState('');
  const [failed, setFailed] = useState<string[]>([]);
  const [width, setWidth] = useState(288);
  const gestureActive = useRef(false);
  const slideKeys = useRef<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const configured = artwork.filter(item => (guideStudy || item.link!=='#guide') && Object.hasOwn(fullArtSources, item.image) && !failed.includes(item.image));
  const slides = homeBannerSlides(campaigns, configured, stores, city);
  const index = Math.max(0, slides.findIndex(item => item.key === selected));
  const slide = slides[index];
  const campaign = slide && 'editorial' in slide ? slide.editorial : null;
  const flat = slide && 'artwork' in slide ? slide.artwork : null;
  const multiple = slides.length > 1;
  const next = slides[campaignIndex(index, 1, slides.length)]?.key;
  const rotating = multiple && motion && foreground && visible && !paused && !panel && !focus && !prefs.staticBanners && !dragging;
  useEffect(() => {
    if (!rotating || !next) return;
    const timer = setTimeout(() => { if (!gestureActive.current) select(next); }, HOME_CAMPAIGN_HOLD_MS);
    return () => clearTimeout(timer);
  }, [rotating, next]);
  useLayoutEffect(() => { slideKeys.current = slides.map(item => item.key); }, [slides]);
  // Build one recognizer per enabled state; a React rerender during onBegin must not replace it.
  const pan = useMemo(() => Gesture.Pan().withTestId('restaurant-swipe').enabled(multiple).maxPointers(1)
    .runOnJS(true).activeOffsetX([-14, 14]).failOffsetY([-13, 13])
    .onBegin(() => {
      gestureActive.current = true;
      setDragging(true);
    })
    .onFinalize(({ translationX, translationY, velocityX }, success) => {
      gestureActive.current = false;
      setDragging(false);
      if (!success) return;
      const delta = nativeCampaignSwipeDirection(translationX, translationY, velocityX);
      if (!delta) return;
      const keys = slideKeys.current;
      if (keys.length < 2) return;
      select(key => keys[campaignIndex(Math.max(0, keys.indexOf(key)), delta, keys.length)]);
    }), [multiple]);
  const recipe = RENAISSANCE_POSTER_ART[campaign?.art ?? 'brasa'];
  const { geometry, tone, motion: animation, frame } = recipe;
  const inks = KOMI_CAMPAIGN_INKS.tiles[tone];
  const reveal = useSharedValue<number>(animation.duration);
  const enabled = motion && !prefs.staticBanners;
  const canReveal = enabled && foreground && visible && !panel;
  const started = useRef<string | null>(null);
  const campaignKey = slide?.key;
  useEffect(() => {
    if (!canReveal || !campaignKey) {
      cancelAnimation(reveal);
      reveal.value = animation.duration;
      return;
    }
    if (started.current === campaignKey) return;
    started.current = campaignKey;
    reveal.value = 0;
    reveal.value = withTiming(animation.duration, { duration: animation.duration, easing: Easing.linear });
    return () => cancelAnimation(reveal);
  }, [campaignKey, canReveal, animation.duration, reveal]);
  const stageWidth = width * (multiple ? .86 : 1);
  const stageHeight = stageWidth / (108 / 38);
  const sheen = useAnimatedStyle(() => {
    const progress = Math.min(1, reveal.value / 550);
    return { transform: [{ translateX: (progress * 2 - 1) * stageWidth }], opacity: progress > .09 && progress < .97 ? 1 : 0 };
  }, [stageWidth, reveal]);
  if (!slide) return null;
  const { store, art: key, lines } = campaign ?? {};
  const color = inks.paper;
  const backgroundColor = inks.brand;
  const tracks: Partial<Record<CampaignMotionLayerName, MotionTrack>> = animation.tracks;
  const motionProps = { reveal, dwell: reveal, enabled, authored: true };
  const track = (name: CampaignMotionLayerName) => tracks[name];
  const large = fontScale > 1.06;
  const titleSize = large ? 22 : stageWidth * .065;
  const focusProps = (control: string) => ({
    onFocus: () => setFocus(control), onBlur: () => setFocus(''),
  });
  const ring = (control: string) => focus === control && { outlineColor: p.accentText, outlineWidth: 2, outlineOffset: 2 };

  return <View testID="restaurant-posters" onLayout={event => {
    setWidth(event.nativeEvent.layout.width);
    onLayout(event.nativeEvent.layout);
  }}>
    <View style={{ alignItems: 'center', overflow: 'hidden' }}>
      {multiple && ([-1, 1] as const).map(side => {
        const neighbor = slides[campaignIndex(index, side, slides.length)];
        const neighborRecipe = 'editorial' in neighbor ? RENAISSANCE_POSTER_ART[neighbor.editorial.art] : null;
        return <Animated.View entering={canReveal ? FadeIn.duration(230).withInitialValues({opacity: .1, transform: [{scaleY: .91}]}) : undefined} key={side + neighbor.key} accessible={false} importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden pointerEvents="none" style={{
            position: 'absolute', top: stageHeight * .035, width: stageWidth, height: stageHeight * .93,
            ...(side < 0 ? { right: '94%' } : { left: '94%' }),
            backgroundColor: neighborRecipe ? KOMI_CAMPAIGN_INKS.tiles[neighborRecipe.tone].brand : p.raised,
            borderRadius: 14, overflow: 'hidden', opacity: .65,
          }}>
          <Image source={'artwork' in neighbor ? fullArtSources[neighbor.artwork.image] : art[neighbor.editorial.art]}
            resizeMode="cover" style={{ width: '100%', height: '100%' }}/>
        </Animated.View>;
      })}
      <GestureDetector gesture={pan}>
      <Pressable accessibilityRole="button" accessibilityLabel={flat?.alt ?? ('Destaque, ' + store?.name + '. Ver cardápio')}
        {...focusProps('poster')} onPress={() => {
          if (store) { push({ type: 'store', store }); return; }
          if (!flat) return;
          const target = homeBannerDestination(flat.link);
          if (target?.to === 'guide') explore('Guia');
          if (target?.to === 'club') navigate('/clube');
          if (target?.to === 'store') {
            const destination = stores.find(item => item.id === target.id);
            if (destination) push({ type: 'store', store: destination });
          }
        }}
        style={({ pressed }) => [ring('poster'), { width: stageWidth, overflow: 'hidden', borderRadius: 14,
          minHeight: stageHeight, justifyContent: 'center', backgroundColor: flat ? p.raised : backgroundColor, opacity: pressed ? .85 : 1 }]}>
        {flat ? <><Image source={fullArtSources[flat.image]} accessible={false} resizeMode="cover"
          style={{ width: '100%', height: stageHeight }} onError={() => setFailed(old => [...old, flat.image])}/>
          {canReveal && <Animated.View pointerEvents="none" accessible={false} style={[StyleSheet.absoluteFill, sheen]}>
            <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
              <Defs><LinearGradient id="poster-sheen" x1="0" y1="20%" x2="100%" y2="80%">
                <Stop offset=".25" stopColor={KOMI_CAMPAIGN_INKS.tiles.brasa.edge} stopOpacity="0"/>
                <Stop offset=".5" stopColor={KOMI_CAMPAIGN_INKS.tiles.brasa.edge} stopOpacity=".09"/>
                <Stop offset=".75" stopColor={KOMI_CAMPAIGN_INKS.tiles.brasa.edge} stopOpacity="0"/>
              </LinearGradient></Defs>
              <Rect x="0" y="0" width="100" height="100" fill="url(#poster-sheen)"/>
            </Svg>
          </Animated.View>}
          </> : store && key && lines && <><View pointerEvents="none" style={large
          ? { height: stageHeight, width: '100%' }
          : [StyleSheet.absoluteFill, { left: '49%' }]}>
          {([
            ['backdrop', geometry.block, inks.panel, frame?.panelOpacity],
            ['arc', geometry.arc, inks.arc, frame?.arcOpacity],
          ] as const).map(([name, path, color, opacity]) =>
            <CampaignMotionLayer key={name} name={name} editorialTrack={track(name)} {...motionProps} style={StyleSheet.absoluteFill}>
              <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
                <Path d={path} fill={color} fillOpacity={opacity}/>
              </Svg>
            </CampaignMotionLayer>)}
          <CampaignMotionLayer name="rule" editorialTrack={track('rule')} {...motionProps} style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
              <Path d={geometry.edge} stroke={inks.edge} fill="none" strokeOpacity={frame?.lineOpacity ?? .7} strokeWidth={frame?.lineWidth ?? 1.2}/>
            </Svg>
          </CampaignMotionLayer>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            <Defs><RadialGradient id="poster-ground">
              <Stop offset="0" stopColor={KOMI_CAMPAIGN_INKS.shadow} stopOpacity=".26"/>
              <Stop offset="1" stopColor={KOMI_CAMPAIGN_INKS.shadow} stopOpacity="0"/>
            </RadialGradient></Defs>
            <Ellipse cx="49" cy="83" rx="41" ry="13" fill="url(#poster-ground)"/>
          </Svg>
          <CampaignMotionLayer name="food" editorialTrack={track('food')} {...motionProps}
            style={{ position: 'absolute', top: '6%', right: '8%', width: '88%', height: '87%', alignItems: 'center', justifyContent: 'center' }}>
            {failed.includes(key) ? <KomaIcon name={komaCategoryIcon(store.category)} color={color} size={width * .24}/> :
              <Image testID="restaurant-art" source={art[key]} accessible={false} resizeMode="contain"
                style={{ width: '100%', height: '100%' }} onError={() => setFailed(previous => [...previous, key])}/>}
          </CampaignMotionLayer>
          <CampaignMotionLayer name="accent" editorialTrack={track('accent')} {...motionProps} style={StyleSheet.absoluteFill}>
            <Svg width="100%" height="100%" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none">
              <Path d={geometry.accent} stroke={inks.edge} strokeWidth={2} strokeLinecap="round" fill="none"/>
            </Svg>
          </CampaignMotionLayer>
        </View>
        <View pointerEvents="none" style={{ width: large ? '90%' : '45%', marginLeft: '5%', gap: 2, paddingVertical: 5 }}>
          <CampaignMotionLayer name="benefit" editorialTrack={track('benefit')} {...motionProps}>
            <Copy kind="kicker" color={inks.mint}>{store.neighborhood}</Copy>
          </CampaignMotionLayer>
          <CampaignMotionLayer name="title" editorialTrack={track('title')} {...motionProps}>
            <Copy kind="head" color={color} style={{ fontSize: titleSize, lineHeight: titleSize * 1.1, letterSpacing: -titleSize * .035 }}>
              {large ? store.name : lines.join('\n')}
            </Copy>
          </CampaignMotionLayer>
          <CampaignMotionLayer name="cta" editorialTrack={track('cta')} {...motionProps} style={{ alignSelf: 'flex-start' }}>
            <View style={[design.line, { backgroundColor: inks.button, borderRadius: 50, paddingHorizontal: 7, paddingVertical: 3 }]}>
              <Copy kind="label" color={inks.buttonText} style={{ fontSize: 13 }}>Ver cardápio</Copy>
              <KomaIcon name="arrow" size={16} color={inks.buttonText}/>
            </View>
          </CampaignMotionLayer>
        </View>
        </>}
      </Pressable>
      </GestureDetector>
    </View>
    {multiple && <View style={[design.line, { justifyContent: 'flex-end' }]}>
      <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden pointerEvents="none"
        style={{ position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
        {slides.map((item, i) => <View key={item.key} style={{ width: i === index ? 24 : 7, height: 7, borderRadius: 6,
          backgroundColor: i === index ? p.accentText : p.textMuted }}/>)}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={'Próximo cartaz, ' + (index + 1) + ' de ' + slides.length}
        {...focusProps('next')} onPress={() => select(next)}
        style={[design.line, design.touch, { justifyContent: 'flex-end', gap: 5 }, ring('next')]}>
        <Copy kind="label" numberOfLines={1} style={{ fontSize: 12, lineHeight: 16 }}>{index + 1} / {slides.length}</Copy>
        <View pointerEvents="none" style={{ transform: [{ rotate: '-90deg' }] }}>
          <KomaIcon name="chevron" size={17} color={p.textPrimary}/>
        </View>
      </Pressable>
    </View>}
  </View>;
}
