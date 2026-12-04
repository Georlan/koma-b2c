import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, AppState, BackHandler, Pressable, StyleSheet, Text, View,
  useColorScheme, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  cancelAnimation, Easing, runOnJS, useAnimatedProps, useAnimatedReaction, useDerivedValue,
  useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, G, Image, Path, Rect, Text as SvgText } from 'react-native-svg';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KOMA_OPENING_V2 } from '@koma-b2c/design-tokens/local-opening-v2';
import {
  coverV2, getOpeningV2, OPENING_V2_MS, OPENING_V2_QUICK_MS, openingV2Clock,
} from '@koma-b2c/domain/prototype-local-opening-v2';

const MovingGroup = Animated.createAnimatedComponent(G<{ matrix?: number[] }>);
const MovingPath = Animated.createAnimatedComponent(Path);
const MovingSprite = Animated.createAnimatedComponent(Image);
const MovingRect = Animated.createAnimatedComponent(Rect);
const lightLogo = require('../../assets/brand/koma-wordmark-light.png');
const darkLogo = require('../../assets/brand/koma-wordmark-dark.png');
// Exact order of MOBILE_PIXELS. Metro @4x variants are nearest-neighbor expansions.
const sprites = [
  require('../../../web/public/brand/abertura/look1-00.png'),
  require('../../../web/public/brand/abertura/look1-01.png'),
  require('../../../web/public/brand/abertura/look1-02.png'),
  require('../../../web/public/brand/abertura/idle-02.png'),
  require('../../../web/public/brand/abertura/idle-00.png'),
  require('../../../web/public/brand/abertura/wave-00.png'),
  require('../../../web/public/brand/abertura/wave-01.png'),
  require('../../../web/public/brand/abertura/wave-02.png'),
  require('../../../web/public/brand/abertura/wave-03.png'),
] as const;
const logoUnit = 74;

