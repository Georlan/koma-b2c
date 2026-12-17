import React from 'react';
import { AccessibilityInfo, Alert, AppState, StyleSheet } from 'react-native';
import { withTiming } from 'react-native-reanimated';
import { KOMI_SYMBOLS } from '@koma-b2c/design-tokens/komi-symbols';
import { KOMI_CAMPAIGN_INKS, KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import InicioScreen from '../../app/(tabs)/index';
import PerfilScreen from '../../app/(tabs)/perfil';
import ExplorarScreen from '../../app/(tabs)/explorar';
import { PrototypeProvider } from '../PrototypeContext';
import { HomeEditorialBanner } from '../components/HomeEditorialBanner';
import { BUNDLED_HOME_CAMPAIGNS, type HomeCampaignManifest } from '@koma-b2c/domain/home-campaign-manifest';
import { saveConsumerPreferences } from '../consumerPreferences';

jest.mock('../consumerPreferences', () => ({
  ...jest.requireActual('../consumerPreferences'),
  saveConsumerPreferences: jest.fn(() => true),
  restoreConsumerPreferences: jest.fn(() => null),
}));

// JS renderer unit tests don't have an OS accessibility tree.
jest.mock('react-native/Libraries/ReactNative/RendererProxy', () => ({ findNodeHandle: () => null }));
const mockNavigate = jest.fn();
let mockReduceMotion = true;
jest.mock('expo-router', () => ({ Tabs: { Screen: () => null }, useRouter: () => ({ navigate: mockNavigate }), useLocalSearchParams: () => ({}), useFocusEffect: (effect: () => void) => require('react').useEffect(effect, [effect]) }));
jest.mock('expo-font', () => ({ useFonts: () => [true] }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  const entry = { duration: () => entry, delay: () => entry, withInitialValues: () => entry, reduceMotion: () => undefined };
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => mockReduceMotion,
    useSharedValue: (value: unknown) => require('react').useRef({ value }).current,
    cancelAnimation: () => undefined,
    runOnJS: (callback: unknown) => callback,
    runOnUI: (callback: unknown) => callback,
    useAnimatedReaction: () => undefined,
    Easing: { linear: (value: number) => value },
    useAnimatedStyle: () => ({}),
    withTiming: jest.fn((value: unknown) => value),
    FadeIn: entry,
    FadeInUp: entry,
    ReduceMotion: { System: 0 },
    SlideInRight: { duration: () => undefined },
  };
});
// Drive the native handler's lifecycle in Jest; Android owns the actual scroll arbitration.
type PanOrigin = { absoluteX: number; absoluteY: number };
const mockPan = {
  enabled: true,
  begin: (_: PanOrigin) => {},
  finalize: (_: PanOrigin & { velocityX: number; translationX?: number }, _success: boolean) => {},
};
const panOrigin = { absoluteX: 150, absoluteY: 120 };
const mockFilterDrag = { end: (_event: { translationY: number; velocityY: number }, _success: boolean) => {} };
jest.mock('react-native-gesture-handler', () => ({
  GestureDetector: ({ children }: { children: React.ReactNode }) => children,
  GestureHandlerRootView: require('react-native').View,
  Gesture: { Pan: () => {
    let sheet = false;
    const builder = {
      withTestId(id: string) { sheet = id === 'native-guide-filters-drag'; return builder; },
      enabled(value: boolean) { mockPan.enabled = value; return builder; },
      maxPointers() { return builder; }, activeOffsetX() { return builder; }, failOffsetY() { return builder; },
      activeOffsetY() { return builder; }, failOffsetX() { return builder; },
      onStart() { return builder; }, onUpdate() { return builder; },
      onEnd(fn: typeof mockFilterDrag.end) { if (sheet) mockFilterDrag.end = fn; return builder; },
      onBegin(fn: typeof mockPan.begin) { mockPan.begin = fn; return builder; },
      onFinalize(fn: typeof mockPan.finalize) { if (!sheet) mockPan.finalize = fn; return builder; },
    };
    return builder;
  } },
}));
jest.mock('../components/KomaIcon', () => ({
  KomaIcon: () => null,
  komaCategoryIcon: require('@koma-b2c/design-tokens/icons').komaCategoryIcon,
}));
jest.mock('../components/KomaVitrine25d', () => ({ KomaVitrine25d: () => null }));
jest.mock('../components/KomaNativeEditorialArt', () => ({ KomaCatalogArt: () => null, KomaNativeEditorialArt: () => null }));
jest.mock('../components/NativeLocalMenu', () => ({
  ...jest.requireActual('../components/NativeLocalMenu'),
  NativeLocalMenu: ({ selection }: { selection: { restaurant: { name: string } } | null }) => {
    const { Text } = require('react-native');
    return selection && <Text>{`Detalhe aberto: ${selection.restaurant.name}`}</Text>;
  },
}));

