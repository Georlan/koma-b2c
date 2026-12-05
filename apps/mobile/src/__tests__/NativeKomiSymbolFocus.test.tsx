import { AccessibilityInfo, AppState, type AppStateStatus } from 'react-native';
import { act, render } from '@testing-library/react-native';
import { cancelAnimation, withTiming } from 'react-native-reanimated';
import { isKomiSymbolInView, NativeKomiSymbol } from '../components/NativeKomiSymbol';

let mockReduced = false;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View },
  cancelAnimation: jest.fn(),
  Easing: { linear: (value: number) => value },
  useAnimatedStyle: () => ({}),
  useReducedMotion: () => mockReduced,
  useSharedValue: (initial: number) => require('react').useRef({ value: initial }).current,
  withTiming: jest.fn((value: number) => value),
}));

test('confirma aviso uma vez e não recomeça após segundo plano, ocultação ou redução', async () => {
  const read = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockRejectedValue(new Error('QA sem módulo do sistema'));
  const previousState = AppState.currentState;
  AppState.currentState = 'active';
  const listeners = new Set<(state: AppStateStatus) => void>();
  const event = jest.spyOn(AppState, 'addEventListener').mockImplementation((_kind, cb) => {
    const listener = cb as (state: AppStateStatus) => void;
    listeners.add(listener);
    return { remove: () => { listeners.delete(listener); } };
  });
  const glyph = (signal?: string, visible = true) =>
    <NativeKomiSymbol name="aviso" color="#A43B0A" signal={signal} visible={visible} />;
  try {
    const view = await render(glyph('restored-receipt'));
    expect(withTiming).not.toHaveBeenCalled();
    await view.rerender(glyph('confirmed-synthetic-receipt'));
    expect(withTiming).toHaveBeenCalledTimes(1);
    expect(withTiming).toHaveBeenLastCalledWith(1, expect.objectContaining({ duration: 410 }));
    await act(() => { listeners.forEach(fn => fn('background')); });
    expect(cancelAnimation).toHaveBeenCalled();
    await view.rerender(glyph(undefined, false));
    expect(listeners.size).toBe(0);
    await view.rerender(glyph('confirmed-synthetic-receipt'));
    expect(withTiming).toHaveBeenCalledTimes(1);

    mockReduced = true;
    await view.rerender(glyph('next-receipt'));
    expect(withTiming).toHaveBeenCalledTimes(1);
    mockReduced = false;
    await view.rerender(glyph('next-receipt'));
    expect(withTiming).toHaveBeenCalledTimes(1);
    await view.unmount();
  } finally {
    event.mockRestore();
    read.mockRestore();
    AppState.currentState = previousState;
    mockReduced = false;
  }
});


test('só arma um símbolo quando mais da metade cabe na caixa visível medida', () => {
  expect(isKomiSymbolInView(0, 600, 0, 0)).toBe(false);
  expect(isKomiSymbolInView(0, 600, 610, 40)).toBe(false);
  expect(isKomiSymbolInView(0, 600, 585, 40)).toBe(false);
  expect(isKomiSymbolInView(0, 600, 577, 40)).toBe(true);
  expect(isKomiSymbolInView(620, 1200, 550, 60)).toBe(false);
});


test('redução de movimento alterada no sistema interrompe a execução e compartilha um listener', async () => {
  const previousState = AppState.currentState;
  mockReduced = false;
  AppState.currentState = 'active';
  const pendingReads: Array<(value: boolean) => void> = [];
  const read = jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockImplementation(() =>
    new Promise(resolve => pendingReads.push(resolve)));
  let active = 0;
  let maxActive = 0;
  const remove = jest.fn(() => { active--; });
  let emit: (enabled: boolean) => void = () => {};
  const subscribe = (name: string, listener: (enabled: boolean) => void) => {
    expect(name).toBe('reduceMotionChanged');
    emit = listener;
    active++;
    maxActive = Math.max(maxActive, active);
    return { remove };
  };
  const subscriptions = jest.spyOn(AccessibilityInfo, 'addEventListener')
    .mockImplementation(subscribe as unknown as typeof AccessibilityInfo.addEventListener);
  const marks = (signal?: string) => <>
    <NativeKomiSymbol name="aviso" color="#A43B0A" signal={signal} />
    <NativeKomiSymbol name="busca" color="#A43B0A" />
  </>;
  try {
    jest.mocked(withTiming).mockClear();
    jest.mocked(cancelAnimation).mockClear();
    const view = await render(marks());
    expect(active).toBe(1);
    expect(maxActive).toBe(1);
    await view.rerender(marks('pedido-sintetico'));
    expect(withTiming).toHaveBeenCalledTimes(1);
    const before = jest.mocked(cancelAnimation).mock.calls.length;
    await act(() => emit(true));
    await act(async () => { pendingReads.forEach(resolve => resolve(false)); });
    expect(jest.mocked(cancelAnimation).mock.calls.length).toBeGreaterThan(before);
    await view.rerender(marks('segundo-pedido-sintetico'));
    expect(withTiming).toHaveBeenCalledTimes(1);
    await act(() => emit(false));
    expect(withTiming).toHaveBeenCalledTimes(1);
    await view.rerender(marks('terceiro-pedido-sintetico'));
    expect(withTiming).toHaveBeenCalledTimes(2);
    await view.unmount();
    expect(active).toBe(0);
  } finally {
    read.mockRestore();
    subscriptions.mockRestore();
    AppState.currentState = previousState;
  }
});
