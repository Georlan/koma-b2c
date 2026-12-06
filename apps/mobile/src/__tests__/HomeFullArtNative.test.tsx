import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { BUNDLED_HOME_CAMPAIGNS, EMPTY_HOME_CAMPAIGNS, type HomeCampaignManifest } from '@koma-b2c/domain/home-campaign-manifest';
import { HomeEditorialBanner } from '../components/HomeEditorialBanner';

jest.mock('react-native/Libraries/ReactNative/RendererProxy', () => ({ findNodeHandle: () => null }));
jest.mock('expo-router', () => ({ useFocusEffect: (effect: () => void) => require('react').useEffect(effect, [effect]) }));
jest.mock('react-native-gesture-handler', () => ({
  GestureDetector: ({ children }: { children: React.ReactNode }) => children,
  Gesture: { Pan: () => {
    const builder = Object.fromEntries(['enabled','maxPointers','activeOffsetX','failOffsetY','onBegin','onFinalize'].map(name => [name, () => builder]));
    return builder;
  } },
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View },
  cancelAnimation: jest.fn(), runOnJS: (fn: unknown) => fn, runOnUI: (fn: unknown) => fn,
  useAnimatedReaction: () => undefined, Easing: { linear: (value: number) => value },
  useAnimatedStyle: () => ({}), withTiming: (value: number) => value,
  useReducedMotion: () => false, useSharedValue: (value: unknown) => require('react').useRef({ value }).current,
}));
jest.mock('../components/NativeClubStrip', () => ({ openNativeClubPreview: jest.fn() }));
jest.mock('../components/KomaIcon', () => ({ KomaIcon: () => null }));

const manifest: HomeCampaignManifest = { schemaVersion: 1, campaigns: [{
  ...BUNDLED_HOME_CAMPAIGNS.campaigns[0], id: 'qa-feira', title: 'Feira de sabores', accessibleText: 'Feira de sabores. Arte demonstrativa.',
  demo: true, presentation: 'full-art', layers: { product: { local: 'fullDemo' } },
}] };

it('preserva a altura, a descrição e o destino da arte inteira sem montar as trilhas do template', async () => {
  const a11y = jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
  const onExplore = jest.fn();
  const props = { city: 'Limoeiro do Norte', categories: [], onExplore };
  try {
    const view = await render(<HomeEditorialBanner {...props} manifest={manifest} />);
    const current = () => screen.getByTestId('campaign-layout-territorio');
    expect(current()).toHaveStyle({ minHeight: 146 });
    expect(screen.getByRole('image', { name: 'Feira de sabores. Arte demonstrativa.' })).toBeOnTheScreen();
    expect(screen.queryByTestId('campaign-product', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByText('Demonstração')).toBeOnTheScreen();
    expect(screen.queryByTestId('campaign-time-fill')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Explorar restaurantes' }));
    expect(onExplore).toHaveBeenCalledWith({ occasion: undefined });
    await fireEvent(screen.getByTestId('campaign-full-art-image'), 'error');
    await fireEvent(screen.getByTestId('campaign-full-art-image'), 'error');
    expect(screen.getByRole('header', { name: 'Feira de sabores. Arte demonstrativa.' })).toBeOnTheScreen();
    expect(current()).toHaveStyle({ minHeight: 146 });
    await view.rerender(<HomeEditorialBanner {...props} manifest={EMPTY_HOME_CAMPAIGNS} />);
    expect(screen.queryByTestId('home-editorial-banner')).toBeNull();
  } finally { a11y.mockRestore(); }
});
