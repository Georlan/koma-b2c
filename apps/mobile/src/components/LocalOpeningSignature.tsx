import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, AppState, BackHandler, Pressable, StyleSheet, Text, View,
  useColorScheme, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  cancelAnimation, Easing, runOnJS, useAnimatedProps, useAnimatedReaction, useAnimatedStyle,
  useDerivedValue, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Ellipse, G, Image, Path, Rect, Text as SvgText } from 'react-native-svg';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KOMA_SIGNATURE } from '@koma-b2c/design-tokens/local-opening-signature';
import {
  SIGNATURE_ART as art, SIGNATURE_MS, SIGNATURE_QUICK_MS, signatureClock, signatureFrame, signatureMouth,
} from '@koma-b2c/domain/prototype-local-opening-signature';

const MovingGroup = Animated.createAnimatedComponent(G<{ matrix?: number[] }>);
const MovingPath = Animated.createAnimatedComponent(Path);
const MovingRect = Animated.createAnimatedComponent(Rect);
const lightLogo = require('../../assets/brand/koma-wordmark-light.png');
const darkLogo = require('../../assets/brand/koma-wordmark-dark.png');
const logoWidth = 74;
const logoHeight = 23;

function around(angle: number, x: number, y: number) {
  'worklet';
  const radians = angle * Math.PI / 180;
  const s = Math.sin(radians);
  const c = Math.cos(radians);
  return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
}

