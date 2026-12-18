import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Pressable, StyleSheet, useWindowDimensions, View, type LayoutRectangle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { cancelAnimation, Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
import { CampaignMotionLayer } from '../components/CampaignMotionLayer';
import { useFocusEffect } from 'expo-router';
import { campaignIndex, HOME_CAMPAIGN_HOLD_MS, nativeCampaignSwipeDirection } from '@koma-b2c/domain/prototype-home-carousel';
import type { RestaurantCampaign } from '@koma-b2c/domain/renaissance-home-campaigns';
import { KOMI_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { HOME_EDITORIAL_VIEWBOX } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { RENAISSANCE_POSTER_ART } from '@koma-b2c/domain/renaissance-poster-art';
import type { CampaignMotionLayerName, MotionTrack } from '@koma-b2c/domain/prototype-home-campaign-motion';
import { KomaIcon, komaCategoryIcon } from '../components/KomaIcon';
import { useStudio } from './context';
import { Copy, design } from './ui';

const art = {
  brasa: require('../../../web/public/images/koma-campanha-burger.webp'),
  raiz: require('../../../web/public/images/sabores-da-terra-recorte.webp'),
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

export function RestaurantPosters({ campaigns, visible, onLayout }: {
  campaigns: readonly RestaurantCampaign[]; visible: boolean; onLayout: (layout: LayoutRectangle) => void;
}) {
  const { p, panel, push, prefs } = useStudio();
  const { fontScale } = useWindowDimensions();
  const { motion, foreground } = useRotationMotion();
  const [focus, setFocus] = useState('');
  const [selected, select] = useState(() => campaigns[0]?.store.id ?? '');
  const [failed, setFailed] = useState<string[]>([]);
  const [width, setWidth] = useState(288);
  const origin = useRef({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const index = Math.max(0, campaigns.findIndex(item => item.store.id === selected));
  const campaign = campaigns[index];
  const multiple = campaigns.length > 1;
  const next = campaigns[campaignIndex(index, 1, campaigns.length)]?.store.id;
  const rotating = multiple && motion && foreground && visible && !panel && !focus && !prefs.staticBanners && !dragging;
  useEffect(() => {
    if (!rotating || !next) return;
    const timer = setTimeout(() => select(next), HOME_CAMPAIGN_HOLD_MS);
    return () => clearTimeout(timer);
  }, [rotating, next]);
  const recipe = RENAISSANCE_POSTER_ART[campaign?.art ?? 'brasa'];
  const { geometry, tone, motion: animation, frame } = recipe;
  const inks = KOMI_CAMPAIGN_INKS.tiles[tone];
  const reveal = useSharedValue<number>(animation.duration);
  const enabled = motion && !prefs.staticBanners;
  const canReveal = enabled && foreground && visible && !panel;
  const started = useRef<string | null>(null);
  const campaignKey = campaign?.store.id;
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
  if (!campaign) return null;
  const { store, art: key, lines } = campaign;
  const color = inks.paper;
  const backgroundColor = inks.brand;
  const tracks: Partial<Record<CampaignMotionLayerName, MotionTrack>> = animation.tracks;
  const motionProps = { reveal, dwell: reveal, enabled, authored: true };
  const track = (name: CampaignMotionLayerName) => tracks[name];
  const pan = Gesture.Pan().withTestId('restaurant-swipe').enabled(multiple).maxPointers(1)
    .runOnJS(true).activeOffsetX([-14, 14]).failOffsetY([-13, 13])
    .onBegin(({ absoluteX, absoluteY }) => {
      origin.current = { x: absoluteX, y: absoluteY };
      setDragging(true);
    })
    .onFinalize(({ absoluteX, absoluteY, velocityX }, success) => {
      setDragging(false);
      const delta = nativeCampaignSwipeDirection(absoluteX - origin.current.x, absoluteY - origin.current.y, velocityX);
      if (success && delta) select(campaigns[campaignIndex(index, delta, campaigns.length)].store.id);
    });
  const large = fontScale > 1.06;
  const titleSize = large ? 25 : width * .075;
  const focusProps = (control: string) => ({
    onFocus: () => setFocus(control), onBlur: () => setFocus(''),
  });
  const ring = (control: string) => focus === control && { outlineColor: p.accentText, outlineWidth: 2, outlineOffset: 2 };

  return <View testID="restaurant-posters" onLayout={event => {
    setWidth(event.nativeEvent.layout.width);
    onLayout(event.nativeEvent.layout);
  }}>
    <GestureDetector gesture={pan}>
      <Pressable accessibilityRole="button" accessibilityLabel={'Destaque, ' + store.name + '. Ver cardápio'}
        {...focusProps('poster')} onPress={() => push({ type: 'store', store })}
        style={({ pressed }) => [ring('poster'), { overflow: 'hidden', borderRadius: 16, borderBottomLeftRadius: 4,
          minHeight: width / 2, justifyContent: 'center', backgroundColor, opacity: pressed ? .85 : 1 }]}>
        <View pointerEvents="none" style={large
          ? { height: width / 2, width: '100%' }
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
        <View pointerEvents="none" style={{ width: large ? '90%' : '45%', marginLeft: '5%', gap: 6, paddingVertical: 10 }}>
          <CampaignMotionLayer name="benefit" editorialTrack={track('benefit')} {...motionProps}>
            <Copy kind="kicker" color={inks.mint}>{store.neighborhood}</Copy>
          </CampaignMotionLayer>
          <CampaignMotionLayer name="title" editorialTrack={track('title')} {...motionProps}>
            <Copy kind="head" color={color} style={{ fontSize: titleSize, lineHeight: titleSize * 1.1, letterSpacing: -titleSize * .035 }}>
              {large ? store.name : lines.join('\n')}
            </Copy>
          </CampaignMotionLayer>
          <CampaignMotionLayer name="cta" editorialTrack={track('cta')} {...motionProps} style={{ alignSelf: 'flex-start' }}>
            <View style={[design.line, { backgroundColor: inks.button, borderRadius: 50, paddingHorizontal: 9, paddingVertical: 5 }]}>
              <Copy kind="label" color={inks.buttonText} style={{ fontSize: 13 }}>Ver cardápio</Copy>
              <KomaIcon name="arrow" size={16} color={inks.buttonText}/>
            </View>
          </CampaignMotionLayer>
        </View>
      </Pressable>
    </GestureDetector>
    {multiple && <View style={[design.line, { flexWrap: 'wrap', justifyContent: 'flex-end' }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={'Próximo cartaz, ' + (index + 1) + ' de ' + campaigns.length}
        {...focusProps('next')} onPress={() => select(next)} style={[design.line, design.touch, ring('next')]}>
        <Copy kind="label">{index + 1} / {campaigns.length}</Copy>
        <KomaIcon name="arrow" size={18} color={p.accentText} />
      </Pressable>
    </View>}
  </View>;
}
