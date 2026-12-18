import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, AppState, Image, Pressable, StyleSheet, useWindowDimensions, View, type LayoutRectangle } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { useFocusEffect } from 'expo-router';
import { campaignIndex, HOME_CAMPAIGN_HOLD_MS, nativeCampaignSwipeDirection } from '@koma-b2c/domain/prototype-home-carousel';
import type { RestaurantCampaign } from '@koma-b2c/domain/restaurant-home';
import { RENAISSANCE } from '@koma-b2c/design-tokens/renaissance';
import { KomaIcon, komaCategoryIcon } from '../components/KomaIcon';
import { useStudio } from './context';
import { Copy, design } from './ui';

const art = {
  brasa: require('../../../web/public/renaissance/home/brasa.webp'),
  raiz: require('../../../web/public/renaissance/home/raiz.webp'),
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
  const { p, panel, push } = useStudio();
  const { fontScale } = useWindowDimensions();
  const { motion, foreground } = useRotationMotion();
  const [paused, setPaused] = useState(false);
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
  const rotating = multiple && motion && foreground && visible && !panel && !focus && !paused && !dragging;
  useEffect(() => {
    if (!rotating || !next) return;
    const timer = setTimeout(() => select(next), HOME_CAMPAIGN_HOLD_MS);
    return () => clearTimeout(timer);
  }, [rotating, next]);
  if (!campaign) return null;
  const { store, art: key, lines } = campaign;
  const color = key === 'brasa' ? RENAISSANCE.black : RENAISSANCE.cream;
  const backgroundColor = key === 'brasa' ? RENAISSANCE.brand : RENAISSANCE.palm;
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
        <Animated.View pointerEvents="none" key={key} entering={motion ? FadeIn.duration(210) : undefined}
          style={[large ? { height: width / 2 } : StyleSheet.absoluteFill, { justifyContent: 'center', alignItems: 'flex-end' }]}>
          {failed.includes(key) ? <View style={{ marginRight: '10%' }}>
            <KomaIcon name={komaCategoryIcon(store.category)} color={color} size={width * .27} />
          </View> : <Image testID="restaurant-art" source={art[key]} accessible={false} resizeMode="cover"
            style={{ width: '100%', height: '100%' }} onError={() => setFailed(previous => [...previous, key])} />}
        </Animated.View>
        <View pointerEvents="none" style={{ width: large ? '90%' : '45%', marginLeft: '5%', gap: 6, paddingVertical: 10 }}>
          <Copy kind="kicker" color={color}>{store.neighborhood}</Copy>
          <Copy kind="head" color={color} style={{ fontSize: titleSize, lineHeight: titleSize * 1.1, letterSpacing: -titleSize * .035 }}>
            {large ? store.name : lines.join('\n')}
          </Copy>
          <View style={design.line}>
            <Copy kind="label" color={color} style={{ fontSize: 13 }}>Ver cardápio</Copy>
            <KomaIcon name="arrow" size={16} color={color} />
          </View>
        </View>
      </Pressable>
    </GestureDetector>
    {multiple && <View style={[design.line, { flexWrap: 'wrap', justifyContent: 'flex-end' }]}>
      {motion && <Pressable accessibilityRole="button" {...focusProps('pause')} onPress={() => setPaused(!paused)}
        style={[design.touch, { marginRight: 'auto' }, ring('pause')]}>
        <Copy kind="label" color={p.textMuted}>{paused ? 'Retomar rotação' : 'Pausar rotação'}</Copy>
      </Pressable>}
      <Pressable accessibilityRole="button" accessibilityLabel={'Próximo cartaz, ' + (index + 1) + ' de ' + campaigns.length}
        {...focusProps('next')} onPress={() => select(next)} style={[design.line, design.touch, ring('next')]}>
        <Copy kind="label">{index + 1} / {campaigns.length}</Copy>
        <KomaIcon name="arrow" size={18} color={p.accentText} />
      </Pressable>
    </View>}
  </View>;
}
