import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, { useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { KOMI_EDITORIAL_TOKENS, KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { DOCK, dockContour, dockGlyphFrame, dockSpring } from '@koma-b2c/domain/prototype-dock-motion';
import { KomaIcon, type KomaIconName } from './KomaIcon';

const PATH = Animated.createAnimatedComponent(Path);
const ICONS: Record<string, KomaIconName> = {
  index: 'home', explorar: 'explore', registrar: 'journal', pedidos: 'orders', perfil: 'profile',
};
type Palette = (typeof KOMI_TOKENS)['light' | 'dark'];

function DockGlyph({ position, journey, step, icon, index, palette }: {
  position: SharedValue<number>; journey: SharedValue<{ source: number; target: number }>; step: number; icon: KomaIconName; index: number; palette: Palette;
}) {
  const lift = useAnimatedStyle(() => {
    const frame = dockGlyphFrame(index, position.value, journey.value.source, journey.value.target, step);
    return { transform: [{ translateY: -DOCK.rise * frame.lift }], opacity: frame.opacity };
  });
  const ink = useAnimatedStyle(() => ({
    opacity: Math.max(0, Math.min(1, (dockGlyphFrame(index, position.value, journey.value.source, journey.value.target, step).lift - .78) / .22)),
  }));
  const neutral = useAnimatedStyle(() => ({
    opacity: 1 - Math.max(0, Math.min(1, (dockGlyphFrame(index, position.value, journey.value.source, journey.value.target, step).lift - .78) / .22)),
  }));
  return <Animated.View accessible={false} pointerEvents="none" style={[styles.glyph, lift]}>
    <Animated.View style={[StyleSheet.absoluteFill, neutral]}><KomaIcon name={icon} size={22} treatment="outline" color={palette.textMuted} /></Animated.View>
    <Animated.View style={[StyleSheet.absoluteFill, ink]}><KomaIcon name={icon} size={22} treatment="outline" color={KOMI_EDITORIAL_TOKENS.ink} /></Animated.View>
  </Animated.View>;
}

export function KomaTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const palette = KOMI_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const viewport = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  const width = measured || viewport.width;
  const trackWidth = Math.min(width, 680), start = (width - trackWidth) / 2;
  const tabWidth = trackWidth / (state.routes.length || 5);
  const position = useSharedValue(state.index);
  const journey = useSharedValue({ source: state.index, target: state.index });

  useEffect(() => {
    journey.value = { source: journey.value.target, target: state.index };
    position.value = reduced ? state.index : withTiming(state.index, { duration: DOCK.duration, easing: dockSpring });
  }, [journey, position, reduced, state.index]);

  const cut = useAnimatedProps(() => ({ d: dockContour(width, start + (position.value + .5) * tabWidth) }));
  const plate = useAnimatedProps(() => ({
    d: `${dockContour(width, start + (position.value + .5) * tabWidth)}V${DOCK.row}H0Z`,
  }));
  const disc = useAnimatedStyle(() => ({
    transform: [{ translateX: start + (position.value + .5) * tabWidth - DOCK.size / 2 }],
  }));

  return <View onLayout={e => {
    if (e.nativeEvent.layout.width > 0) setMeasured(e.nativeEvent.layout.width);
  }} style={styles.root}>
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.plate}>
      <Svg width={width} height={DOCK.row}>
        <PATH animatedProps={plate} fill={palette.panel} />
        <PATH animatedProps={cut} fill="none" stroke={palette.border} />
      </Svg>
      <Animated.View testID="komi-dock-indicator" style={[styles.disc, { backgroundColor: KOMI_TOKENS.brand }, disc]} />
    </View>
    <View style={[styles.row, { width: trackWidth }]}>
      {state.routes.map((route, index) => {
        const label = descriptors[route.key]?.options.title ?? route.name;
        const selected = state.index === index;
        return <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected }}
          accessibilityLabel={label} hitSlop={selected ? { top: DOCK.rise } : undefined}
          style={({ pressed }) => [styles.tab, pressed && { opacity: .72 }]}
          onPress={() => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (selected || event.defaultPrevented) return;
            if (process.env.EXPO_OS === 'ios' || process.env.EXPO_OS === 'android') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            }
            navigation.navigate(route.name);
          }}>
          <DockGlyph position={position} journey={journey} step={tabWidth} icon={ICONS[route.name] ?? 'home'} index={index} palette={palette} />
          <Text numberOfLines={1} style={[styles.label, { color: selected ? palette.accentText : palette.textMuted }]}>{label}</Text>
        </Pressable>;
      })}
    </View>
    <View style={{ height: insets.bottom, backgroundColor: palette.panel }} />
  </View>;
}
const styles = StyleSheet.create({
  root: { overflow: 'visible' },
  plate: { ...StyleSheet.absoluteFillObject, height: DOCK.row },
  row: { height: DOCK.row, flexDirection: 'row', alignSelf: 'center', overflow: 'visible' },
  disc: { position: 'absolute', top: -DOCK.size / 2, width: DOCK.size, height: DOCK.size, borderRadius: DOCK.size / 2,
    shadowOffset: { width: 0, height: 3 }, shadowRadius: 5, shadowOpacity: .16, elevation: 3 },
  tab: { flex: 1, minHeight: 48, alignItems: 'center' },
  glyph: { position: 'absolute', top: 12, width: 22, height: 22 },
  label: { position: 'absolute', top: 42, fontSize: 11, lineHeight: 14, fontWeight: '600' },
});