/** Temporary sibling of the live navigator; the Home stays mounted and paints behind the receipt. */
export default function LocalOpeningMobileV2({ onDone, quick }: { onDone: () => void; quick: boolean }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const palette = KOMA_TOKENS[theme];
  const p = KOMA_OPENING_V2[theme];
  const reduced = useReducedMotion();
  const clock = useSharedValue(0);
  const completed = useRef(false);
  const finish = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    onDone();
  }, [onDone]);

  useEffect(() => {
    if (reduced || (AppState.currentState && AppState.currentState !== 'active')) {
      finish();
      return;
    }

    const duration = quick ? OPENING_V2_QUICK_MS : OPENING_V2_MS;
    clock.value = withTiming(duration, { duration, easing: Easing.linear }, (finished) => {
      if (finished) runOnJS(finish)();
    });
    // A delayed host or interrupted worklet must not trap the preview on top of the app.
    const watchdog = setTimeout(finish, duration + 80);
    const foreground = AppState.addEventListener('change', (state) => { if (state !== 'active') finish(); });
    const back = BackHandler.addEventListener('hardwareBackPress', () => { finish(); return true; });
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => { if (enabled) finish(); });
    return () => {
      clearTimeout(watchdog);
      cancelAnimation(clock);
      foreground.remove();
      back.remove();
      motion.remove();
    };
  }, [clock, finish, quick, reduced]);

  const anchorX = insets.left + Math.max(0, (width - insets.left - insets.right - 700) / 2) + 16 + logoUnit / 2;
  const anchorY = insets.top + 22;
  const scene = useDerivedValue(() => getOpeningV2(openingV2Clock(clock.value, quick), width, height, anchorX, anchorY, logoUnit));
  const curtain = useAnimatedProps(() => {
    const { coverY, coverCurl } = scene.value;
    return { d: coverV2(width, height, coverY, coverCurl) };
  });
  const [sprite, setSprite] = useState(0);
  useAnimatedReaction(() => scene.value.frame, (next, previous) => {
    if (next !== previous && !quick) runOnJS(setSprite)(next);
  }, [quick]);
  const mascot = useAnimatedProps(() => {
    const { x, y, s } = scene.value;
    return { x: Math.round(x-54*s), y: Math.round(y-56*s), width: 108*s, height: 112*s };
  });
  const fold = useAnimatedProps(() => {
    const { fold: f, foldOpacity, ticketX, ticketY } = scene.value;
    const phase = 1-f;
    const k = Math.min(Math.min(width,482)/360,height/650,1.20);
    return { opacity: foldOpacity, matrix: [k,0,0,k*(1-phase*.46),ticketX,ticketY-19*phase*k] };
  });
  const mark = useAnimatedProps(() => {
    const { markX, markY, markW, markOpacity } = scene.value;
    const scale = markW / logoUnit;
    return { opacity: markOpacity, matrix: [scale, 0, 0, scale, markX - markW / 2, markY - scale * 11.5] };
  });
  const markClip = useAnimatedProps(() => ({ width: logoUnit * scene.value.markReveal }));
  const label = useAnimatedProps(() => {
    const { markX, markY, markW, markOpacity } = scene.value;
    const ms = openingV2Clock(clock.value, quick);
    const scale = Math.min(Math.min(width,482)/360,height/650,1.20);
    return {
      opacity: markOpacity * Math.max(0, 1 - (ms - Math.min(ms, 1970)) / 345),
      matrix: [scale, 0, 0, scale, markX, markY + markW * .23],
    };
  });

  if (reduced) return null;
  return (
    <View testID="local-opening-mobile-v2" style={styles.cover} accessibilityViewIsModal onAccessibilityEscape={finish}>
      <View style={StyleSheet.absoluteFill} importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden pointerEvents="none">
        <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
          <Defs>
            <ClipPath id="local-v2-opening-curtain"><MovingPath animatedProps={curtain} /></ClipPath>
            <ClipPath id="local-v2-opening-lockup"><MovingRect x="0" y="-4" height={32} animatedProps={markClip} /></ClipPath>
          </Defs>
          <G clipPath="url(#local-v2-opening-curtain)">
            <Rect width={width} height={height} fill={palette.page} />
            <MovingGroup animatedProps={fold}>
              <Path d="M0 0H149L174 22V81L167 84L160 81L153 84L146 81L139 84L132 81L125 84L118 81L111 84L104 81L97 84L90 81L83 84L76 81L69 84L62 81L55 84L48 81L41 84L34 81L27 84L20 81L13 84L6 81L0 84Z" fill={p.fold} />
              <Path d="M149 0L174 22H149Z" fill={p.mint} />
              <Path d="M12 11H41" stroke={p.mint} strokeWidth={2} />
              <Path d="M12 75H162" stroke={p.mint} strokeWidth={1} strokeDasharray="2 4" />
            </MovingGroup>
            {!quick && <MovingSprite animatedProps={mascot} href={sprites[sprite]} />}
          </G>
          {/* Match the existing header surface under the travelling mark to avoid a double logo. */}
          <Rect x={anchorX - logoUnit / 2} y={anchorY - 11.5} width={logoUnit} height={23} fill={palette.page} />
          <MovingGroup animatedProps={mark}>
            <G clipPath="url(#local-v2-opening-lockup)">
              <Image x="0" y="0" width={logoUnit} height={23} preserveAspectRatio="xMidYMid meet"
                href={theme === 'dark' ? darkLogo : lightLogo} />
            </G>
          </MovingGroup>
          <MovingGroup animatedProps={label}>
            <SvgText x="0" y="0" textAnchor="middle" letterSpacing={3.3} fontSize={10}
              fontWeight="700" fill={theme === 'dark' ? p.mint : p.ink}>LOCAL</SvgText>
          </MovingGroup>
        </Svg>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Pular abertura" onPress={finish}
        style={[styles.skip, { top: Math.max(insets.top, 12), right: Math.max(insets.right, 16), backgroundColor: p.skip }]}>
        <Text style={[styles.label, { color: p.skipInk }]}>Pular abertura</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFillObject, zIndex: 10, elevation: 10, alignItems: 'center', overflow: 'hidden' },
  skip: { position: 'absolute', paddingHorizontal: 17, minHeight: 44, minWidth: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, fontWeight: '700' },
});
