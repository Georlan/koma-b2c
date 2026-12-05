import React from 'react';
import { AppState, Text, type AppStateStatus } from 'react-native';
import { act, render } from '@testing-library/react-native';
import { cancelAnimation, withRepeat } from 'react-native-reanimated';
import { NativeMotionGlyph } from '../components/NativeKomiMotion';

let mockReducedMotion = false;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View },
  cancelAnimation: jest.fn(),
  Easing: { linear: (value: number) => value },
  useAnimatedStyle: () => ({}),
  useReducedMotion: () => mockReducedMotion,
  useSharedValue: (initial: number) => require('react').useRef({ value: initial }).current,
  withRepeat: jest.fn((value: number) => value),
  withTiming: (value: number) => value,
}));

test('anima a comanda em loop apenas visível, em primeiro plano e sem redução', async () => {
  const oldState = AppState.currentState;
  AppState.currentState = 'active';
  const listeners = new Set<(state: AppStateStatus) => void>();
  const subscription = jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, callback) => {
    const listener = callback as (state: AppStateStatus) => void;
    listeners.add(listener);
    return { remove: () => { listeners.delete(listener); } };
  });
  const club = (visible: boolean) => <NativeMotionGlyph cue="clubInvite" signal={undefined} loop visible={visible}>
    <Text>Comanda</Text>
  </NativeMotionGlyph>;

  try {
    const glyph = await render(club(false));
    expect(withRepeat).not.toHaveBeenCalled();
    await glyph.rerender(club(true));
    expect(withRepeat).toHaveBeenCalledTimes(1);
    expect(withRepeat).toHaveBeenLastCalledWith(1, -1);
    await act(() => { listeners.forEach(listener => listener('background')); });
    expect(cancelAnimation).toHaveBeenCalled();
    expect(withRepeat).toHaveBeenCalledTimes(1);
    await act(() => { listeners.forEach(listener => listener('active')); });
    expect(withRepeat).toHaveBeenCalledTimes(2);
    await glyph.rerender(club(false));
    expect(listeners.size).toBe(0);
    expect(withRepeat).toHaveBeenCalledTimes(2);
    mockReducedMotion = true;
    await glyph.rerender(club(true));
    expect(withRepeat).toHaveBeenCalledTimes(2);
  } finally {
    subscription.mockRestore();
    AppState.currentState = oldState;
    mockReducedMotion = false;
  }
});