/** The live navigator remains mounted. This temporary sibling never owns navigation. */
export default function LocalOpeningSignature({ onDone, quick }: { onDone: () => void; quick: boolean }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const theme = useColorScheme() === 'light' ? 'light' : 'dark';
  const p = KOMA_SIGNATURE[theme];
  const home = KOMA_TOKENS[theme];
  const reduced = useReducedMotion();
  const clock = useSharedValue(0);
  const completed = useRef(false);
  const [skipVisible, setSkipVisible] = useState(() => Boolean(signatureFrame(signatureClock(0, quick), width, height, 53, 56, logoWidth).skip));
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

    const duration = quick ? SIGNATURE_QUICK_MS : SIGNATURE_MS;
    clock.value = withTiming(duration, { duration, easing: Easing.linear }, (finished) => {
      if (finished) runOnJS(finish)();
    });
    const watchdog = setTimeout(finish, duration + 65);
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

  const anchorX = insets.left + Math.max(0, (width - insets.left - insets.right - 700) / 2) + 16 + logoWidth / 2;
  const anchorY = insets.top + 22;
  const frame = useDerivedValue(() => signatureFrame(signatureClock(clock.value, quick), width, height, anchorX, anchorY, logoWidth));
  const skip = useAnimatedStyle(() => ({ opacity: frame.value.skip }));
  useAnimatedReaction(() => Boolean(frame.value.skip), (value, before) => {
    if (before !== value) runOnJS(setSkipVisible)(value);
  });

  const cover = useAnimatedProps(() => ({ opacity: frame.value.cover }));
  const mascot = useAnimatedProps(() => {
    const { x, y, s, tilt, mascot: opacity } = frame.value;
    const angle = tilt * Math.PI / 180;
    const c = Math.cos(angle) * s;
    const z = Math.sin(angle) * s;
    return { opacity, matrix: [c, z, -z, c, x, y] };
  });
  const mascotClip = useAnimatedProps(() => ({ height: frame.value.mascotClip }));
  const rightArm = useAnimatedProps(() => ({ matrix: around(frame.value.arm, 49, 18) }));
  const leftArm = useAnimatedProps(() => ({ matrix: around(frame.value.lift, -45, 21) }));
  const gaze = useAnimatedProps(() => {
    const scale = Math.max(.1, frame.value.blink);
    return { matrix: [1, 0, 0, scale, frame.value.eyeX, -8 * (1 - scale)] };
  });
  const mouth = useAnimatedProps(() => ({ d: signatureMouth(frame.value.smile) }));

  const ticket = useAnimatedProps(() => {
    const { paperX, paperY, paperScale, paper } = frame.value;
    return { opacity: paper, matrix: [paperScale, 0, 0, paperScale, paperX, paperY] };
  });
  const mark = useAnimatedProps(() => {
    const { lockX, lockY, lockW, lockAlpha } = frame.value;
    const scale = lockW / logoWidth;
    return { opacity: lockAlpha, matrix: [scale, 0, 0, scale, lockX - lockW / 2, lockY - scale * logoHeight / 2] };
  });
  const markClip = useAnimatedProps(() => ({ width: logoWidth * frame.value.lockMask }));
  const label = useAnimatedProps(() => {
    const { lockX, lockY, lockW, localAlpha } = frame.value;
    return { opacity: localAlpha, matrix: [1, 0, 0, 1, lockX, lockY + lockW * .218] };
  });
  const headerMask = useAnimatedProps(() => ({
    opacity: frame.value.lockAlpha > 0 ? 1 : 0,
  }));

  if (reduced) return null;
  return (
    <View testID="local-opening-mobile-v2" style={styles.cover} accessibilityViewIsModal onAccessibilityEscape={finish}>
      <View style={StyleSheet.absoluteFill} importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden pointerEvents="none">
        <Svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
          <Defs>
            <ClipPath id="local-signature-lockup">
              <MovingRect x="0" y="0" height={logoHeight} animatedProps={markClip} />
            </ClipPath>
            <ClipPath id="local-signature-mascot">
              <MovingRect x="0" y="0" width={width} animatedProps={mascotClip} />
            </ClipPath>
          </Defs>
          <MovingGroup animatedProps={cover}>
            <Rect width={width} height={height} fill={p.bg} />
            {!quick && (
              <G clipPath="url(#local-signature-mascot)">
                <MovingGroup animatedProps={mascot} fill="none" stroke={p.ink}
                  strokeWidth={4.85} strokeLinecap="round" strokeLinejoin="round">
                  <MovingGroup animatedProps={leftArm}>
                    <Path d={art.leftArm} />
                    <Path d={art.leftHand} fill={p.paper} />
                  </MovingGroup>
                  <Path d={art.body} fill={p.paper} />
                  <Path d={art.fold} fill={p.mint} stroke="none" />
                  <Path d={art.seam} />
                  <G fill={p.coral} stroke="none" opacity={.92}>
                    <Ellipse cx={-27} cy={12} rx={6.8} ry={3.6} />
                    <Ellipse cx={32} cy={11} rx={6.3} ry={3.5} />
                  </G>
                  <MovingGroup animatedProps={gaze}>
                    <Path d={art.wink} strokeWidth={5.4} />
                    <Path d="M20 -14V-4" strokeWidth={6.2} />
                  </MovingGroup>
                  <MovingPath animatedProps={mouth} strokeWidth={5.6} />
                  <Path d={art.lines} stroke={p.mint} strokeWidth={4.9} />
                  <MovingGroup animatedProps={rightArm}>
                    <Path d={art.rightArm} />
                    <Path d={art.rightHand} fill={p.paper} />
                  </MovingGroup>
                </MovingGroup>
              </G>
            )}
            <MovingGroup animatedProps={ticket}>
              <Path d={art.ticket} fill={p.stock} />
              <Path d={art.ticketFold} fill={p.mint} />
              <Path d={art.ticketLine} fill="none" stroke={p.edge} strokeWidth={1} strokeDasharray="2 4" />
            </MovingGroup>
          </MovingGroup>
          <MovingGroup animatedProps={headerMask}>
            <Rect x={anchorX - logoWidth / 2} y={anchorY - logoHeight / 2}
              width={logoWidth} height={logoHeight} fill={home.page} />
          </MovingGroup>
          <MovingGroup animatedProps={mark}>
            <G clipPath="url(#local-signature-lockup)">
              <Image x="0" y="0" width={logoWidth} height={logoHeight} preserveAspectRatio="xMidYMid meet"
                href={theme === 'dark' ? darkLogo : lightLogo} />
            </G>
          </MovingGroup>
          <MovingGroup animatedProps={label}>
            <SvgText x="0" y="0" textAnchor="middle" letterSpacing={3.7} fontSize={11} fontWeight="750"
              fill={theme === 'dark' ? p.mint : p.ink}>LOCAL</SvgText>
          </MovingGroup>
        </Svg>
      </View>
      {skipVisible && (
        <Animated.View style={[styles.skipWrap, skip, { top: Math.max(insets.top, 12), right: Math.max(insets.right, 16) }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Pular abertura" onPress={finish}
            style={[styles.skip, { backgroundColor: p.skip }]}>
            <Text style={[styles.label, { color: p.skipInk }]}>Pular abertura</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFillObject, zIndex: 10, elevation: 10, alignItems: 'center', overflow: 'hidden' },
  skipWrap: { position: 'absolute' },
  skip: { paddingHorizontal: 17, minHeight: 44, minWidth: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 12, fontWeight: '700' },
});
