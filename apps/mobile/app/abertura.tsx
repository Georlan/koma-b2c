import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { AppState, Image, Pressable, StyleSheet, Text, View, useColorScheme, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { KOMA_LOCAL_OPENING } from '@koma-b2c/design-tokens/local-opening';
import { LOCAL_OPENING_MS, LOCAL_OPENING_TRACKS } from '@koma-b2c/domain/prototype-local-opening';
import { campaignPose } from '@koma-b2c/domain/prototype-home-campaign-motion';
import { KomandinhaLocal } from '../src/components/KomandinhaLocal';

function OpeningLayer({ name, clock, style, children }: {
  name: keyof typeof LOCAL_OPENING_TRACKS; clock: SharedValue<number>; style?: StyleProp<ViewStyle>; children?: ReactNode;
}) {
  const track = LOCAL_OPENING_TRACKS[name];
  const animated = useAnimatedStyle(() => {
    const [x, y, scale, rotation, opacity] = campaignPose(track, clock.value);
    return { opacity, transformOrigin: track.anchor, transform: [{ translateX: x }, { translateY: y }, { scale }, { rotate: `${rotation}deg` }] };
  }, [name]);
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

export default function OpeningPreview() {
  const router = useRouter();
  const dark = useColorScheme() === 'dark';
  const palette = KOMA_LOCAL_OPENING[dark ? 'dark' : 'light'];
  const reduceMotion = useReducedMotion();
  const clock = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) { router.replace('/'); return; }
    clock.value = withTiming(LOCAL_OPENING_MS, { duration: LOCAL_OPENING_MS, easing: Easing.linear });
    const timer = setTimeout(() => router.replace('/'), LOCAL_OPENING_MS);
    const foreground = AppState.addEventListener('change', (state) => { if (state !== 'active') router.replace('/'); });
    return () => { clearTimeout(timer); foreground.remove(); cancelAnimation(clock); };
  }, [clock, reduceMotion, router]);

  if (reduceMotion) return null;
  return (
    <View style={styles.cover} testID="local-opening-preview">
      <View style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
        <OpeningLayer name="scene" clock={clock} style={[StyleSheet.absoluteFill, { backgroundColor: palette.canvas }]}>
          <OpeningLayer name="field" clock={clock} style={[styles.field, { borderColor: palette.lip, backgroundColor: palette.field }]} />
          <OpeningLayer name="wordmark" clock={clock} style={styles.brand}>
            <Image accessible={false} resizeMode="contain" style={styles.wordmark}
              source={dark ? require('../assets/brand/koma-wordmark-dark.png') : require('../assets/brand/koma-wordmark-light.png')} />
            <Text style={[styles.local, { color: palette.text }]}>LOCAL</Text>
          </OpeningLayer>
          <OpeningLayer name="accent" clock={clock} style={styles.spark}>
            <Svg width={176} height={100} viewBox="0 0 176 100">
              <Path d="M19 36h10m-5-5v10M143 21h12m-6-6v12M155 64h6m-3-3v6" fill="none" stroke={palette.accent} strokeWidth={1.6} strokeLinecap="round" />
            </Svg>
          </OpeningLayer>
          <OpeningLayer name="mascot" clock={clock} style={styles.mascot}><KomandinhaLocal size={142} /></OpeningLayer>
        </OpeningLayer>
      </View>
      <Pressable accessibilityRole="button" onPress={() => router.replace('/')}
        style={[styles.skip, { backgroundColor: palette.field, borderColor: KOMA_LOCAL_OPENING.skip.border }]}>
        <Text style={{ fontSize: 12, fontWeight: '600', color: KOMA_LOCAL_OPENING.skip.foreground }}>Pular abertura</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { flex: 1, overflow: 'hidden', alignItems: 'center' },
  field: { position: 'absolute', top: '60%', left: 0, right: 0, bottom: 0, borderTopWidth: 2 },
  brand: { position: 'absolute', bottom: '49%', left: 0, right: 0, alignItems: 'center', gap: 1 },
  wordmark: { width: 154, height: 46 },
  local: { letterSpacing: 3.5, fontSize: 14, fontWeight: '700' },
  spark: { position: 'absolute', top: '53%', left: '50%', marginLeft: -88 },
  mascot: { position: 'absolute', top: '56%', left: '50%', width: 142, marginLeft: -71 },
  skip: { position: 'absolute', bottom: 26, minHeight: 44, minWidth: 44, paddingHorizontal: 14,
    borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
