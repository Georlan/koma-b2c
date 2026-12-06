import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState, Linking } from 'react-native';
import { ENTRY_V2_DURATION_MS, ENTRY_V2_LAYERS, entryV2At } from '@koma-b2c/domain/entry-v2';
import { ENTRY_V21_DEFAULTS, entryV21At, entryV21DurationMs } from '@koma-b2c/domain/entry-v21';
import RootLayout from '../../app/_layout';
import { canApplyWarmEntryV2, createNativeEntryInitialLinkReader, getLocalOpeningVariant, nativeEntryV2LinkVariant, readNativeEntryV2Link, rememberNativeEntryV2Link } from '../localOpeningPreviewRoute';
import { measureNativeEntryBrand, relativeEntryBrand } from '../nativeEntryV2Handoff';

let mockPath = '/';
let mockQuery: Record<string, unknown> = {};
let mockReduced = false;
let mockNativeInitial: string | null = null;
let mockMeasureReady = true;
const mockMounts = jest.fn();
const mockTiming = jest.fn();
const originalState = AppState.currentState;
const originalGate = process.env.EXPO_PUBLIC_KOMI_ENTRY_V2_QA;

jest.mock('expo-linking', () => ({ getLinkingURL: () => mockNativeInitial }));
jest.mock('expo-router', () => ({
  Stack: function StubStack() {
    const React = require('react');
    const { Pressable, Text, View } = require('react-native');
    const { useNativeEntryV2Handoff } = require('../nativeEntryV2Handoff');
    const handoff = useNativeEntryV2Handoff();
    const [city, setCity] = React.useState('Limoeiro do Norte');
    React.useEffect(() => { mockMounts(); }, []);
    return <View><View ref={handoff?.brand}><Text>KÔMI</Text></View><Pressable onPress={() => setCity('Russas')}><Text>{city}</Text></Pressable></View>;
  },
  useGlobalSearchParams: () => mockQuery,
  usePathname: () => mockPath,
}));
jest.mock('../nativeEntryV2Handoff', () => ({
  ...jest.requireActual('../nativeEntryV2Handoff'),
  measureNativeEntryBrand: jest.fn((_overlay, _brand, cb) => cb(mockMeasureReady ? { x: 16, y: 28, width: 80, height: 36.5 } : null)),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 27, left: 0, right: 0, bottom: 24 }),
}));
jest.mock('react-native-svg', () => {
  const View = require('react-native').View;
  return { __esModule: true, default: View, Defs: View, RadialGradient: View, Stop: View, Rect: View };
});
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View, createAnimatedComponent: (component: unknown) => component },
  cancelAnimation: jest.fn(),
  Easing: { linear: jest.fn(), out: jest.fn(), quad: jest.fn() },
  runOnJS: (fn: () => void) => fn,
  useAnimatedReaction: jest.fn(),
  useAnimatedStyle: (fn: () => unknown) => fn(),
  useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
  useReducedMotion: () => mockReduced,
  useSharedValue: (initial: number) => require('react').useRef({ value: initial }).current,
  withTiming: (value: number, config: { duration: number }, callback?: (completed: boolean) => void) => {
    mockTiming(value, config.duration);
    if (callback) setTimeout(() => callback(true), config.duration);
    return value;
  },
}));

