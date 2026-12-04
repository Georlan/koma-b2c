import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { KomaTabBar } from '../KomaTabBar';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 16, left: 0 }),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: 'light' },
}));

jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (component: unknown) => component },
    useAnimatedProps: (get: () => object) => get(),
    useSharedValue: (init: number) => ({ value: init }),
    useAnimatedStyle: () => ({}),
    useReducedMotion: () => false,
    withSpring: (v: number) => v,
    withTiming: (v: number) => v,
  };
});

jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: View,
    Path: View,
  };
});

jest.mock('lucide-react-native', () => {
  const { View } = require('react-native');
  return {
    BookOpen: View,
    Compass: View,
    Home: View,
    ShoppingBag: View,
    User: View,
  };
});

function buildProps(activeIndex = 0): BottomTabBarProps {
  const routes = [
    { key: 'index-1', name: 'index', params: undefined },
    { key: 'explorar-1', name: 'explorar', params: undefined },
    { key: 'registrar-1', name: 'registrar', params: undefined },
    { key: 'pedidos-1', name: 'pedidos', params: undefined },
    { key: 'perfil-1', name: 'perfil', params: undefined },
  ];
  const titles: Record<string, string> = {
    index: 'Início',
    explorar: 'Explorar',
    registrar: 'Registrar',
    pedidos: 'Pedidos',
    perfil: 'Perfil',
  };

  return {
    state: {
      index: activeIndex,
      key: 'tab-state',
      routeNames: routes.map((r) => r.name),
      routes,
      stale: false,
      type: 'tab',
      history: [],
      preloadedRouteKeys: [],
    },
    descriptors: Object.fromEntries(
      routes.map((r) => [
        r.key,
        {
          options: { title: titles[r.name] },
          route: r,
          navigation: {} as never,
          render: () => null,
        },
      ]),
    ) as unknown as BottomTabBarProps['descriptors'],
    navigation: {
      emit: jest.fn(() => ({ defaultPrevented: false })),
      navigate: jest.fn(),
    } as unknown as BottomTabBarProps['navigation'],
    insets: { top: 0, right: 0, bottom: 16, left: 0 },
  };
}

describe('KomaTabBar', () => {
  it('renders all 5 approved tabs with correct selected state and navigates on press', async () => {
    const props = buildProps(0);
    await render(<KomaTabBar {...props} />);

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(5);
    expect(tabs[0].props.accessibilityState).toEqual({ selected: true });
    expect(tabs[1].props.accessibilityState).toEqual({ selected: false });
    expect(screen.getAllByTestId('komi-dock-indicator', { includeHiddenElements: true })).toHaveLength(1);

    await fireEvent.press(screen.getByLabelText('Explorar'));
    expect(props.navigation.navigate).toHaveBeenCalledWith('explorar');
  });
});
