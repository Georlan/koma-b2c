import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, Text, View, useColorScheme } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KomaIcon, type KomaIconName } from './KomaIcon';

const TAB_ICONS: Record<string, KomaIconName> = {
  index: 'home',
  explorar: 'explore',
  registrar: 'journal',
  pedidos: 'orders',
  perfil: 'profile',
};

export function KomaTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const scheme = useColorScheme() === 'light' ? 'light' : 'dark';
  const palette = KOMA_TOKENS[scheme];
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [barWidth, setBarWidth] = useState(360);

  const tabCount = state.routes.length || 5;
  const tabWidth = barWidth / tabCount;
  const activeX = useSharedValue(state.index * tabWidth);

  useEffect(() => {
    const target = state.index * tabWidth;
    activeX.value = reducedMotion ? withTiming(target, { duration: 0 }) : withSpring(target, KOMA_TOKENS.motion.spring);
  }, [state.index, tabWidth, reducedMotion, activeX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: activeX.value }],
  }));

  function onLayout(e: LayoutChangeEvent) {
    if (e.nativeEvent.layout.width > 0) {
      setBarWidth(e.nativeEvent.layout.width);
    }
  }

  const barHeight = 64;
  const notchW = 84;
  const notchX = (tabWidth - notchW) / 2;

  return (
    <View
      onLayout={onLayout}
      style={{
        backgroundColor: palette.panel,
        paddingBottom: Math.max(insets.bottom, 8),
        borderTopWidth: 1,
        borderTopColor: palette.border,
      }}
    >
      {/* Indicador móvel com recorte de apoio */}
      <Animated.View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[
          {
            position: 'absolute',
            top: -18,
            left: 0,
            width: tabWidth,
            height: 44,
            alignItems: 'center',
          },
          indicatorStyle,
        ]}
      >
        <Svg width={notchW} height={24} viewBox="0 0 84 24" style={{ position: 'absolute', top: 18, left: notchX, zIndex: 1 }}>
          <Path d="M0,0 C18,0 22,22 42,22 C62,22 66,0 84,0 Z" fill={palette.page} />
        </Svg>
        <View
          style={{
            zIndex: 2,
            width: 46,
            height: 46,
            borderRadius: 23,
            backgroundColor: palette.actionBg,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 3,
            borderColor: palette.page,
          }}
        />
      </Animated.View>

      <View style={{ flexDirection: 'row', height: barHeight, alignItems: 'center' }}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = (options.title ?? route.name) as string;
          const isFocused = state.index === index;
          const icon = TAB_ICONS[route.name] ?? 'home';

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isFocused && !event.defaultPrevented) {
              if (process.env.EXPO_OS === 'ios' || process.env.EXPO_OS === 'android') {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
              }
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={label}
              onPress={onPress}
              style={{
                flex: 1,
                minHeight: 48,
                alignItems: 'center',
                justifyContent: 'center',
                paddingTop: isFocused ? 0 : 6,
              }}
            >
              <View style={{ transform: [{ translateY: isFocused ? -14 : 0 }] }}>
                <KomaIcon name={icon} size={20} color={isFocused ? palette.actionText : palette.textMuted} detailColor={isFocused ? palette.actionBg : palette.panel} />
              </View>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 11,
                  marginTop: isFocused ? -2 : 4,
                  fontWeight: isFocused ? '700' : '500',
                  color: isFocused ? palette.accentText : palette.textMuted,
                }}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