async function selectDemoAddress(city: 'Russas' | 'Tabuleiro do Norte') {
  const number = city === 'Russas' ? 240 : 360;
  await fireEvent.changeText(screen.getByLabelText('Buscar por endereço'), `Rua Exemplo, ${number}, ${city}`);
  await fireEvent.press(screen.getByRole('button', { name: /^Buscar$/ }));
  await fireEvent.press(screen.getByRole('button', { name: new RegExp(`Rua Exemplo, ${number} · ${city}`) }));
}

describe('Home editorial no Expo', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
  });
  afterEach(() => jest.mocked(AccessibilityInfo.isScreenReaderEnabled).mockRestore());

  it('abre Explorar e separa toque na loja do botão Quero Provar', async () => {
    await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Ver todos os restaurantes' }));
    expect(mockNavigate).toHaveBeenCalledWith('/explorar');
    await fireEvent.press(screen.getByRole('button', { name: /Remover Brasa do Vale Burger em Quero Provar/ }));
    expect(screen.getByRole('button', { name: /Salvar Brasa do Vale Burger em Quero Provar/ })).toBeTruthy();
    expect(screen.queryByText('Detalhe aberto: Brasa do Vale Burger')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /Ver cardápio de Brasa do Vale Burger/ }));
    expect(screen.getByText('Detalhe aberto: Brasa do Vale Burger')).toBeTruthy();
  });

  it('esconde vitrine durante busca e não anuncia catálogo em cidade vazia', async () => {
    await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
    const search = screen.getByLabelText('Buscar restaurante');
    await fireEvent.changeText(search, 'smash');
    expect(screen.getByText('Brasa do Vale Burger')).toBeTruthy();
    await fireEvent.changeText(search, 'hamburguerias');
    expect(screen.getByText('Brasa do Vale Burger')).toBeTruthy();
    expect(screen.queryByTestId('home-editorial-banner')).toBeNull();
    expect(screen.getByText('Restaurantes encontrados')).toBeTruthy();
    expect(screen.queryByText('Marmitaria Raiz')).toBeNull();
    expect(screen.queryByText('Pratos encontrados')).toBeNull();
    expect(screen.queryByText('Smash Duplo da Casa')).toBeNull();
    await fireEvent.changeText(search, '');
    await fireEvent.press(screen.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }));
    await selectDemoAddress('Tabuleiro do Norte');
    expect(screen.queryByTestId('home-editorial-banner')).toBeNull();
    expect(screen.queryByText('Hamburguerias')).toBeNull();
    expect(screen.getByText('Ainda não chegamos a Tabuleiro do Norte')).toBeTruthy();
    expect(screen.getByTestId('komi-city-postmark', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Quero o KÔMI na minha cidade' })).toBeOnTheScreen();
  });

  it('mantém a cidade entre abas e abre restaurantes reais da vitrine de demonstração', async () => {
    await render(<PrototypeProvider><InicioScreen /><ExplorarScreen /></PrototypeProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }));
    await selectDemoAddress('Russas');
    expect(within(screen.getByTestId('explore-local')).getByText('Russas')).toBeTruthy();
    expect(screen.queryByText('Brasa do Vale Burger')).toBeNull();
    const explore = within(screen.getByTestId('explore-local'));
    await fireEvent.press(explore.getByRole('button', { name: /Ver detalhes de Cantina do Sertão\. No Guia\. Sem pedidos pelo app/ }));
    expect(explore.getByText('Detalhe aberto: Cantina do Sertão')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Buscar no Explorar'), 'zz999');
    expect(screen.getByText('Nenhum restaurante encontrado.')).toBeTruthy();
  });

  it('alterna a busca do Guia mantendo o termo e identifica um prato sem estoque', async () => {
    await render(<PrototypeProvider><ExplorarScreen /></PrototypeProvider>);
    expect(screen.getByTestId('guide-editorial-restaurants')).toBeOnTheScreen();
    const term = screen.getByLabelText('Buscar no Explorar');
    await fireEvent.changeText(term, ' PORCÂ   diA ');
    expect(screen.getByRole('button', { name: 'Restaurantes', selected: true })).toBeTruthy();
    expect(screen.getByTestId('guide-compact-restaurant-results')).toBeOnTheScreen();
    expect(screen.queryByTestId('guide-editorial-restaurants')).toBeNull();
    expect(screen.getByRole('button', { name: /Ver cardápio de Brasa do Vale Burger.*Entrega/ })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Pratos' }));
    expect(term).toHaveDisplayValue(' PORCÂ   diA ');
    expect(screen.getByText('Porção do dia')).toBeTruthy();
    expect(screen.getByText('Brasa do Vale Burger')).toBeTruthy();
    expect(screen.getByText('Indisponível')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Porção do dia\. Brasa do Vale Burger\. R\$\s*18,00\. Indisponível para pedido/ })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Quero Provar de restaurantes' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Restaurantes' }));
    expect(screen.queryByText('Porção do dia')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Limpar busca' }));
    expect(term).toHaveDisplayValue('');
    expect(screen.getByTestId('guide-editorial-restaurants')).toBeOnTheScreen();
  });

  it('oferece recuperação diferente para termo sem resultado e cidade sem catálogo', async () => {
    await render(<PrototypeProvider><InicioScreen /><ExplorarScreen /></PrototypeProvider>);
    const term = screen.getByLabelText('Buscar no Explorar');
    await fireEvent.changeText(term, 'zzzz999');
    const emptySearch = within(screen.getByTestId('guide-empty-search'));
    expect(emptySearch.getByRole('button', { name: 'Alterar termo' })).toBeOnTheScreen();
    await fireEvent.press(emptySearch.getByRole('button', { name: 'Voltar à descoberta' }));
    expect(term).toHaveDisplayValue('');
    expect(screen.getByTestId('guide-editorial-restaurants')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }));
    await selectDemoAddress('Tabuleiro do Norte');
    const emptyCatalog = within(screen.getByTestId('guide-empty-catalog'));
    expect(emptyCatalog.getByText('O guia desta cidade ainda está vazio.')).toBeOnTheScreen();
    expect(emptyCatalog.queryByRole('button', { name: 'Alterar termo' })).toBeNull();
    await fireEvent.press(emptyCatalog.getByRole('button', { name: 'Voltar ao Início' }));
    expect(mockNavigate).toHaveBeenLastCalledWith('/');
  });

  it('toca na categoria ativa da Home para desfazer sem deslocar campanha ou controles', async () => {
    await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
    const banner = screen.getByTestId('home-editorial-banner');
    await fireEvent.press(screen.getByRole('button', { name: 'Hamburguerias' }));
    expect(screen.getByRole('button', { name: 'Hamburguerias', selected: true })).toBeOnTheScreen();
    expect(screen.queryByText('Marmitaria Raiz')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Hamburguerias', selected: true }));
    expect(screen.getByRole('button', { name: 'Todas', selected: true })).toBeOnTheScreen();
    expect(screen.getAllByText('Marmitaria Raiz').length).toBeGreaterThan(0);
    expect(screen.getByTestId('home-editorial-banner')).toBe(banner);
  });

  it('aplica categorias e modalidades no Guia, preserva o termo ao mudar tipo e remove só o filtro tocado', async () => {
    await render(<PrototypeProvider><ExplorarScreen /></PrototypeProvider>);
    const search = screen.getByLabelText('Buscar no Explorar');
    await fireEvent.changeText(search, 'porcao');
    await fireEvent.press(screen.getByRole('button', { name: 'Filtros' }));
    const panel = within(screen.getByTestId('native-guide-filters-panel'));
    expect(panel.getByText('1 restaurante')).toBeOnTheScreen();
    expect(panel.getByRole('header', { name: 'Ordenação' })).toBeOnTheScreen();
    expect(panel.getByRole('header', { name: 'Categorias gastronômicas' })).toBeOnTheScreen();
    expect(panel.getByRole('header', { name: 'Disponibilidade' })).toBeOnTheScreen();
    expect(panel.getByRole('header', { name: 'Modalidades' })).toBeOnTheScreen();
    expect(panel.getByRole('header', { name: 'Coleções pessoais' })).toBeOnTheScreen();
    await fireEvent.press(panel.getByRole('checkbox', { name: 'Hamburguerias' }));
    await fireEvent.press(panel.getByRole('checkbox', { name: 'Entrega' }));
    expect(panel.getByText('1 restaurante')).toBeOnTheScreen();
    await fireEvent.press(panel.getByRole('button', { name: 'Aplicar filtros' }));
    expect(screen.getByRole('button', { name: 'Filtros, 2 ativos' })).toBeOnTheScreen();
    expect(search).toHaveDisplayValue('porcao');
    await fireEvent.press(screen.getByRole('button', { name: 'Pratos' }));
    expect(screen.getByText('Porção do dia')).toBeOnTheScreen();
    expect(screen.getByText('1 prato')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Remover filtro Entrega' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Filtros, 2 ativos' }));
    const appliedPanel = within(screen.getByTestId('native-guide-filters-panel'));
    expect(appliedPanel.getByText('As coleções filtram os restaurantes, não os pratos.')).toBeOnTheScreen();
    await fireEvent.press(appliedPanel.getByRole('button', { name: 'Remover filtro Entrega' }));
    expect(appliedPanel.queryByRole('button', { name: 'Remover filtro Entrega' })).toBeNull();
    expect(appliedPanel.getByRole('button', { name: 'Remover filtro Hamburguerias' })).toBeOnTheScreen();
    await fireEvent.press(appliedPanel.getByRole('button', { name: 'Cancelar filtros' }));
    expect(screen.getByRole('button', { name: 'Filtros, 2 ativos' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Filtros, 2 ativos' }));
    const confirmedPanel = within(screen.getByTestId('native-guide-filters-panel'));
    await fireEvent.press(confirmedPanel.getByRole('button', { name: 'Remover filtro Entrega' }));
    await fireEvent.press(confirmedPanel.getByRole('button', { name: 'Aplicar filtros' }));
    expect(screen.getByRole('button', { name: 'Filtros, 1 ativo' })).toBeOnTheScreen();
    expect(screen.getByText('Porção do dia')).toBeOnTheScreen();
  });

  it('troca galeria por linha compacta para um único restaurante no recorte sem exigir termo', async () => {
    await render(<PrototypeProvider><ExplorarScreen /></PrototypeProvider>);
    const gallery = within(screen.getByTestId('guide-editorial-restaurants'));
    const cardInk = StyleSheet.flatten(gallery.getAllByText('Aberto')[0].props.style).color;
    expect([KOMI_TOKENS.light.orderOpen, KOMI_TOKENS.dark.orderOpen]).toContain(cardInk);
    expect(screen.queryByTestId('guide-compact-restaurant-results')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Filtros' }));
    const sheet = within(screen.getByTestId('native-guide-filters-panel'));
    expect(sheet.getByRole('radio', { name: 'Aberto no momento' })).toBeOnTheScreen();
    expect(sheet.getByRole('radio', { name: 'Aceita pedidos agora' })).toBeOnTheScreen();
    expect(sheet.getByRole('radio', { name: 'Sem filtro pessoal' })).toBeOnTheScreen();
    await fireEvent.press(sheet.getByRole('checkbox', { name: 'Marmitarias' }));
    await fireEvent.press(sheet.getByRole('button', { name: 'Aplicar filtros' }));
    expect(screen.getByLabelText('Buscar no Explorar')).toHaveDisplayValue('');
    const compact = within(screen.getByTestId('guide-compact-restaurant-results'));
    expect(compact.getByText('Aberto')).toHaveStyle({ color: cardInk });
    expect(screen.getByRole('button', { name: /Ver cardápio de Marmitaria Raiz\. Aberto/ })).toBeOnTheScreen();
    expect(screen.queryByTestId('guide-editorial-restaurants')).toBeNull();
  });

  it('limpa apenas o rascunho e cancela por Back ou arrasto sem aplicar o painel', async () => {
    await render(<PrototypeProvider><ExplorarScreen /></PrototypeProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Aceita pedidos agora' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Filtros, 1 ativo' }));
    let panel = within(screen.getByTestId('native-guide-filters-panel'));
    expect(panel.getByRole('radio', { name: 'Aceita pedidos agora', checked: true })).toBeOnTheScreen();
    await fireEvent.press(panel.getByRole('button', { name: 'Limpar' }));
    expect(panel.getByRole('radio', { name: 'Todas as situações', checked: true })).toBeOnTheScreen();
    await fireEvent(screen.getByTestId('native-guide-filters-modal'), 'onRequestClose');
    expect(screen.queryByTestId('native-guide-filters-panel')).toBeNull();
    expect(screen.getByRole('button', { name: 'Aceita pedidos agora', selected: true })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Filtros, 1 ativo' }));
    panel = within(screen.getByTestId('native-guide-filters-panel'));
    await fireEvent.press(panel.getByRole('button', { name: 'Limpar' }));
    await act(() => mockFilterDrag.end({ translationY: 100, velocityY: 500 }, false));
    expect(screen.getByTestId('native-guide-filters-panel')).toBeOnTheScreen();
    await act(() => mockFilterDrag.end({ translationY: 100, velocityY: 500 }, true));
    expect(screen.queryByTestId('native-guide-filters-panel')).toBeNull();
    expect(screen.getByRole('button', { name: 'Filtros, 1 ativo' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Filtros, 1 ativo' }));
    panel = within(screen.getByTestId('native-guide-filters-panel'));
    await fireEvent.press(panel.getByRole('button', { name: 'Limpar' }));
    await fireEvent.press(panel.getByRole('button', { name: 'Aplicar filtros' }));
    expect(screen.getByRole('button', { name: 'Filtros' })).toBeOnTheScreen();
    expect(screen.queryByTestId('native-guide-draft-filters')).toBeNull();
  });

  it('distingue Só no guia de Fechado e não oferece pedido para nenhum deles', async () => {
    // A não parceira regional só é sugerida no almoço ou no jantar de Fortaleza.
    jest.useFakeTimers({ now: new Date('2026-12-16T15:00:00Z') });
    try {
      await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
      await fireEvent.press(screen.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }));
      await selectDemoAddress('Russas');
      expect(screen.getByRole('button', { name: /Cantina do Sertão\. No guia/ })).toBeTruthy();
      expect(screen.getByRole('button', { name: /Cozinha da Praça\. Fechado/ })).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: 'Abertos' }));
      expect(screen.queryByText('Cantina do Sertão')).toBeNull();
      expect(screen.queryByText('Cozinha da Praça')).toBeNull();
      expect(screen.getByTestId('home-editorial-banner')).toBeTruthy();
    } finally { jest.useRealTimers(); }
  });
  it('não recomenda a Cantina fora do horário editorial sem outro sinal', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-17T03:14:00Z') });
    try {
      await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
      await fireEvent.press(screen.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }));
      await selectDemoAddress('Russas');
      expect(screen.queryByRole('button', { name: /Cantina do Sertão/ })).toBeNull();
      expect(screen.getByRole('button', { name: /Cozinha da Praça\. Fechado/ })).toBeTruthy();
    } finally { jest.useRealTimers(); }
  });
  it('Guia e Perfil compartilham salvos e removem o mesmo restaurante', async () => {
    await render(<PrototypeProvider><ExplorarScreen /><PerfilScreen /></PrototypeProvider>);
    await fireEvent.press(screen.getByRole('button', { name: 'Salvar Marmitaria Raiz em Quero Provar' }));
    expect(screen.queryByText('Detalhe aberto: Marmitaria Raiz')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Quero Provar' }));
    expect(mockNavigate).toHaveBeenLastCalledWith({ pathname: '/perfil', params: { secao: 'quero-provar', origem: 'explorar' } });
    expect(screen.getByRole('header', { name: 'Quero Provar (2)' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Remover Marmitaria Raiz de Quero Provar' }));
    expect(screen.getByRole('header', { name: 'Quero Provar (1)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Salvar Marmitaria Raiz em Quero Provar' })).toBeTruthy();
  });

  it('confirma o marcador só após persistir salvar/remover e ignora falha na escrita', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const oldState = AppState.currentState;
    AppState.currentState = 'active';
    mockReduceMotion = false;
    const saveMs = KOMI_SYMBOLS.guardar.duration;
    const removeMs = KOMI_SYMBOLS.desmarcar.duration;
    const markerRuns = () => jest.mocked(withTiming).mock.calls.filter(([, options]) => options?.duration === saveMs || options?.duration === removeMs).map(([, options]) => options?.duration);
    const savedButton = () => screen.getByRole('button', { name: 'Remover Marmitaria Raiz em Quero Provar' });
    const unsavedButton = () => screen.getByRole('button', { name: 'Salvar Marmitaria Raiz em Quero Provar' });
    try {
      jest.mocked(withTiming).mockClear();
      await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
      expect(markerRuns()).toEqual([]);
      jest.mocked(saveConsumerPreferences).mockReturnValueOnce(false);
      await fireEvent.press(unsavedButton());
      expect(unsavedButton()).toBeOnTheScreen();
      expect(markerRuns()).toEqual([]);
      expect(alert).toHaveBeenCalledWith('Quero Provar', expect.stringContaining('Tente novamente'));

      await fireEvent.press(unsavedButton());
      expect(savedButton()).toBeOnTheScreen();
      expect(markerRuns()).toEqual([saveMs]);
      jest.mocked(saveConsumerPreferences).mockReturnValueOnce(false);
      await fireEvent.press(savedButton());
      expect(savedButton()).toBeOnTheScreen();
      expect(markerRuns()).toEqual([saveMs]);
      await fireEvent.press(savedButton());
      expect(unsavedButton()).toBeOnTheScreen();
      expect(markerRuns()).toEqual([saveMs, removeMs]);
    } finally { alert.mockRestore(); AppState.currentState = oldState; mockReduceMotion = true; }
  });

  it('abre a lista global do avatar sem alterar o filtro da Home', async () => {
    await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
    const avatar = screen.getByRole('button', { name: 'Abrir atalhos' });
    await fireEvent.press(avatar);
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar menu ao tocar fora', includeHiddenElements: true }));
    expect(screen.queryByText('Seus atalhos')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Retirada' }));
    await fireEvent.press(avatar);
    await fireEvent.press(screen.getByRole('button', { name: 'Quero Provar, restaurantes salvos' }));
    expect(screen.queryByText('Seus atalhos')).toBeNull();
    expect(mockNavigate).toHaveBeenLastCalledWith({ pathname: '/perfil', params: { secao: 'quero-provar', origem: 'inicio' } });
    expect(screen.getByRole('button', { name: 'Retirada', selected: true })).toBeTruthy();
    expect(within(screen.getByTestId('home-restaurant-list')).getByText('Marmitaria Raiz')).toBeTruthy();
  });

  it('desliza pelo texto ou arte do banner e deixa o toque simples no CTA', async () => {
    await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
    const banner = within(screen.getByTestId('home-editorial-banner'));
    const finish = (translationX: number, translationY: number, velocityX = 0, success = true) =>
      mockPan.finalize({ absoluteX: panOrigin.absoluteX + translationX, absoluteY: panOrigin.absoluteY + translationY,
        velocityX, translationX: translationX - Math.sign(translationX) * 20 }, success);
    expect(mockPan.enabled).toBe(true);
    expect(banner.queryByRole('button', { name: 'Pausar rotação' })).toBeNull();
    await act(() => { mockPan.begin(panOrigin); finish(-30, 5, -700); });
    expect(banner.getByRole('header', { name: 'Hambúrguer da semana' })).toBeTruthy();
    expect(mockNavigate).not.toHaveBeenCalled();
    await act(() => { mockPan.begin(panOrigin); finish(51, 48, 700, false); });
    await act(() => { mockPan.begin(panOrigin); finish(51, 3, 700, false); });
    expect(banner.getByRole('header', { name: 'Hambúrguer da semana' })).toBeTruthy();
    await act(() => { mockPan.begin(panOrigin); finish(68, 3); });
    expect(banner.getByRole('header', { name: 'Restaurantes em destaque' })).toBeTruthy();
    await fireEvent.press(banner.getByRole('button', { name: 'Explorar restaurantes' }));
    expect(mockNavigate).toHaveBeenCalledWith('/explorar');
  });

  it('gira após quatro segundos, reinicia o intervalo ao escolher um marcador e fica manual com leitor de tela', async () => {
    jest.useFakeTimers();
    mockReduceMotion = false;
    const oldState = AppState.currentState;
    AppState.currentState = 'active';
    const screenReader = jest.mocked(AccessibilityInfo.isScreenReaderEnabled);
    const props = { city: 'Limoeiro do Norte', categories: ['Hamburgueria'], hideClub: true, onExplore: jest.fn() };
    try {
      const view = await render(<HomeEditorialBanner {...props} />);
      const banner = within(screen.getByTestId('home-editorial-banner'));
      const advance = async (ms: number) => { await act(() => { jest.advanceTimersByTime(ms); }); };
      await advance(3500);
      expect(banner.getByRole('header', { name: 'Restaurantes em destaque' })).toBeTruthy();
      await advance(550);
      expect(banner.getByRole('header', { name: 'Hambúrguer da semana' })).toBeTruthy();
      expect(banner.getByTestId('campaign-time-fill')).toBeTruthy();
      expect(banner.queryByRole('button', { name: /Pausar|Retomar/ })).toBeNull();
      await view.rerender(<HomeEditorialBanner {...props} autoRotate={false} />);
      await advance(9_000);
      expect(banner.getByRole('header', { name: 'Hambúrguer da semana' })).toBeTruthy();
      await view.rerender(<HomeEditorialBanner {...props} autoRotate />);
      await advance(3000);
      await fireEvent.press(banner.getByRole('button', { name: '1 de 2: Restaurantes em destaque' }));
      await advance(3500);
      expect(banner.getByRole('header', { name: 'Restaurantes em destaque' })).toBeTruthy();
      await advance(550);
      expect(banner.getByRole('header', { name: 'Hambúrguer da semana' })).toBeTruthy();
      await view.unmount();

      screenReader.mockResolvedValue(true);
      await render(<HomeEditorialBanner {...props} />);
      await advance(12_000);
      expect(screen.queryByRole('button', { name: /Pausar rotação automática/ })).toBeNull();
      expect(screen.getByRole('header', { name: 'Restaurantes em destaque' })).toBeTruthy();
      await fireEvent.press(screen.getByRole('button', { name: '2 de 2: Hambúrguer da semana' }));
      expect(screen.getByRole('header', { name: 'Hambúrguer da semana' })).toBeTruthy();
    } finally {
      AppState.currentState = oldState;
      mockReduceMotion = true;
      jest.useRealTimers();
    }
  });

  it('prioriza um deslize sobre o timer e volta à rotação mesmo após cancelamento', async () => {
    jest.useFakeTimers();
    mockReduceMotion = false;
    const oldState = AppState.currentState;
    AppState.currentState = 'active';
    const props = { city: 'Limoeiro do Norte', categories: ['Hamburgueria'], hideClub: true, onExplore: jest.fn() };
    try {
      const view = await render(<HomeEditorialBanner {...props} />);
      const banner = within(screen.getByTestId('home-editorial-banner'));
      const advance = async (ms: number) => { await act(() => { jest.advanceTimersByTime(ms); }); };
      await advance(3980);
      // Native begins before React has committed the pause.
      await act(() => {
        mockPan.begin(panOrigin);
        jest.advanceTimersByTime(60);
      });
      expect(banner.getByRole('header', { name: 'Restaurantes em destaque' })).toBeTruthy();
      await act(() => { mockPan.finalize({ absoluteX: 78, absoluteY: 123, velocityX: -800 }, true); });
      expect(banner.getByRole('header', { name: 'Hambúrguer da semana' })).toBeTruthy();
      await advance(3980);
      await act(() => {
        mockPan.begin(panOrigin);
        jest.advanceTimersByTime(60);
        mockPan.finalize({ absoluteX: 152, absoluteY: 168, velocityX: 0 }, false);
      });
      await advance(3980);
      expect(banner.getByRole('header', { name: 'Hambúrguer da semana' })).toBeTruthy();
      await advance(50);
      expect(banner.getByRole('header', { name: 'Restaurantes em destaque' })).toBeTruthy();
      await view.rerender(<HomeEditorialBanner {...props} visible={false} />);
      await advance(8000);
      expect(mockPan.enabled).toBe(true);
      expect(banner.getByRole('header', { name: 'Restaurantes em destaque' })).toBeTruthy();
      await view.rerender(<HomeEditorialBanner {...props} blocked />);
      expect(mockPan.enabled).toBe(false);
      await view.unmount();
    } finally {
      AppState.currentState = oldState;
      mockReduceMotion = true;
      jest.useRealTimers();
    }
  });

  it.each([320, 360, 390, 430])('mantém as três campanhas distintas na largura %i dp sem alterar a altura', async viewport => {
    const width = viewport - 32;
    const onExplore = jest.fn();
    await render(<HomeEditorialBanner city="Limoeiro do Norte" categories={['Hamburgueria']} onExplore={onExplore} />);
    const root = screen.getByTestId('home-editorial-banner');
    await fireEvent(root, 'layout', { nativeEvent: { layout: { x: 16, y: 110, width, height: 146 } } });
    const minHeight = Math.min(172, Math.max(146, width * .44));
    const art = () => screen.getByTestId('campaign-product', { includeHiddenElements: true });
    const copy = () => screen.getByTestId('campaign-copy');
    expect(screen.getByTestId('campaign-layout-territorio')).toHaveStyle({ minHeight, backgroundColor: KOMI_CAMPAIGN_INKS.tiles.territorio.brand });
    expect(art()).toHaveStyle({ left: 0, width: '40%' });
    expect(copy()).toHaveStyle({ marginLeft: '41%', width: '59%' });
    expect(screen.getByRole('button', { name: 'Explorar restaurantes' })).toHaveStyle({ minHeight: 44 });

    await fireEvent.press(screen.getByRole('button', { name: '2 de 3: Hambúrguer da semana' }));
    expect(screen.getByTestId('campaign-layout-brasa')).toHaveStyle({ minHeight, backgroundColor: KOMI_CAMPAIGN_INKS.tiles.brasa.brand });
    expect(art()).toHaveStyle({ right: 0, width: '49%', overflow: 'visible' });
    expect(copy()).toHaveStyle({ width: '54%' });
    expect(screen.getByTestId('campaign-brasa-matte', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByText('Promoção local · Exemplo')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Ver hamburguerias' }));
    expect(onExplore).toHaveBeenCalledWith({ occasion: 'lanche' });

    await fireEvent.press(screen.getByRole('button', { name: '3 de 3: Clube KÔMI' }));
    expect(screen.getByTestId('campaign-layout-clube')).toHaveStyle({ minHeight, backgroundColor: KOMI_CAMPAIGN_INKS.tiles.clube.brand });
    expect(art()).toHaveStyle({ right: 0, width: '45%' });
    expect(copy()).toHaveStyle({ alignItems: 'center', width: '55%' });
    expect(screen.getByRole('header', { name: 'Clube KÔMI' })).toHaveStyle({ textAlign: 'center' });
    expect(screen.getByTestId('campaign-clube-seal', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.queryByTestId('campaign-time-fill')).toBeNull();
  });

  it('mantém campanha única sem gestos, indicadores, timer ou ação de pausa pública', async () => {
    await render(<HomeEditorialBanner city="Russas" categories={['Marmitaria']} onExplore={jest.fn()} hideClub />);
    expect(screen.getByRole('header', { name: 'Restaurantes em destaque' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /1 de 1|pausar|retomar/i })).toBeNull();
    expect(screen.queryByTestId('campaign-time-fill')).toBeNull();
    expect(mockPan.enabled).toBe(false);
  });

  it('rende manifesto sintético apenas na cidade e na vigência, sem confundir geometria e preset', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-24T09:00:00Z'));
    const onExplore = jest.fn();
    const manifest: HomeCampaignManifest = { schemaVersion: 1, campaigns: [{
      ...BUNDLED_HOME_CAMPAIGNS.campaigns[0], id: 'qa-natal', title: 'Natal à mesa',
      accessibleText: 'Natal à mesa', state: 'scheduled', kind: 'seasonal', demo: true, cities: ['Russas'],
      beginsAt: '2026-12-24T09:00:01Z', endsAt: '2026-12-24T09:00:02Z',
      template: 'brasa', motionPreset: 'clube', layers: { product: { local: 'coffee' } },
    }] };
    try {
      await render(<HomeEditorialBanner city="Russas" categories={[]} onExplore={onExplore} manifest={manifest} />);
      expect(screen.queryByTestId('home-editorial-banner')).toBeNull();
      await act(() => { jest.advanceTimersByTime(1_000); });
      expect(screen.getByRole('header', { name: 'Natal à mesa' })).toBeOnTheScreen();
      expect(screen.getByText('Demonstração')).toBeOnTheScreen();
      expect(screen.getByTestId('campaign-brasa-matte', { includeHiddenElements: true })).toBeOnTheScreen();
      await fireEvent.press(screen.getByRole('button', { name: 'Explorar restaurantes' }));
      expect(onExplore).toHaveBeenCalledWith({ occasion: undefined });
      await act(() => { jest.advanceTimersByTime(1_000); });
      expect(screen.queryByTestId('home-editorial-banner')).toBeNull();
    } finally { jest.useRealTimers(); }
  });

  it('separa a prévia do Clube das campanhas e mantém destinos válidos', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    try {
      await render(<PrototypeProvider><InicioScreen /></PrototypeProvider>);
      const banner = within(screen.getByTestId('home-editorial-banner'));
      expect(banner.getByRole('header', { name: 'Restaurantes em destaque' })).toBeTruthy();
      await fireEvent.press(banner.getByRole('button', { name: '2 de 2: Hambúrguer da semana' }));
      expect(banner.getByText('Promoção local · Exemplo')).toBeTruthy();
      await fireEvent.press(banner.getByRole('button', { name: 'Ver hamburguerias' }));
      expect(mockNavigate).toHaveBeenCalledWith('/explorar');
      expect(banner.queryByRole('button', { name: /Clube KÔMI/ })).toBeNull();
      await fireEvent.press(screen.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' }));
      expect(alert).toHaveBeenCalledWith('Clube KÔMI', expect.stringContaining('Sem contratação'), expect.any(Array), expect.any(Object));
    } finally {
      alert.mockRestore();
    }
  });

});
