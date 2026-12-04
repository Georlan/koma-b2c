import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState, Linking } from 'react-native';
import RootLayout from '../../app/_layout';

let mockPath = '/';
let mockQuery: Record<string, unknown> = {};
let mockReduced = false;
const mockMounts = jest.fn();
const originalState = AppState.currentState;

jest.mock('expo-router', () => ({
  Stack: function StubStack() {
    const React = require('react');
    const { Pressable, Text } = require('react-native');
    const [city, setCity] = React.useState('Limoeiro do Norte');
    React.useEffect(() => { mockMounts(); }, []);
    return <Pressable onPress={() => setCity('Russas')}><Text>{city}</Text></Pressable>;
  },
  useGlobalSearchParams: () => mockQuery,
  usePathname: () => mockPath,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 37, left: 0, right: 0, bottom: 22 }),
}));
jest.mock('react-native-svg', () => {
  const { View } = require('react-native');
  const { PassThrough, Text } = { PassThrough: View, Text: require('react-native').Text };
  return { __esModule: true, default: View, ClipPath: PassThrough, Defs: PassThrough, Ellipse: PassThrough, G: PassThrough,
    Image: PassThrough, Path: PassThrough, Rect: PassThrough, Text };
});
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { createAnimatedComponent: (Component: unknown) => Component, View: require('react-native').View },
  cancelAnimation: jest.fn(),
  Easing: { linear: jest.fn() },
  runOnJS: (fn: () => void) => fn,
  useAnimatedReaction: jest.fn(),
  useAnimatedProps: (fn: () => unknown) => fn(),
  useAnimatedStyle: (fn: () => unknown) => fn(),
  useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
  useSharedValue: (initial: number) => require('react').useRef({ value: initial }).current,
  useReducedMotion: () => mockReduced,
  withTiming: (value: number) => value,
}));

beforeEach(() => {
  mockPath = '/';
  mockQuery = {};
  mockReduced = false;
  mockMounts.mockReset();
  AppState.currentState = 'active';
});
afterEach(() => { AppState.currentState = originalState; jest.restoreAllMocks(); });

test('pula desde o primeiro quadro sem remontar conteúdo ou perder estado', async () => {
  const view = await render(<RootLayout />);
  await fireEvent.press(screen.getByText('Limoeiro do Norte'));
  mockQuery = { abertura: 'mobile-v2' };
  await view.rerender(<RootLayout />);
  expect(screen.getByRole('button', { name: 'Pular abertura' })).toBeTruthy();
  expect(screen.queryByText('Russas')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Pular abertura' }));
  expect(screen.queryByRole('button', { name: 'Pular abertura' })).toBeNull();
  expect(screen.getByText('Russas')).toBeTruthy();
  expect(mockMounts).toHaveBeenCalledTimes(1);
});

test('não repete em troca de aba mas permite repetição por um novo link QA', async () => {
  const listener = jest.spyOn(Linking, 'addEventListener');
  mockQuery = { abertura: 'mobile-v2' };
  const view = await render(<RootLayout />);
  await fireEvent.press(screen.getByRole('button', { name: 'Pular abertura' }));
  mockPath = '/perfil';
  await view.rerender(<RootLayout />);
  mockPath = '/';
  await view.rerender(<RootLayout />);
  expect(screen.queryByTestId('local-opening-mobile-v2')).toBeNull();
  await act(async () => { listener.mock.calls.at(-1)![1]({ url: 'komalocal:///?abertura=mobile-v2' }); });
  expect(screen.getByTestId('local-opening-mobile-v2')).toBeTruthy();
});

test('não ativa por padrão, com parâmetro de QR, ou com redução de movimento', async () => {
  const view = await render(<RootLayout />);
  expect(screen.queryByTestId('local-opening-mobile-v2')).toBeNull();
  mockQuery = { abertura: 'mobile-v2', restaurant: 'catalogo' };
  await view.rerender(<RootLayout />);
  expect(screen.queryByTestId('local-opening-mobile-v2')).toBeNull();
  mockReduced = true;
  mockQuery = { abertura: 'mobile-v2' };
  await view.rerender(<RootLayout />);
  expect(screen.queryByTestId('local-opening-mobile-v2')).toBeNull();
  expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
});

test('interrompe no segundo plano e devolve a interface', async () => {
  const listener = jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: jest.fn() }));
  mockQuery = { abertura: 'mobile-v2' };
  await render(<RootLayout />);
  expect(screen.getByTestId('local-opening-mobile-v2')).toBeTruthy();
  await act(async () => { listener.mock.calls.at(-1)![1]('background'); });
  expect(screen.queryByTestId('local-opening-mobile-v2')).toBeNull();
  expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
});