beforeEach(() => {
  jest.useFakeTimers();
  mockPath = '/';
  mockQuery = {};
  rememberNativeEntryV2Link('other');
  mockReduced = false;
  mockNativeInitial = null;
  mockMeasureReady = true;
  mockMounts.mockReset();
  mockTiming.mockReset();
  jest.mocked(measureNativeEntryBrand).mockClear();
  AppState.currentState = 'active';
  process.env.EXPO_PUBLIC_KOMI_ENTRY_V2_QA = '1';
});
afterEach(() => {
  if (originalGate === undefined) delete process.env.EXPO_PUBLIC_KOMI_ENTRY_V2_QA;
  else process.env.EXPO_PUBLIC_KOMI_ENTRY_V2_QA = originalGate;
  AppState.currentState = originalState;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function element(id: string) { return screen.getByTestId(id, { includeHiddenElements: true }); }
async function load(id: string) { await act(async () => { fireEvent(element(id), 'load'); }); }
async function advance(ms: number) { await act(async () => { jest.advanceTimersByTime(ms); }); }

test('cobre a entrada fria explícita antes de o roteador entregar a query', async () => {
  mockNativeInitial = 'komalocal:///?abertura=v2.1';
  expect(mockQuery).toEqual({});
  await render(<RootLayout />);
  expect(element('local-entry-v2.1-prepare')).toBeTruthy();
  expect(screen.queryByText('Limoeiro do Norte')).toBeNull();
});

test('abre a V2.1 no lançamento normal e não repete ao voltar à Home', async () => {
  const original = process.env.EXPO_PUBLIC_KOMI_ENTRY_DEFAULT;
  process.env.EXPO_PUBLIC_KOMI_ENTRY_DEFAULT = '1';
  try {
    const ui = await render(<RootLayout />);
    expect(element('local-entry-v2.1-prepare')).toBeTruthy();
    await load('entry-v2-layer-spark');
    await advance(entryV21DurationMs(ENTRY_V21_DEFAULTS) + 110);
    expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
    mockPath = '/perfil';
    await ui.rerender(<RootLayout />);
    mockPath = '/';
    await ui.rerender(<RootLayout />);
    expect(screen.queryByTestId('local-entry-v2.1-prepare', { includeHiddenElements: true })).toBeNull();
    expect(mockMounts).toHaveBeenCalledTimes(1);
  } finally {
    process.env.EXPO_PUBLIC_KOMI_ENTRY_DEFAULT = original;
  }
});

test('um link de restaurante no lançamento nunca recebe a abertura padrão', async () => {
  const original = process.env.EXPO_PUBLIC_KOMI_ENTRY_DEFAULT;
  process.env.EXPO_PUBLIC_KOMI_ENTRY_DEFAULT = '1';
  mockNativeInitial = 'komalocal:///r/rest-01';
  try {
    await render(<RootLayout />);
    expect(screen.queryByTestId('local-entry-v2.1-prepare', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
  } finally {
    process.env.EXPO_PUBLIC_KOMI_ENTRY_DEFAULT = original;
  }
});

test('libera apenas V2 explicitamente habilitada e preserva as aberturas anteriores', () => {
  expect(getLocalOpeningVariant('/', { abertura: 'v2' })).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'v2' }, true, false)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'v2' }, false, true)).toBe('v2');
  expect(getLocalOpeningVariant('/qr', { abertura: 'v2' }, false, true)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'v2', restaurant: 'synthetic' }, false, true)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'v2', '#': 'x' }, false, true)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: ['v2', 'v2'] }, false, true)).toBeNull();
  expect(getLocalOpeningVariant('/', { abertura: 'v1' }, true, true)).toBe('v1');
  expect(getLocalOpeningVariant('/', { abertura: 'mobile-v2' }, false, true)).toBe('mobile-v2');
  expect(nativeEntryV2LinkVariant('komalocal:///?abertura=v2')).toBe('v2');
  expect(nativeEntryV2LinkVariant('komalocal:///?abertura=v2.1')).toBe('v2.1');
  expect(getLocalOpeningVariant('/', { abertura: 'v2.1' }, false, true)).toBe('v2.1');
  expect(getLocalOpeningVariant('/', { abertura: 'v2.1', qr: 'x' }, false, true)).toBeNull();
  expect(nativeEntryV2LinkVariant('komalocal:///?abertura=v2&qr=loja')).toBeNull();
  const warmQuery = { abertura: 'v2', pop: true, initial: true, path: '?abertura=v2' };
  expect(canApplyWarmEntryV2('/', warmQuery, 'v2')).toBe(true);
  expect(getLocalOpeningVariant('/', warmQuery, false, true)).toBeNull();
  expect(canApplyWarmEntryV2('/', { ...warmQuery, qr: 'loja' }, 'v2')).toBe(false);
});

