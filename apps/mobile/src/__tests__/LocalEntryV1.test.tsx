import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState } from 'react-native';
import { ENTRY_V1_DEFAULTS, entryV1Timeline } from '@koma-b2c/domain/entry-v1';
import RootLayout from '../../app/_layout';
import LocalEntryV1 from '../components/LocalEntryV1';
import { getLocalOpeningVariant } from '../localOpeningPreviewRoute';

let mockPath = '/';
let mockQuery: Record<string, unknown> = {};
let mockReduced = false;
const mockMounts = jest.fn();
const originalState = AppState.currentState;
const originalGate = process.env.EXPO_PUBLIC_KOMI_ENTRY_V1_QA;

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
  useSafeAreaInsets: () => ({ top: 27, left: 0, right: 0, bottom: 24 }),
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View, createAnimatedComponent: (component: unknown) => component },
  Easing: { out: jest.fn(), quad: jest.fn() },
  useAnimatedStyle: (fn: () => unknown) => fn(),
  useReducedMotion: () => mockReduced,
  useSharedValue: (initial: number) => require('react').useRef({ value: initial }).current,
  withTiming: (value: number) => value,
}));

beforeEach(() => {
  jest.useFakeTimers();
  mockPath = '/';
  mockQuery = {};
  mockReduced = false;
  mockMounts.mockReset();
  AppState.currentState = 'active';
  process.env.EXPO_PUBLIC_KOMI_ENTRY_V1_QA = '1';
});
afterEach(() => {
  if (originalGate === undefined) delete process.env.EXPO_PUBLIC_KOMI_ENTRY_V1_QA;
  else process.env.EXPO_PUBLIC_KOMI_ENTRY_V1_QA = originalGate;
  AppState.currentState = originalState;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function element(id: string) { return screen.getByTestId(id, { includeHiddenElements: true }); }
async function load(frame: number) { await act(async () => { fireEvent(element(`local-entry-v1-frame-${frame}`), 'load'); }); }
async function advance(ms: number) { await act(async () => { jest.advanceTimersByTime(ms); }); }

test('não ativa sem flag, em links ambíguos, ou fora da Home', () => {
  expect(getLocalOpeningVariant('/', { abertura: 'v1' })).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'v1' }, true)).toBe('v1');
  expect(getLocalOpeningVariant('/qr', { abertura: 'v1' }, true)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'v1', qr: 'qa' }, true)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'v1', '#': 'destino' }, true)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: ['v1', 'v1'] }, true)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'mobile-v2' }, false)).toBe('mobile-v2');
});

test('preserva a Home montada e só a cobre após preparar a arte; termina sem repetir', async () => {
  const view = await render(<RootLayout />);
  await fireEvent.press(screen.getByText('Limoeiro do Norte'));
  mockQuery = { abertura: 'v1' };
  await view.rerender(<RootLayout />);
  expect(screen.getByText('Russas')).toBeTruthy();
  expect(element('local-entry-v1-preload')).toHaveProp('pointerEvents', 'none');
  for (let frame = 0; frame < 6; frame++) await load(frame);
  expect(element('local-entry-v1')).toBeTruthy();
  expect(element('local-entry-v1-frame-0')).toHaveStyle({ opacity: 1 });
  expect(screen.queryByText('Russas')).toBeNull();
  await advance(1300);
  expect(element('local-entry-v1-frame-5')).toHaveStyle({ opacity: 1 });
  await advance(entryV1Timeline(ENTRY_V1_DEFAULTS).totalMs - 1300);
  expect(screen.getByText('Russas')).toBeTruthy();
  expect(mockMounts).toHaveBeenCalledTimes(1);
  mockPath = '/perfil';
  await view.rerender(<RootLayout />);
  mockPath = '/';
  await view.rerender(<RootLayout />);
  expect(screen.queryByTestId('local-entry-v1', { includeHiddenElements: true })).toBeNull();
  expect(screen.queryByTestId('local-entry-v1-preload', { includeHiddenElements: true })).toBeNull();
});

test('usa o logo final sem animação se apenas o quadro estático carregar', async () => {
  const done = jest.fn();
  const show = jest.fn();
  await render(<LocalEntryV1 onDone={done} onShow={show} />);
  await load(5);
  await advance(250);
  expect(element('local-entry-v1-frame-5')).toHaveStyle({ opacity: 1 });
  expect(show).toHaveBeenCalledTimes(1);
  await advance(180);
  expect(done).toHaveBeenCalledTimes(1);
});

test('não deixa uma tela vazia se nem o logo carrega ou houver movimento reduzido', async () => {
  const done = jest.fn();
  const show = jest.fn();
  const view = await render(<LocalEntryV1 onDone={done} onShow={show} />);
  await advance(250);
  expect(done).toHaveBeenCalledTimes(1);
  expect(show).not.toHaveBeenCalled();
  await view.unmount();
  mockReduced = true;
  await render(<LocalEntryV1 onDone={done} onShow={show} />);
  expect(screen.queryByTestId('local-entry-v1-preload', { includeHiddenElements: true })).toBeNull();
  expect(done).toHaveBeenCalledTimes(2);
  expect(show).not.toHaveBeenCalled();
});

test('encerra no segundo plano sem reproduzir na volta', async () => {
  const state = jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: jest.fn() }));
  mockQuery = { abertura: 'v1' };
  await render(<RootLayout />);
  for (let frame = 0; frame < 6; frame++) await load(frame);
  const listen = state.mock.calls.at(-1)![1];
  await act(async () => { listen('background'); });
  expect(screen.queryByTestId('local-entry-v1', { includeHiddenElements: true })).toBeNull();
  await act(async () => { listen('active'); });
  expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
  expect(screen.queryByTestId('local-entry-v1', { includeHiddenElements: true })).toBeNull();
});
