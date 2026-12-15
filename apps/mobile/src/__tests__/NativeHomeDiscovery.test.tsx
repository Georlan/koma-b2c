import React from 'react';
import { Dimensions } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { homeDiscover } from '@koma-b2c/domain/prototype-home-discovery';
import { NativeHomeDiscovery } from '../components/NativeHomeDiscovery';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { Text: require('react-native').Text },
  useReducedMotion: () => true,
}));
jest.mock('../components/KomaIcon', () => ({ KomaIcon: () => null }));
jest.mock('../components/NativeKomiSymbol', () => ({
  NativeKomiSymbol: () => null,
  useConfirmedSymbolFeedback: (handler: () => boolean | void) => ({ trigger: handler }),
}));

const fixture = homeDiscover(SYNTHETIC_RESTAURANTS, { city: 'Russas', minute: 720, exclude: [], preferences: [] })!;
const store = fixture.items[0].store;
const sizes = [320, 360, 390, 430];
const themes = ['light', 'dark'] as const;

for (const width of sizes) for (const theme of themes) {
  it(`exibe motivo, disponibilidade e acessos em ${width}dp (${theme})`, async () => {
    const original = Dimensions.get('window');
    const dimensions = jest.spyOn(Dimensions, 'get').mockReturnValue({ ...original, width, height: 844 });
    try {
      const open = jest.fn(), save = jest.fn();
      const props = { theme, title: fixture.title, city: 'Russas', collectionId: fixture.key, savedIds: [], scrollMemory: { current: new Map() }, onLayout: jest.fn(), onOpen: open, onSave: save };
      const view = await render(<NativeHomeDiscovery {...props} items={fixture.items} />);
      expect(screen.getByRole('header', { name: 'Para o almoço' })).toBeOnTheScreen();
      expect(screen.getByText('Ideia para o almoço')).toBeOnTheScreen();
      expect(screen.queryByRole('image')).toBeNull();
      await fireEvent.press(screen.getByRole('button', { name: `Ver ${store.name}. No guia · Não aceita pedidos pelo app` }));
      await fireEvent.press(screen.getByRole('button', { name: `Salvar ${store.name} em Quero Provar` }));
      expect(open).toHaveBeenCalledWith(store);
      expect(save).toHaveBeenCalledWith(store.id);
      await view.rerender(<NativeHomeDiscovery {...props} items={[]} />);
      expect(screen.queryByRole('header')).toBeNull();
    } finally { dimensions.mockRestore(); }
  });
}
