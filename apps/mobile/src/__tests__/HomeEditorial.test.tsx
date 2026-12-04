import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react-native';
import InicioScreen from '../../app/(tabs)/index';
import ExplorarScreen from '../../app/(tabs)/explorar';
import { PrototypeProvider } from '../PrototypeContext';

const mockNavigate = jest.fn();
const mockSetParams = jest.fn();
let mockMode: string | undefined;
jest.mock('expo-router', () => ({ Tabs: { Screen: () => null }, useRouter: () => ({ navigate: mockNavigate, setParams: mockSetParams }), useLocalSearchParams: () => ({ mode: mockMode }) }));
jest.mock('expo-font', () => ({ useFonts: () => [true] }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
}));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => true,
    useSharedValue: (value: unknown) => ({ value }),
    useAnimatedStyle: () => ({}),
    withTiming: (value: unknown) => value,
    FadeIn: { duration: () => ({ reduceMotion: () => undefined }) },
    ReduceMotion: { System: 0 },
  };
});
jest.mock('../components/KomaIcon', () => ({
  KomaIcon: () => null,
  komaCategoryIcon: require('@koma-b2c/design-tokens/icons').komaCategoryIcon,
}));
jest.mock('../components/KomaVitrine25d', () => ({ KomaVitrine25d: () => null }));
jest.mock('../components/KomaNativeEditorialArt', () => ({ KomaCatalogArt: () => null }));
jest.mock('../components/NativeLocalMenu', () => ({
  ...jest.requireActual('../components/NativeLocalMenu'),
  NativeLocalMenu: ({ selection }: { selection: { restaurant: { name: string } } | null }) => {
    const { Text } = require('react-native');
    return selection && <Text>{`Detalhe aberto: ${selection.restaurant.name}`}</Text>;
  },
}));

describe('Home editorial no Expo', () => {
  beforeEach(() => { mockNavigate.mockClear(); mockSetParams.mockClear(); mockMode = undefined; });

  it('abre Explorar e separa toque na loja do botão Quero Provar', async () => {
    await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
    const hero = within(screen.getByTestId('home-editorial-banner'));
    expect(hero.getByRole('header', { name: 'O melhor daqui.' })).toBeTruthy();
    await fireEvent.press(hero.getByRole('button', { name: 'Explorar os sabores da cidade' }));
    expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/explorar', params: { mode: 'pratos' } });
    await fireEvent.press(screen.getByRole('button', { name: /Remover Brasa do Vale Burger em Quero Provar/ }));
    expect(screen.getByRole('button', { name: /Salvar Brasa do Vale Burger em Quero Provar/ })).toBeTruthy();
    expect(screen.queryByText('Detalhe aberto: Brasa do Vale Burger')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /Ver cardápio de Brasa do Vale Burger/ }));
    expect(screen.getByText('Detalhe aberto: Brasa do Vale Burger')).toBeTruthy();
  });

  it('esconde vitrine durante busca e não anuncia catálogo em cidade vazia', async () => {
    await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
    const search = screen.getByLabelText('Buscar pratos ou restaurantes');
    await fireEvent.changeText(search, 'smash');
    expect(screen.queryByTestId('home-editorial-banner')).toBeNull();
    expect(screen.getByText('Restaurantes encontrados')).toBeTruthy();
    expect(screen.queryByText('Marmitaria Raiz')).toBeNull();
    expect(screen.getByText('Pratos encontrados')).toBeTruthy();
    await fireEvent.changeText(search, '');
    await fireEvent.press(screen.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Tabuleiro do Norte' }));
    expect(screen.queryByTestId('home-editorial-banner')).toBeNull();
    expect(screen.queryByText('Burgers')).toBeNull();
    expect(screen.getByText(/Nenhum restaurante encontrado/)).toBeTruthy();
  });

  it('mantém a cidade entre abas e abre restaurantes reais da vitrine de demonstração', async () => {
    mockMode = 'restaurantes';
    await render(<PrototypeProvider><InicioScreen /><ExplorarScreen /></PrototypeProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Russas' }));
    expect(within(screen.getByTestId('explore-local')).getByText('Russas')).toBeTruthy();
    expect(screen.queryByText('Brasa do Vale Burger')).toBeNull();
    const explore = within(screen.getByTestId('explore-local'));
    await fireEvent.press(explore.getByRole('button', { name: /Ver detalhes de Cantina do Sertão\. Só no guia/ }));
    expect(explore.getByText('Detalhe aberto: Cantina do Sertão')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Buscar no Explorar'), 'zz999');
    expect(screen.getByText('Nenhum restaurante encontrado nesta busca.')).toBeTruthy();
  });

  it('distingue Só no guia de Fechado e não oferece pedido para nenhum deles', async () => {
    await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Russas' }));
    expect(screen.getByRole('button', { name: /Cantina do Sertão\. Só no guia/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Cozinha da Praça\. Fechado/ })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Aceita pedidos agora' }));
    expect(screen.queryByText('Cantina do Sertão')).toBeNull();
    expect(screen.queryByText('Cozinha da Praça')).toBeNull();
    expect(screen.queryByTestId('home-editorial-banner')).toBeNull();
  });
  it('filtra coleções, guarda um prato e abre a ficha sem confundir com restaurantes salvos', async () => {
    await render(<PrototypeProvider><ExplorarScreen /></PrototypeProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Para beliscar' }));
    expect(screen.queryByRole('button', { name: 'Ver prato: Smash Duplo da Casa' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar prato: Fritas Rústicas com Páprica' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Salvos' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Ver prato: Fritas Rústicas com Páprica' }));
    expect(screen.getByText('Detalhe aberto: Brasa do Vale Burger')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Restaurantes' }));
    expect(mockSetParams).toHaveBeenCalledWith({ mode: 'restaurantes' });
  });

});