test('preflight nativo aceita só a URL inicial exata, sem duplicar após ler', () => {
  const read = createNativeEntryInitialLinkReader();
  expect(read(() => 'komalocal:///?abertura=v2.1')).toBe('v2.1');
  expect(read(() => 'komalocal:///?abertura=v2.1')).toBeNull();
  expect(createNativeEntryInitialLinkReader()(() => 'komalocal:///?abertura=v2.1&qr=synthetic')).toBeNull();
  expect(createNativeEntryInitialLinkReader()(() => 'komalocal:///r/loja?abertura=v2.1')).toBeNull();
  expect(createNativeEntryInitialLinkReader()(() => { throw new Error('native unavailable'); })).toBeNull();
});

test('mede o lettering visível no mesmo espaço da abertura, sem usar âncora fora da janela', () => {
  const viewport = { x: 2, y: 24, width: 390, height: 820 };
  expect(relativeEntryBrand(viewport, { x: 18, y: 53, width: 80, height: 36.5 })).toEqual({ x: 16, y: 29, width: 80, height: 36.5 });
  expect(relativeEntryBrand(viewport, { x: 18, y: -30, width: 80, height: 36.5 })).toBeNull();
  expect(relativeEntryBrand(viewport, { x: 18, y: 53, width: 0, height: 36.5 })).toBeNull();
});

test('prepara sobre a Home viva, dispara um só relógio na centelha e mede o destino enquanto revela', async () => {
  mockMeasureReady = false;
  const ui = await render(<RootLayout />);
  await fireEvent.press(screen.getByText('Limoeiro do Norte'));
  mockQuery = { abertura: 'v2' };
  await ui.rerender(<RootLayout />);
  expect(element('local-entry-v2-prepare')).toBeTruthy();
  expect(screen.queryByText('Russas')).toBeNull();
  expect(measureNativeEntryBrand).toHaveBeenCalled();
  expect(jest.mocked(measureNativeEntryBrand).mock.calls[0].slice(0, 2)).not.toEqual([null, null]);

  await advance(700); // A cold renderer can take longer to decode than a warm one.
  expect(element('local-entry-v2-prepare')).toBeTruthy();
  await load('entry-v2-themed-lockup');
  expect(mockTiming).not.toHaveBeenCalled();
  await load('entry-v2-layer-spark');
  expect(element('local-entry-v2-motion')).toBeTruthy();
  const priorMeasures = jest.mocked(measureNativeEntryBrand).mock.calls.length;
  mockMeasureReady = true;
  await advance(75);
  expect(jest.mocked(measureNativeEntryBrand).mock.calls.length).toBeGreaterThan(priorMeasures);
  for (const id of ENTRY_V2_LAYERS.filter(id => id !== 'spark')) await load(`entry-v2-layer-${id}`);
  expect(mockTiming).toHaveBeenCalledTimes(1);
  expect(mockTiming).toHaveBeenCalledWith(ENTRY_V2_DURATION_MS, ENTRY_V2_DURATION_MS);
  await advance(ENTRY_V2_DURATION_MS);
  expect(screen.getByText('Russas')).toBeTruthy();
  expect(mockMounts).toHaveBeenCalledTimes(1);

  mockPath = '/perfil';
  await ui.rerender(<RootLayout />);
  mockPath = '/';
  await ui.rerender(<RootLayout />);
  expect(screen.queryByTestId('local-entry-v2-prepare', { includeHiddenElements: true })).toBeNull();
});

test('não segura a Home se a marca ainda não tiver posição e respeita movimento reduzido', async () => {
  mockMeasureReady = false;
  mockQuery = { abertura: 'v2' };
  const ui = await render(<RootLayout />);
  await advance(1080);
  expect(element('local-entry-v2-fallback')).toBeTruthy();
  expect(element('entry-v2-fallback-lockup')).toBeTruthy();
  await advance(400);
  expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
  expect(screen.queryByTestId('local-entry-v2-fallback', { includeHiddenElements: true })).toBeNull();
  await ui.unmount();

  mockReduced = true;
  mockTiming.mockReset();
  await render(<RootLayout />);
  expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
  expect(screen.queryByTestId('local-entry-v2-prepare', { includeHiddenElements: true })).toBeNull();
  expect(mockTiming).not.toHaveBeenCalled();
});

