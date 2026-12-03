import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, Pressable, Text, View, useColorScheme } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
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
  const barHeight = 62;

  return (
    <View
      style={{
        backgroundColor: palette.panel,
        paddingBottom: Math.max(insets.bottom, 8),
        borderTopWidth: 1,
        borderTopColor: palette.border,
      }}
    >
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
                paddingTop: 2,
              }}
            >
              <View style={{ width: 46, height: 29, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: isFocused ? palette.accentSoft : 'transparent' }}>
                <KomaIcon name={icon} size={20} color={isFocused ? palette.accentText : palette.textMuted} detailColor={isFocused ? palette.accentSoft : palette.panel} />
              </View>
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 11,
                  marginTop: 3,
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
