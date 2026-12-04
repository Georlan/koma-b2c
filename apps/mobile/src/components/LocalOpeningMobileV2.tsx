import { useCallback, useEffect, useRef } from 'react';
import {
  AccessibilityInfo, AppState, BackHandler, Pressable, StyleSheet, Text, View,
  useColorScheme, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  cancelAnimation, Easing, runOnJS, useAnimatedProps, useDerivedValue,
  useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Ellipse, G, Image, Path, Rect, Text as SvgText } from 'react-native-svg';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KOMA_OPENING_V2 } from '@koma-b2c/design-tokens/local-opening-v2';
import {
  coverV2, getOpeningV2, MOBILE_MASCOT, OPENING_V2_MS, OPENING_V2_QUICK_MS, openingV2Clock,
} from '@koma-b2c/domain/prototype-local-opening-v2';

const MovingGroup = Animated.createAnimatedComponent(G<{ matrix?: number[] }>);
const MovingPath = Animated.createAnimatedComponent(Path);
const MovingEllipse = Animated.createAnimatedComponent(Ellipse);
const MovingRect = Animated.createAnimatedComponent(Rect);
const lightLogo = require('../../assets/brand/koma-wordmark-light.png');
const darkLogo = require('../../assets/brand/koma-wordmark-dark.png');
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
  const mascot = useAnimatedProps(() => {
    const { x, y, s, tilt, bodySquash } = scene.value;
    const angle = tilt * Math.PI / 180;
    const sy = s * bodySquash;
    return { matrix: [Math.cos(angle) * s, Math.sin(angle) * s, -Math.sin(angle) * sy, Math.cos(angle) * sy, x, y] };
  });
  const arm = useAnimatedProps(() => {
    const angle = scene.value.wave * Math.PI / 180;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return { matrix: [c, s, -s, c, 48 - 48 * c + 19 * s, 19 - 48 * s - 19 * c] };
  });
  const leftEye = useAnimatedProps(() => ({ ry: Math.max(.65, 5.15 * scene.value.blink) }));
  const rightEye = useAnimatedProps(() => ({ ry: Math.max(.65, 6 * scene.value.blink) }));
  const fold = useAnimatedProps(() => {
    const { fold: f, foldOpacity } = scene.value;
    const phase = 1 - f;
    const k = Math.min(width / 360, height / 680, 1.18);
    const angle = -24 * phase * Math.PI / 180;
    const fw = (126 + 111 * f) * k;
    const sx = fw / 237;
    const sy = k * (1 - phase * .71);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const pivot = fw * .8;
    return { opacity: foldOpacity, matrix: [
      c * sx, s * sx, -s * sy, c * sy,
      width / 2 - fw / 2 + phase * 40 * k + pivot * (1 - c),
      height * .478 + (66 - phase * 45) * k - pivot * s,
    ] };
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
    const scale = Math.min(width / 360, height / 680, 1.18);
    return {
      opacity: markOpacity * Math.max(0, 1 - (ms - Math.min(ms, 2030)) / 460),
      matrix: [scale, 0, 0, scale, markX, markY + markW * .235],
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
              <Path d="M0 8Q0 0 9 0H203L237 25V75Q237 82 229 82H9Q0 82 0 74Z" fill={p.fold} />
              <Path d="M203 0L237 25H209Q203 25 203 19Z" fill={p.mint} />
            </MovingGroup>
            {!quick && (
              <MovingGroup animatedProps={mascot} stroke={p.ink} strokeWidth={4.75} strokeLinecap="round" strokeLinejoin="round">
                <Path d={MOBILE_MASCOT.leftArm} fill="none" strokeWidth={5} />
                <Path d={MOBILE_MASCOT.body} fill={p.paper} />
                <Path d={MOBILE_MASCOT.fold} fill={p.mint} stroke="none" />
                <Path d={MOBILE_MASCOT.foldSeam} fill="none" strokeWidth={4.1} />
                <Path d={MOBILE_MASCOT.leftHand} fill={p.paper} strokeWidth={4.4} />
                <MovingGroup animatedProps={arm}>
                  <Path d={MOBILE_MASCOT.rightArm} fill="none" strokeWidth={5} />
                  <Path d={MOBILE_MASCOT.rightHand} fill={p.paper} strokeWidth={4.4} />
                </MovingGroup>
                <MovingEllipse cx={-18} cy={-7} rx={4.3} animatedProps={leftEye} fill={p.ink} stroke="none" />
                <MovingEllipse cx={22} cy={-7} rx={4.3} animatedProps={rightEye} fill={p.ink} stroke="none" />
                <Path d={MOBILE_MASCOT.mouth} fill="none" strokeWidth={3.55} />
                <Path d={MOBILE_MASCOT.lines} fill="none" stroke={p.mint} strokeWidth={4} />
              </MovingGroup>
            )}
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
            <SvgText x="0" y="0" textAnchor="middle" letterSpacing={3.3} fontSize={11}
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