test('aceita metadados do roteador quente somente após URI nativa exata', async () => {
  const listener = jest.spyOn(Linking, 'addEventListener');
  mockQuery = { abertura: 'v2', pop: true, initial: true, path: '?abertura=v2' };
  await render(<RootLayout />);
  expect(screen.queryByTestId('local-entry-v2-prepare', { includeHiddenElements: true })).toBeNull();
  const receive = listener.mock.calls.at(-1)![1];
  await act(async () => { receive({ url: 'komalocal:///?abertura=v2&qr=x' }); });
  expect(screen.queryByTestId('local-entry-v2-prepare', { includeHiddenElements: true })).toBeNull();
  await act(async () => { receive({ url: 'komalocal:///?abertura=v2' }); });
  expect(element('local-entry-v2-prepare')).toBeTruthy();
});

test('preserva o evento QA curto durante o remount real do roteador, sem replay futuro', async () => {
  const link = 'komalocal:///?abertura=v2.1';
  const listener = jest.spyOn(Linking, 'addEventListener');
  const previous = await render(<RootLayout />);
  await act(async () => { listener.mock.calls.at(-1)![1]({ url: link }); });
  expect(screen.queryByTestId('local-entry-v2.1-prepare', { includeHiddenElements: true })).toBeNull();
  await previous.unmount();

  mockQuery = { abertura: 'v2.1', pop: true, initial: true, path: '?abertura=v2.1' };
  const next = await render(<RootLayout />);
  expect(element('local-entry-v2.1-prepare')).toBeTruthy();
  expect(readNativeEntryV2Link()).toBeNull();
  await next.unmount();

  rememberNativeEntryV2Link(link, Date.now() - 2000);
  await render(<RootLayout />);
  expect(screen.queryByTestId('local-entry-v2.1-prepare', { includeHiddenElements: true })).toBeNull();
});

test('encerra ao sair do aplicativo sem reproduzir automaticamente no retorno', async () => {
  const state = jest.spyOn(AppState, 'addEventListener').mockImplementation(() => ({ remove: jest.fn() }));
  mockQuery = { abertura: 'v2' };
  await render(<RootLayout />);
  for (const id of ENTRY_V2_LAYERS) await load(`entry-v2-layer-${id}`);
  await load('entry-v2-themed-lockup');
  expect(element('local-entry-v2-motion')).toBeTruthy();
  const listen = state.mock.calls.at(-1)![1];
  await act(async () => { listen('background'); });
  await act(async () => { listen('active'); });
  expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
  expect(screen.queryByTestId('local-entry-v2-motion', { includeHiddenElements: true })).toBeNull();
});

test('curvas compartilham poses contínuas entre antigos instantes de troca de imagem', () => {
  const a = entryV2At(701), b = entryV2At(702), c = entryV2At(703);
  expect(a.layers.face.y).not.toBe(b.layers.face.y);
  expect(b.layers.face.y).not.toBe(c.layers.face.y);
  expect(Math.abs(c.layers.face.y - a.layers.face.y)).toBeLessThan(.1);
  expect(entryV2At(1500).dock).toBeGreaterThan(0);
  expect(entryV2At(2000).handoff).toBe(1);
});

test('V2.1 usa a curva coberta e revela a Home mesmo se o logo real não estiver medido', async () => {
  mockQuery = { abertura: 'v2.1' };
  mockMeasureReady = false;
  await render(<RootLayout />);
  expect(element('local-entry-v2.1-prepare')).toBeTruthy();
  await load('entry-v2-layer-spark');
  expect(element('local-entry-v2.1-motion')).toBeTruthy();
  const duration = entryV21DurationMs(ENTRY_V21_DEFAULTS);
  expect(mockTiming).toHaveBeenCalledWith(duration, duration);
  expect(entryV21At(1600, ENTRY_V21_DEFAULTS, true)).toMatchObject({ reveal: 0, letterMix: 0 });
  expect(entryV21At(1800, ENTRY_V21_DEFAULTS, false).dock).toBe(0);
  await advance(duration);
  expect(screen.getByText('Limoeiro do Norte')).toBeTruthy();
  expect(mockMounts).toHaveBeenCalledTimes(1);
});
