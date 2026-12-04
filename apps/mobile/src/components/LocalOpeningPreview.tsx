import { useEffect, useState } from 'react';
import { AppState, Modal, Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import Animated, { cancelAnimation, Easing, runOnJS, useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, Image as SvgImage, Path, Rect, Text as SvgText } from 'react-native-svg';
import { KOMA_LOCAL_OPENING } from '@koma-b2c/design-tokens/local-opening';
import { LOCAL_OPENING_MS, openingFrame, ticketShape } from '@koma-b2c/domain/prototype-local-opening';

const MovingRect = Animated.createAnimatedComponent(Rect);
const MovingPath = Animated.createAnimatedComponent(Path);
const MovingImage = Animated.createAnimatedComponent(SvgImage);

// Same exact ordering as LOCAL_OPENING_FRAMES. Density alternatives retain identical source pixels.
const sprites = [
  require('../../../web/public/brand/abertura/idle-00.png'),
  require('../../../web/public/brand/abertura/look1-00.png'),
  require('../../../web/public/brand/abertura/look1-01.png'),
  require('../../../web/public/brand/abertura/look1-02.png'),
  require('../../../web/public/brand/abertura/jump-00.png'),
  require('../../../web/public/brand/abertura/jump-01.png'),
  require('../../../web/public/brand/abertura/jump-02.png'),
  require('../../../web/public/brand/abertura/jump-03.png'),
  require('../../../web/public/brand/abertura/jump-04.png'),
  require('../../../web/public/brand/abertura/work-00.png'),
  require('../../../web/public/brand/abertura/work-01.png'),
  require('../../../web/public/brand/abertura/work-02.png'),
  require('../../../web/public/brand/abertura/work-03.png'),
  require('../../../web/public/brand/abertura/work-04.png'),
  require('../../../web/public/brand/abertura/work-05.png'),
] as const;
const logo = require('../../assets/brand/koma-wordmark-light.png');

export default function LocalOpeningPreview({ onDone }: { onDone: () => void }) {
  const dark = useColorScheme() === 'dark';
  const p = KOMA_LOCAL_OPENING[dark ? 'dark' : 'light'];
  const reduced = useReducedMotion();
  const clock = useSharedValue(0);
  const [frameIndex, setFrameIndex] = useState(1);
  useAnimatedReaction(() => openingFrame(clock.value).frame, (next, previous) => {
    if (next !== previous) runOnJS(setFrameIndex)(next);
  });

  useEffect(() => {
    if (reduced || AppState.currentState === 'background') { onDone(); return; }
    clock.value = withTiming(LOCAL_OPENING_MS, { duration: LOCAL_OPENING_MS, easing: Easing.linear });
    const timer = setTimeout(onDone, LOCAL_OPENING_MS);
    const foreground = AppState.addEventListener('change', (state) => { if (state !== 'active') onDone(); });
    return () => { clearTimeout(timer); foreground.remove(); cancelAnimation(clock); };
  }, [clock, reduced, onDone]);

  const mascot = useAnimatedProps(() => {
    const f = openingFrame(clock.value);
    return { x: Math.round(f.x), y: Math.round(f.y), width: Math.round(f.w), height: Math.round(f.w*112/108) };
  });
  const paper = useAnimatedProps(() => ({ d: ticketShape(openingFrame(clock.value).paper) }));
  const initialPaper = useAnimatedProps(() => ({ height: 167*openingFrame(clock.value).paper+1 }));
  const print = useAnimatedProps(() => ({ width: 153*openingFrame(clock.value).print }));
  const press = useAnimatedProps(() => {
    const d = openingFrame(clock.value).press;
    return { x: 122+4*d, width: 15-4*d };
  });
  const pressCap = useAnimatedProps(() => {
    const d = openingFrame(clock.value).press;
    return { x: 123+4*d, width: 10-3*d, opacity: .45+.55*d };
  });
  const curtain = useAnimatedProps(() => {
    const y = 800*(1-openingFrame(clock.value).curtain);
    return { d: y <= 0 ? 'M0 0' : `M0 0H360V${y}L324 ${y+2}L286 ${y}L240 ${y+2}L196 ${y}L148 ${y+2}L100 ${y}L56 ${y+2}L0 ${y}Z` };
  });
  const skipStyle = useAnimatedStyle(() => ({ opacity: openingFrame(clock.value).curtain > 0 ? 0 : 1 }));

  if (reduced) return null;
  return (
    <Modal transparent presentationStyle="overFullScreen" animationType="none" visible onRequestClose={onDone}>
      <View style={styles.cover} testID="local-opening-preview">
        <View style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 360 800" preserveAspectRatio="xMidYMid slice">
            <Defs>
              <ClipPath id="staging-curtain"><MovingPath animatedProps={curtain} /></ClipPath>
              <ClipPath id="staging-paper"><MovingRect x="130" y="355" width="195" animatedProps={initialPaper} /></ClipPath>
              <ClipPath id="staging-brand"><MovingRect x="151" y="378" height="115" animatedProps={print} /></ClipPath>
            </Defs>
            <G clipPath="url(#staging-curtain)">
              <Rect width="360" height="800" fill={p.bg} />
              <Path d="M149 334h148l23 23v168h-20V365l-14-15H149Z" fill={p.pale} />
              <Path d="M133 495h13m-13 14h12" stroke={p.edge} strokeOpacity=".57" strokeWidth={1} />
              <MovingRect animatedProps={press} y="502" height="9" rx="3" fill={p.slot} />
              <MovingRect animatedProps={pressCap} y="503" height="4.5" rx="2.25" fill={p.mint} />
              <Path d="M144 349h160" stroke={p.mint} strokeOpacity=".6" strokeWidth={1} />
              <G clipPath="url(#staging-paper)">
                <MovingPath animatedProps={paper} fill={p.ink} opacity={.12} transform="translate(4 4)" />
                <MovingPath animatedProps={paper} fill={p.paper} />
                <G clipPath="url(#staging-brand)">
                  <SvgImage href={logo} x="154" y="394" width="146" height="43" preserveAspectRatio="xMidYMid meet" />
                  <SvgText x="227" y="452" textAnchor="middle" fill={p.ink} fontSize={11} fontWeight="700" letterSpacing={4}>LOCAL</SvgText>
                  <Path d="M158 478h137" stroke={p.edge} strokeWidth={1} strokeDasharray="3 4" />
                </G>
              </G>
              <Rect x="132" y="351" width="189" height="7" rx="3.5" fill={p.slot} />
              <Path d="M142 354.5h25" stroke={p.mint} strokeWidth={2} strokeLinecap="round" />
              <MovingImage href={sprites[frameIndex]} animatedProps={mascot} />
            </G>
          </Svg>
        </View>
        <Animated.View style={[styles.skipWrap, skipStyle]}>
          <Pressable accessibilityRole="button" onPress={onDone}
            style={[styles.skip, { backgroundColor: p.ink, borderColor: KOMA_LOCAL_OPENING.skip.border }]}>
            <Text style={styles.label}>Pular abertura</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  cover: { flex: 1, alignItems: 'center' },
  skipWrap: { position: 'absolute', bottom: 26 },
  skip: { minHeight: 44, minWidth: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, fontWeight: '600', color: KOMA_LOCAL_OPENING.skip.foreground },
});
