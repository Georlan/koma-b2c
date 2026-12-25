import React, { useState } from 'react';
import { AccessibilityInfo, Alert, AppState, Dimensions, Share, StyleSheet } from 'react-native';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { State } from 'react-native-gesture-handler';
import { withTiming } from 'react-native-reanimated';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { HOME_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import { type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { simulatePrototypeOrder, simulateProgress, PrototypeOrderError, type PrototypeOrderResult } from '@koma-b2c/api-client';
import { PrototypeProvider } from '../PrototypeContext';
import { Session } from '../renaissance/context';
import { Dock, Panels } from '../renaissance/shell';
import Home from '../../app/(tabs)/index';
import Explore from '../../app/(tabs)/explorar';
import Club from '../../app/(tabs)/clube';
import Diary from '../../app/(tabs)/registrar';
import Profile from '../../app/(tabs)/perfil';
import Orders from '../../app/(tabs)/pedidos';

const mockFiles = new Map<string, string>();
let mockStorageFailure = false;
let mockReduced = true;
let mockNavigate: (route: string) => void;
const previousState = AppState.currentState;
const mockPlayer = {
  muted: true,
  addListener: jest.fn(() => ({ remove: jest.fn() })),
  play: jest.fn(),
  pause: jest.fn(),
};
jest.mock('../renaissance/gate', () => ({ ...jest.requireActual('../renaissance/gate'), renaissanceQA: true }));
jest.mock('expo-file-system', () => ({
  Paths: { document: 'sandbox' },
  File: class {
    name: string;
    constructor(_path: string, name: string) { this.name = name; }
    get exists() { return mockFiles.has(this.name); }
    create() { mockFiles.set(this.name, ''); }
    write(value: string) {
      if (mockStorageFailure) throw new Error('Saturated storage');
      mockFiles.set(this.name, value);
    }
    textSync() { return mockFiles.get(this.name); }
    delete() { mockFiles.delete(this.name); }
  },
}));
jest.mock('expo-router', () => ({
  useRouter: () => ({ navigate: (route: string) => mockNavigate(route) }),
  useLocalSearchParams: () => ({}),
  useFocusEffect: (effect: () => void) => require('react').useEffect(effect, [effect]),
}));
jest.mock('expo-location', () => ({
  Accuracy: { High: 4 },
  getForegroundPermissionsAsync: jest.fn(async () => ({ granted:false })),
  getCurrentPositionAsync: jest.fn(),
}));
jest.mock('expo-font', () => ({ useFonts: () => [true] }));
jest.mock('expo-video', () => ({
  useVideoPlayer: (_source: unknown, configure: (player: unknown) => void) => {
    require('react').useState(() => configure(mockPlayer));
    return mockPlayer;
  },
  VideoView: require('react-native').View,
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: require('react-native').View,
  useSafeAreaInsets: () => ({ top: 34, bottom: 22, left: 0, right: 0 }),
}));
jest.mock('react-native-reanimated', () => {
  const { View, Text } = require('react-native');
  const entry = { duration: () => entry, delay: () => entry, withInitialValues: () => entry, reduceMotion: () => undefined };
  return {
    __esModule: true, default: { View, Text, createAnimatedComponent: (c: unknown) => c }, createAnimatedComponent: (c: unknown) => c, useReducedMotion: () => mockReduced,
    useSharedValue: (value: unknown) => require('react').useRef({ value }).current,
    cancelAnimation: jest.fn(), Easing: { linear: jest.fn(), bezier: jest.fn() }, runOnJS: (fn: unknown) => fn,
    useEvent: () => jest.fn(), useAnimatedStyle: () => ({}), withTiming: jest.fn((value: unknown) => value), withSequence: (...values: unknown[]) => values.at(-1), FadeIn: entry, FadeInUp: entry,
    ReduceMotion: { System: 0 },
  };
});
jest.mock('@koma-b2c/api-client', () => ({
  ...jest.requireActual('@koma-b2c/api-client'),
  simulatePrototypeOrder: jest.fn(), simulateProgress: jest.fn(),
}));
jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(async () => {}),
  ImpactFeedbackStyle: { Light: 'light' }, impactAsync: jest.fn(async () => {}),
  NotificationFeedbackType: { Success: 'success' }, notificationAsync: jest.fn(async () => {}),
}));

const routes = ['index', 'explorar', 'clube', 'registrar', 'perfil', 'pedidos'].map(name => ({ key: name, name }));
const pages = [Home, Explore, Club, Diary, Profile, Orders];

function Lab({ initial = 0, guideStudy=true }: { initial?: number; guideStudy?: boolean }) {
  const [index, setIndex] = useState(initial);
  const Screen = pages[index];
  mockNavigate = route => setIndex(routes.findIndex(tab => tab.name === (route.replace('/', '') || 'index')));
  const state = { index, routes } as BottomTabBarProps['state'];
  const navigation = { navigate: mockNavigate, emit: () => ({}) } as unknown as BottomTabBarProps['navigation'];
  return <PrototypeProvider><Session guideStudy={guideStudy}>
    <Screen />
    <Dock state={state} navigation={navigation} />
    <Panels />
  </Session></PrototypeProvider>;
}

const tap = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const tab = (name: string) => fireEvent.press(screen.getByRole('tab', { name }));
const fill = (name: string, value: string) => fireEvent.changeText(screen.getByLabelText(name), value);

beforeEach(() => {
  mockStorageFailure = false;
  mockReduced = true;
  mockFiles.clear();
  jest.mocked(Haptics.selectionAsync).mockClear();
  mockPlayer.play.mockClear();
  mockPlayer.pause.mockClear();
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
  AppState.currentState = 'active';
});
afterEach(() => {
  AppState.currentState = previousState;
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('a dock deixa Clube no centro e pedidos fora das cinco abas, inclusive sem cobertura', async () => {
  await render(<Lab />);
  expect(screen.getAllByRole('tab').map(button => button.props.accessibilityLabel))
    .toEqual(['Início', 'Explorar', 'Clube', 'Diário', 'Perfil']);
  await tap('Cidade, Limoeiro do Norte');
  await tap('Tabuleiro do Norte');
  expect(screen.getByText('Ainda não há restaurantes em Tabuleiro do Norte.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Trocar de cidade' })).toBeOnTheScreen();
  expect(screen.getByTestId('city-empty-mascot', { includeHiddenElements: true }).props.accessible).toBe(false);
  expect(screen.queryByTestId('home-catalog-tools')).toBeNull();
  expect(screen.queryByTestId('restaurant-posters')).toBeNull();
  await tab('Clube');
  expect(screen.getByText('Sem cobertura em Tabuleiro do Norte.')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /Assinar|Resgatar/ })).toBeNull();
  await tap('Ver condições previstas');
  expect(screen.getByText(/19,90 \/ mês/)).toBeOnTheScreen();
  await tap('Pedidos');
  expect(screen.getByText('Sacola vazia.')).toBeOnTheScreen();
  await tap('Explorar restaurantes');
  expect(screen.getByText('O Guia de Tabuleiro do Norte ainda não tem lugares cadastrados.')).toBeOnTheScreen();
});

test('o convite do Clube abre pelo CTA e continua dispensado após reabrir o perfil', async () => {
  const label = 'Benefícios do Clube';
  const app = await render(<Lab />);
  expect(screen.getByRole('button', { name: label })).toBeOnTheScreen();
  expect(screen.getByLabelText('Buscar restaurante ou cozinha')).toBeOnTheScreen();
  await tap(label);
  expect(screen.getByText('Clube KÔMI')).toBeOnTheScreen();
  await tab('Início');
  expect(screen.queryByRole('button', { name: label })).toBeNull();
  await app.unmount();
  await render(<Lab />);
  expect(screen.queryByRole('button', { name: label })).toBeNull();
  expect(screen.getByRole('button', { name: 'Marmitinha, abrir Clube KÔMI' })).toBeOnTheScreen();
});

test('a Marmitinha abre o Clube informativo sem convite em cidade descoberta', async () => {
  const label = 'Benefícios do Clube';
  await render(<Lab />);
  expect(screen.getByRole('button', { name: label })).toBeOnTheScreen();
  await tap('Cidade, Limoeiro do Norte');
  await tap('Tabuleiro do Norte');
  expect(screen.queryByRole('button', { name: label })).toBeNull();
  await tap('Marmitinha, abrir Clube KÔMI');
  expect(screen.getByText('Sem cobertura em Tabuleiro do Norte.')).toBeOnTheScreen();
  await tab('Início');
  await tap('Cidade, Tabuleiro do Norte');
  await tap('Limoeiro do Norte');
  expect(screen.getByRole('button', { name: label })).toBeOnTheScreen();
});

test('visita manual mantém rascunho em falha, preserva conquistas e não se torna avaliação verificada', async () => {
  const app = await render(<Lab initial={3} />);
  await tap('Registrar experiência');
  expect(screen.getByText(/Memória pessoal/)).toBeOnTheScreen();
  await fill('Nome do lugar', 'Café de teste');
  await fill('Prato (opcional)', 'Tapioca');
  await fill('Data da visita', '31/02/2026');
  await tap('Salvar experiência');
  expect(screen.getByText(/Confira o local e a data/)).toBeOnTheScreen();
  await fill('Data da visita', '10/12/2026');
  await tap('4');
  await tap('Sabores e lembranças');
  await tap('Doce');
  await tap('Cozinha regional');
  await fill('Impressões', 'Casquinha crocante.');
  mockStorageFailure = true;
  await tap('Salvar experiência');
  expect(Alert.alert).toHaveBeenCalledWith('Não foi possível salvar', expect.any(String));
  expect(screen.getByDisplayValue('Casquinha crocante.')).toBeOnTheScreen();
  mockStorageFailure = false;
  await tap('Salvar experiência');
  expect(screen.getByText('4/5 · Consumo não verificado')).toBeOnTheScreen();
  expect(screen.getByText('Tapioca')).toBeOnTheScreen();
  await app.unmount();
  await render(<Lab initial={3} />);
  expect(screen.getByText('Casquinha crocante.')).toBeOnTheScreen();
  await tap('Meu DNA');
  expect(screen.getByText('1 registro com sabores · mínimo de 3 para desenhar sua paleta.')).toBeOnTheScreen();
  await tap('Voltar');
  await tap('Insígnias');
  await tap('Da terra, conquistada');
  await tap('Destacar na vitrine');
  expect(screen.getByText('Vitrine · 1/3')).toBeOnTheScreen();
  await tap('Fechar tudo');
  expect(screen.queryByRole('button', { name: 'Excluir' })).toBeNull();
  await tap('Opções de Tapioca');
  await tap('Excluir');
  const dialog = jest.mocked(Alert.alert).mock.calls.at(-1);
  await act(() => { dialog?.[2]?.find(b => b.text === 'Excluir')?.onPress?.(); });
  expect(screen.queryByText('Tapioca')).toBeNull();
  await tap('Insígnias');
  expect(screen.getByRole('button', { name: 'Da terra, conquistada' })).toBeOnTheScreen();
});

test('controle de vídeo, intenção compartilhada e moderação local não alteram favoritos ou Diário', async () => {
  await render(<Lab initial={1} />);
  await tap('Vídeos');
  await fireEvent(screen.getByTestId('feed-viewport'), 'layout', { nativeEvent: { layout: { height: 384 } } });
  expect(screen.getByText('Duplo na chapa')).toBeOnTheScreen();
  expect(screen.queryByTestId('renaissance-player')).toBeNull();
  await tap('Reproduzir');
  expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  expect(mockPlayer.muted).toBe(true);
  await tap('Ativar som');
  expect(mockPlayer.muted).toBe(false);
  await tap('Pausar');
  expect(mockPlayer.pause).toHaveBeenCalled();
  await tap('Quero Provar');
  await tap(/Cozinha ilustrada/);
  expect(screen.queryByTestId('renaissance-player')).toBeNull();
  await tap('Seguir criador');
  await tap('Sinalizar vídeo');
  await tap('Sinalizar · Informação incorreta');
  expect(screen.getByText('Denúncia local · Informação incorreta')).toBeOnTheScreen();
  await tap('Bloquear criador');
  expect(screen.getByText('Cores do almoço')).toBeOnTheScreen();
  await tab('Perfil');
  await tap('Favoritos');
  expect(screen.getByText('Restaurantes favoritos')).toBeOnTheScreen();
  await tap('Quero Provar (1)');
  expect(screen.getByText('Brasa do Vale Burger')).toBeOnTheScreen();
  await tap('Voltar');
  await tap('Privacidade');
  expect(screen.getByText(/0 seguindo · 1 bloqueados/)).toBeOnTheScreen();
  await tap('Desbloquear Cozinha ilustrada');
  await tap('Voltar');
  await tab('Diário');
  expect(screen.getByText('Privado · 0 registros')).toBeOnTheScreen();
});

test('mapa filtra salvos e coleções locais permanecem separadas da lista Quero Provar', async () => {
  await render(<Lab initial={1} />);
  await tap('Mapa da cidade');
  await tap('Salvos');
  expect(screen.getByText('Nenhum local com posição neste recorte.')).toBeOnTheScreen();
  await tap('Todos');
  await tap('Selecionar Marmitaria Raiz');
  await tap('Salvar Marmitaria Raiz em Quero Provar');
  await tap('Salvos');
  expect(screen.getByText('Marmitaria Raiz')).toBeOnTheScreen();
  await tab('Coleções');
  await tap('Nova coleção');
  await fill('Nome da coleção', 'Fim de semana');
  await tab('Guia');
  await tap('Coleções');
  expect(screen.getByDisplayValue('Fim de semana')).toBeOnTheScreen();
  expect([...mockFiles.values()].some(raw => raw.includes('Fim de semana'))).toBe(false);
  await tap('Criar coleção');
  await tap('Brasa do Vale Burger');
  await tab('Perfil');
  await tap('Quero Provar (1)');
  expect(screen.getByText('Marmitaria Raiz')).toBeOnTheScreen();
  expect(screen.queryByText('Brasa do Vale Burger')).toBeNull();
});

test('cardápio exige configuração e a sacola só chama a API local de simulação', async () => {
  jest.mocked(simulatePrototypeOrder).mockRejectedValueOnce(new Error('Laboratório desconectado'));
  await render(<Lab />);
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  await tap('Avaliações');
  expect(screen.getByText(/catálogo sintético/)).toBeOnTheScreen();
  await tap('Cardápio');
  await tap(/Smash Duplo da Casa.*Ver detalhes/);
  expect(screen.getByRole('button', { name: /Adicionar à sacola/ })).toBeDisabled();
  await fireEvent.press(screen.getByRole('radio', { name: /Duplo 180g/ }));
  await tap(/Adicionar à sacola/);
  await waitFor(() => expect(screen.getByRole('button', { name: /Ver sacola/ })).toBeOnTheScreen());
  await tap(/Ver sacola/);
  await tap('Retirada');
  await tap(/Finalizar pedido/);
  expect(simulatePrototypeOrder).toHaveBeenCalledWith('http://127.0.0.1:8000', expect.objectContaining({
    restaurant_id: 'rest-01', fulfillment_modality: 'retirada', expected_total_cents: 3000,
  }), expect.any(String));
  expect(screen.getByText(/A simulação está indisponível/)).toBeOnTheScreen();
  expect(screen.getByText(/1× Smash Duplo/)).toBeOnTheScreen();
});

test('isola visitante, criação, saída e retorno ao perfil local, sem apagar outro escopo', async () => {
  await render(<Lab initial={4} />);
  await tab('Início');
  await tap('Salvar Brasa do Vale Burger em Quero Provar');
  await tab('Perfil');
  await tap('Criar perfil local');
  await fill('Identificador local', '../cafe');
  await fill('Apelido', 'Café de teste');
  expect(screen.getByRole('button', { name: 'Salvar perfil' })).toBeDisabled();
  await fill('Identificador local', 'cafe');
  await tap('Salvar perfil');
  expect(screen.getByText('Café de teste')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Quero Provar (0)' })).toBeOnTheScreen();
  await tab('Início');
  await tap('Salvar Marmitaria Raiz em Quero Provar');
  await tab('Perfil');
  await tap('Sair do perfil');
  const dialog = jest.mocked(Alert.alert).mock.calls.at(-1);
  await act(() => { dialog?.[2]?.find(b => b.text === 'Sair')?.onPress?.(); });
  expect(screen.queryByText('Café de teste')).toBeNull();
  await tap('Quero Provar (1)');
  expect(screen.getByText('Brasa do Vale Burger')).toBeOnTheScreen();
  expect(screen.queryByText('Marmitaria Raiz')).toBeNull();
  await tap('Voltar');
  await tap('Entrar em perfil local');
  await fill('Identificador local', 'cafe');
  await tap('Entrar');
  await tap('Quero Provar (1)');
  expect(screen.getByText('Marmitaria Raiz')).toBeOnTheScreen();
  expect(screen.queryByText('Brasa do Vale Burger')).toBeNull();
  await tap('Voltar');
  await tap('Privacidade');
  await tap('Apagar demonstração');
  const deletion = jest.mocked(Alert.alert).mock.calls.at(-1);
  await act(() => { deletion?.[2]?.find(b => b.text === 'Apagar')?.onPress?.(); });
  expect([...mockFiles.keys()].every(file => file.startsWith('komi-renaissance-qa-v1-visitor-'))).toBe(true);
  await tab('Perfil');
  await tap('Quero Provar (1)');
  expect(screen.getByText('Brasa do Vale Burger')).toBeOnTheScreen();
});

test('sacola desfaz remoção local da última linha sem criar pedido', async () => {
  jest.mocked(simulatePrototypeOrder).mockClear();
  await render(<Lab />);
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  await tap(/Smash Duplo da Casa.*Ver detalhes/);
  await fireEvent.press(screen.getByRole('radio', { name: /Duplo 180g/ }));
  await tap(/Adicionar à sacola/);
  await tap(/Ver sacola/);
  expect(screen.getByText('Pedido para')).toBeOnTheScreen();
  await tap('Remover Smash Duplo da Casa');
  expect(screen.getByText('Sacola vazia.')).toBeOnTheScreen();
  await tap('Desfazer');
  expect(screen.getByText('Pedido para')).toBeOnTheScreen();
  expect(screen.queryByRole('button',{name:'Desfazer'})).toBeNull();
  expect(screen.getByRole('button',{name:'Remover Smash Duplo da Casa'})).toBeOnTheScreen();
  expect(simulatePrototypeOrder).not.toHaveBeenCalled();
});

test('checkout separa pagamento e preparo, respeita conflito, simula cancelamento e repete na sacola', async () => {
  const order: PrototypeOrderResult = {
    order_id: 'fixture-1', restaurant_id: 'rest-01', fulfillment_modality: 'retirada', simulated: true, total_cents: 3000,
    payment_status: 'SIMULATED_CONFIRMED', fulfillment_status: 'AWAITING_RESTAURANT_ACCEPTANCE', payment_executed: false,
    lines: [{ item_id: 'item-01', size_id: 'sz-simples', quantity: 1, addon_ids: [], unit_price_cents: 3000, line_total_cents: 3000 }],
  };
  jest.mocked(simulatePrototypeOrder).mockReset().mockResolvedValueOnce(order).mockResolvedValueOnce({ ...order, order_id: 'fixture-2' });
  jest.mocked(simulateProgress).mockReset()
    .mockRejectedValueOnce(new PrototypeOrderError('SIMULATION_STALE', 409))
    .mockResolvedValueOnce('pending').mockResolvedValueOnce('cancelled').mockResolvedValueOnce('accepted')
    .mockResolvedValueOnce('ready').mockResolvedValueOnce('complete');
  const app = await render(<Lab />);
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  await tap(/Smash Duplo da Casa.*Ver detalhes/);
  await fireEvent.press(screen.getByRole('radio', { name: /Duplo 180g/ }));
  await tap(/Adicionar à sacola/);
  await waitFor(() => expect(screen.getByRole('button', { name: /Ver sacola/ })).toBeOnTheScreen());
  await tap(/Ver sacola/);
  expect(screen.getByRole('button', { name: /Finalizar pedido/ })).toBeDisabled();
  await tap('Aumentar Smash Duplo da Casa');
  expect(screen.getByText(/Total dos itens · .*60,00/)).toBeOnTheScreen();
  await tap('Diminuir Smash Duplo da Casa');
  await tap('Retirada');
  await tap(/Finalizar pedido/);
  expect(screen.getByText(/Aguardando aceite/)).toBeOnTheScreen();
  await tab('Início');
  expect(screen.getByText(/Pedido simulado · Aguardando aceite/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Avisos' }).props.accessibilityValue.text).toBe('1 novo');
  await tap('Avisos');
  await tap(/Aguardando aceite · Brasa do Vale Burger/);
  expect(screen.getByRole('button', { name: 'Avisos' }).props.accessibilityValue.text).toBe('Em dia');
  const key = jest.mocked(simulatePrototypeOrder).mock.calls[0][2];
  await tap('Simular aceite');
  expect(screen.getByText(/O andamento mudou/)).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Simular aceite' })).toBeNull();
  expect(screen.getByText(/Aguardando aceite/)).toBeOnTheScreen();
  await tap('Atualizar andamento');
  await tap('Opções do pedido');
  await tap('Cancelar simulação');
  expect(simulateProgress).toHaveBeenLastCalledWith('http://127.0.0.1:8000', 'fixture-1', key, 'pending', 'cancel');
  expect([...mockFiles.values()].some(raw => raw.includes(key))).toBe(false);
  expect(screen.getByText(/Cancelado/)).toBeOnTheScreen();
  await tap('Repetir na sacola com preços atuais');
  expect(simulatePrototypeOrder).toHaveBeenCalledTimes(1);
  await tap(/Finalizar pedido/);
  await tap('Simular aceite');
  expect(screen.getByText(/Em preparo/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Avisos' }).props.accessibilityValue.text).toBe('2 novos');
  await tap('Opções do pedido');
  expect(screen.queryByRole('button', { name: 'Cancelar simulação' })).toBeNull();
  await tap('Simular preparo concluído');
  expect(screen.queryByRole('button', { name: 'Registrar no Diário' })).toBeNull();
  await tap('Simular retirada ou consumo');
  expect(screen.getByRole('button', { name: 'Registrar no Diário' })).toBeOnTheScreen();
  expect(screen.getByText(/Concluído/)).toBeOnTheScreen();
  expect(screen.getByText(/sem pagamento, quitação/)).toBeOnTheScreen();
  expect([...mockFiles.values()].some(raw => raw.includes('fixture-') || raw.includes(key))).toBe(false);
  await app.unmount();
  await render(<Lab initial={5} />);
  expect(screen.getByText('Simulações anteriores')).toBeOnTheScreen();
  expect(screen.getByText(/Concluído/)).toBeOnTheScreen();
  expect(screen.getByText(/Cancelado/)).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /Repetir na sacola|Atualizar andamento/ })).toBeNull();
  await tab('Início');
  expect(screen.getByText('Peça de novo')).toBeOnTheScreen();
  expect(screen.getAllByRole('button', { name: /Ver cardápio de Brasa/ })).toHaveLength(1);
  await tab('Perfil');
  await tap('Criar perfil local');
  await fill('Identificador local', 'outro22');
  await fill('Apelido', 'Outra pessoa');
  await tap('Salvar perfil');
  await tap('Pedidos');
  expect(screen.queryByText('Simulações anteriores')).toBeNull();
});

test('o aviso de conquista substitui o alerta e a saída do editor protege alterações', async () => {
  await render(<Lab initial={3} />);
  await tap('Registrar experiência');
  await fill('Nome do lugar', 'Cantina');
  await tap('Voltar');
  const dialog = jest.mocked(Alert.alert).mock.calls.at(-1);
  expect(dialog?.[0]).toBe('Descartar alterações?');
  expect(screen.getByDisplayValue('Cantina')).toBeOnTheScreen();
  await tap('Salvar experiência');
  expect(screen.getByText('Conquista · Primeira página')).toBeOnTheScreen();
  expect(Alert.alert).toHaveBeenCalledTimes(1);
  await tap('Ver insígnia');
  expect(screen.getByText('Registre uma experiência no Diário.')).toBeOnTheScreen();
  await tap('Voltar');
  await tap('Opções de Cantina');
  await tap('Editar');
  await fill('Nome do lugar', 'Outra');
  await tap('Voltar');
  const discard = jest.mocked(Alert.alert).mock.calls.at(-1);
  await act(() => { discard?.[2]?.find(b => b.text === 'Descartar')?.onPress?.(); });
  expect(screen.getByText('Cantina')).toBeOnTheScreen();
  expect(screen.queryByText('Outra')).toBeNull();
  await tap('Avisos');
  await tap('Primeira página');
  expect(screen.getByText('Registre uma experiência no Diário.')).toBeOnTheScreen();
});

test('vídeo do Vale não oferece compra em cidade sem cobertura sem troca explícita', async () => {
  await render(<Lab />);
  await tap('Cidade, Limoeiro do Norte');
  await tap('Tabuleiro do Norte');
  expect(screen.queryByLabelText('Buscar restaurante ou cozinha')).toBeNull();
  expect(screen.queryByTestId('restaurant-posters')).toBeNull();
  expect(screen.queryByRole('button', { name: /Ver vídeo|Adicionar|Ver cardápio/ })).toBeNull();
  await tab('Explorar');
  await tap('Vídeos');
  await fireEvent(screen.getByTestId('feed-viewport'), 'layout', { nativeEvent: { layout: { height: 384 } } });
  await tap('Ver prato');
  expect(screen.queryByRole('button', { name: /Adicionar à sacola/ })).toBeNull();
  expect(screen.getByRole('button', { name: 'Registrar no diário' })).toBeOnTheScreen();
  await tap('Ver em Limoeiro do Norte');
  expect(screen.getByRole('button', { name: /Adicionar à sacola/ })).toBeDisabled();
  expect(screen.getByLabelText('Cidade, Limoeiro do Norte')).toBeOnTheScreen();
});

test('Home oferece mapa no lugar dos filtros e confirma somente a gravação de Quero Provar', async () => {
  await render(<Lab />);
  expect(screen.queryByRole('button', { name: 'Filtros do início' })).toBeNull();
  await fill('Buscar restaurante ou cozinha', 'Brasa');
  expect(screen.queryByRole('button', { name: 'Abrir mapa' })).toBeNull();
  await tap('Limpar busca de restaurantes');
  await tap('Abrir mapa');
  expect(screen.getByText('Mapa de sabores')).toBeOnTheScreen();
  await tab('Início');
  mockStorageFailure = true;
  await tap('Salvar Brasa do Vale Burger em Quero Provar');
  expect(screen.queryByText('Salvo em Quero Provar')).toBeNull();
  mockStorageFailure = false;
  await tap('Salvar Brasa do Vale Burger em Quero Provar');
  expect(screen.getByText('Salvo em Quero Provar')).toBeOnTheScreen();
  expect(screen.getByRole('button',{name:'Próxima experiência: Brasa do Vale Burger'})).toBeOnTheScreen();
  expect(screen.getByText('Você guardou em Quero Provar')).toBeOnTheScreen();
  await tap('Dispensar aviso');
  expect(screen.queryByText('Salvo em Quero Provar')).toBeNull();
});

test('falha na primeira escrita libera o nome vazio para nova tentativa e protege perfis ocupados', async () => {
  await render(<Lab initial={4} />);
  await tap('Criar perfil local');
  await fill('Identificador local', 'feira23');
  await fill('Apelido', 'Café fictício');
  mockStorageFailure = true;
  await tap('Salvar perfil');
  expect(screen.getByDisplayValue('Café fictício')).toBeOnTheScreen();
  expect([...mockFiles.keys()].some(file => file.includes('profile-feira23'))).toBe(false);
  mockStorageFailure = false;
  await tap('Salvar perfil');
  expect(screen.getByText('Café fictício')).toBeOnTheScreen();
  await tap('Sair do perfil');
  const dialog = jest.mocked(Alert.alert).mock.calls.at(-1);
  await act(() => { dialog?.[2]?.find(b => b.text === 'Sair')?.onPress?.(); });
  await tap('Criar perfil local');
  await fill('Identificador local', 'FEIRA23');
  await fill('Apelido', 'Outro apelido');
  await tap('Salvar perfil');
  expect(screen.getByText(/Identificador em uso/)).toBeOnTheScreen();
  expect([...mockFiles.values()].some(raw => raw.includes('Café fictício'))).toBe(true);
  expect([...mockFiles.values()].some(raw => raw.includes('Outro apelido'))).toBe(false);
});

test('o sino de conquistas e o rascunho da coleção ficam no perfil atual', async () => {
  await render(<Lab initial={3} />);
  await tap('Registrar experiência');
  await fill('Nome do lugar', 'Cantina de teste');
  await tap('Salvar experiência');
  await tab('Explorar');
  await tap('Coleções');
  await tap('Nova coleção');
  await fill('Nome da coleção', 'Lista temporária');
  await tab('Perfil');
  expect(screen.getByRole('button', { name: 'Avisos' })).toBeOnTheScreen();
  await tap('Criar perfil local');
  await fill('Identificador local', 'feira24');
  await fill('Apelido', 'Apelido fictício');
  await tap('Salvar perfil');
  expect(screen.queryByRole('button', { name: 'Avisos' })).toBeNull();
  expect(screen.queryByText('Conquista · Primeira página')).toBeNull();
  await tab('Explorar');
  await tap('Coleções');
  expect(screen.queryByDisplayValue('Lista temporária')).toBeNull();
  await tab('Diário');
  expect(screen.queryByText('Cantina de teste')).toBeNull();
});

test('busca do Diário usa o mesmo tratamento de acentos do Guia e reúne termos da mesma visita', async () => {
  await render(<Lab initial={3} />);
  for (const [place, dish] of [['Café da esquina', 'Pão'], ['Cantina', 'Tapioca'], ['Padaria', 'Caju'], ['Feira', 'Café']]) {
    await tap('Registrar experiência');
    await fill('Nome do lugar', place);
    await fill('Prato (opcional)', dish);
    await tap('Salvar experiência');
  }
  await fill('Buscar no Diário', 'pao CAFE');
  expect(screen.getByText('Café da esquina')).toBeOnTheScreen();
  expect(screen.queryByText('Feira')).toBeNull();
  await fill('Buscar no Diário', 'pao tapioca');
  expect(screen.getByText('Nenhuma visita encontrada.')).toBeOnTheScreen();
});

test('a segunda pessoa começa com a mesa limpa e vê só o prato em comum', async () => {
  await render(<Lab />);
  expect(screen.queryByRole('button', { name: 'Escolher a dois' })).toBeNull();
  await tab('Explorar');
  await tap('Escolher a dois');
  await tap(/^Smash Duplo da Casa · Brasa/);
  await tap(/^Limonada com Hortelã · Brasa/);
  await tap('Terminei');
  expect(screen.queryByText('Smash Duplo da Casa')).toBeNull();
  await tap('É minha vez');
  expect(screen.getByRole('button', { name: 'Ver resultado' })).toBeDisabled();
  await tap(/^Limonada com Hortelã · Brasa/);
  await tap('Ver resultado');
  expect(screen.getByText('Deu liga!')).toBeOnTheScreen();
  expect(screen.queryByText('Smash Duplo da Casa')).toBeNull();
  await tap(/^Limonada com Hortelã · Brasa/);
  expect(screen.getByRole('button', { name: /Adicionar/ })).toBeOnTheScreen();
});

test('o texto do Almanaque não leva estabelecimentos ou notas privadas', async () => {
  const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });
  await render(<Lab initial={3} />);
  for (const name of ['Café reservado', 'Restaurante reservado']) {
    await tap('Registrar experiência');
    await fill('Nome do lugar', name);
    await fill('Impressões', 'Texto privado');
    await tap('Salvar experiência');
  }
  await tap('Meu ano à mesa');
  await tap('Compartilhar resumo');
  const message = JSON.stringify(share.mock.calls[0][0]);
  expect(message).toContain('2 registros');
  expect(message).not.toMatch(/reservado|privado/);
});

test('Seguindo abre um criador, persiste a escolha e permite voltar ao feed geral', async () => {
  const app = await render(<Lab initial={1} />);
  await tap('Vídeos');
  await tab('Seguindo');
  expect(screen.getByText('Sem vídeos de quem você segue')).toBeOnTheScreen();
  await tap('Da feira à mesa');
  await tap('Seguir criador');
  await tap('Voltar');
  await app.unmount();
  await render(<Lab initial={1} />);
  expect(screen.getByText('Guia local')).toBeOnTheScreen();
  await tap('Vídeos');
  expect(screen.getByRole('tab', { name: 'Seguindo' })).toBeSelected();
  await fireEvent(screen.getByTestId('feed-viewport'), 'layout', { nativeEvent: { layout: { height: 384 } } });
  expect(screen.getByText('Cores do almoço')).toBeOnTheScreen();
  await tab('Para você');
  await fireEvent(screen.getByTestId('feed-viewport'), 'layout', { nativeEvent: { layout: { height: 384 } } });
  expect(screen.getByText('Duplo na chapa')).toBeOnTheScreen();
});

test('Início filtra restaurantes por nome e cozinha e o Guia é informativo sem cobertura', async () => {
  await render(<Lab />);
  expect(screen.queryByText(/Smash Duplo|Limonada|Marmita M|Ver vídeo/)).toBeNull();
  expect(screen.queryByTestId('renaissance-player')).toBeNull();
  await fill('Buscar restaurante ou cozinha', 'smash');
  expect(screen.getByText(/Nenhum restaurante encontrado/)).toBeOnTheScreen();
  expect(screen.getByTestId('restaurant-posters')).toBeOnTheScreen();
  await fill('Buscar restaurante ou cozinha', 'hamburgueria');
  expect(screen.getByRole('button', { name: /^Ver cardápio de Brasa do Vale Burger/ })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /^Ver cardápio de Marmitaria Raiz/ })).toBeNull();
  await tap('Limpar busca de restaurantes');
  await tap('Marmitaria');
  expect(screen.getByRole('button', { name: /Destaque, Brasa/ })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /Próximo cartaz/ })).toBeOnTheScreen();
  await tap('Cidade, Limoeiro do Norte');
  await tap('Russas');
  expect(screen.getByText(/Guia informativo/)).toBeOnTheScreen();
  expect(screen.queryByTestId('restaurant-posters')).toBeNull();
  await tap(/Ver detalhes de Cantina do Sertão/);
  expect(screen.getByText('Somente no Guia')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Sobre', selected: true })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Cardápio' })).toBeNull();
  expect(screen.queryByRole('button', { name: /Adicionar|Pedir/ })).toBeNull();
});

test('lugar informativo da prévia persiste em Quero Provar e Diário sem ganhar posição no mapa', async () => {
  const app = await render(<Lab />);
  await fill('Buscar restaurante ou cozinha', 'cafe aloa');
  await tap('Salvar Café Aloa em Quero Provar');
  await tap(/Ver detalhes de Café Aloa/);
  await tap('Registrar visita');
  await tap('Salvar experiência');
  await app.unmount();
  await render(<Lab initial={3} />);
  expect(screen.getByText('Café Aloa')).toBeOnTheScreen();
  await tab('Perfil');
  await tap('Quero Provar (1)');
  expect(screen.getByText('Café Aloa')).toBeOnTheScreen();
  await tap('Voltar');
  await tab('Explorar');
  await tap('Mapa da cidade');
  await tap('Salvos');
  expect(screen.getByText('Nenhum local com posição neste recorte.')).toBeOnTheScreen();
});

async function visiblePosters() {
  await fireEvent(screen.getByTestId('restaurant-list'), 'layout', { nativeEvent: { layout: { height: 600 } } });
  await fireEvent(screen.getByTestId('restaurant-posters'), 'layout', { nativeEvent: { layout: { height: 222, width: 358, y: 56 } } });
}
const tick = () => act(() => { jest.advanceTimersByTime(HOME_CAMPAIGN_HOLD_MS); });
const position = (number: number) => screen.getByRole('button', { name: 'Próximo cartaz, ' + number + ' de 2' });

test('cartaz só avança em repouso, com visibilidade e sem foco, sem controle de pausa na Home', async () => {
  jest.useFakeTimers();
  mockReduced = false;
  const app = jest.spyOn(AppState, 'addEventListener');
  await render(<Lab />);
  await visiblePosters();
  await tick();
  expect(position(2)).toBeOnTheScreen();
  await fireEvent(position(2), 'focus');
  await tick();
  expect(position(2)).toBeOnTheScreen();
  await fireEvent(position(2), 'blur');
  const list = screen.getByTestId('restaurant-list');
  // The cover still intersects the plain viewport, but more than half is concealed behind the sticky strip.
  await fireEvent(screen.getByTestId('home-catalog-tools'),'layout',{nativeEvent:{layout:{height:128,y:100}}});
  await fireEvent(screen.getByTestId('restaurant-posters'),'layout',{nativeEvent:{layout:{height:222,width:358,y:244}}});
  await fireEvent(list,'scroll',{nativeEvent:{contentOffset:{y:255}}});
  await tick();
  expect(position(2)).toBeOnTheScreen();
  await fireEvent(list, 'scroll', { nativeEvent: { contentOffset: { y: 420 } } });
  await tick();
  expect(position(2)).toBeOnTheScreen();
  await fireEvent(list, 'scroll', { nativeEvent: { contentOffset: { y: 0 } } });
  await fireEvent(list, 'scrollBeginDrag');
  await tick();
  expect(position(2)).toBeOnTheScreen();
  await fireEvent(list, 'scrollEndDrag');
  await fireEvent(list, 'momentumScrollBegin');
  await tick();
  expect(position(2)).toBeOnTheScreen();
  await fireEvent(list, 'momentumScrollEnd');
  const search = screen.getByLabelText('Buscar restaurante ou cozinha');
  await fireEvent(search, 'focus');
  await tick();
  expect(position(2)).toBeOnTheScreen();
  await fireEvent(search, 'blur');
  const change = (state: 'active' | 'background') => act(() => {
    app.mock.calls.forEach(([event, listener]) => { if (event === 'change') listener(state); });
  });
  await change('background');
  await tick();
  expect(position(2)).toBeOnTheScreen();
  await change('active');
  await tick();
  expect(position(1)).toBeOnTheScreen();
  expect(screen.queryByText('Pausar rotação')).toBeNull();
  expect(screen.queryByText('Retomar rotação')).toBeNull();
  await tap(/Destaque,/);
  expect(screen.getByLabelText('Buscar no cardápio')).toBeOnTheScreen();
  await tap('Voltar');
  await tick();
  expect(position(2)).toBeOnTheScreen();
});

test('swipe horizontal retoma revelação e rotação sem toque terminal do ScrollView', async () => {
  jest.useFakeTimers();
  mockReduced = false;
  await render(<Lab />);
  await visiblePosters();
  const list = screen.getByTestId('restaurant-list');
  const reveals = () => jest.mocked(withTiming).mock.calls.filter(([target, config]) =>
    typeof target === 'number' && target > 100 && config?.duration === target).length;
  const before = reveals();
  expect(before).toBeGreaterThan(0);
  // RNGH receives the completed horizontal stream after the parent saw its first touch only.
  await fireEvent(list, 'touchStart');
  await act(() => fireGestureHandler(getByGestureTestId('restaurant-swipe'), [
    { state: State.BEGAN, absoluteX: 222, absoluteY: 100 },
    { state: State.ACTIVE, absoluteX: 172, absoluteY: 107 },
    { state: State.END, absoluteX: 90, absoluteY: 109, translationX: -132, translationY: 9, velocityX: -600 },
  ]));
  expect(position(2)).toBeOnTheScreen();
  expect(reveals()).toBe(before + 1);
  await tick();
  expect(position(1)).toBeOnTheScreen();
  expect(reveals()).toBe(before + 2);
  await act(() => fireGestureHandler(getByGestureTestId('restaurant-swipe'), [
    { state: State.BEGAN, translationX: 0, translationY: 0 },
    { state: State.ACTIVE, translationX: -30, translationY: 2 },
    { state: State.CANCELLED, translationX: -120, translationY: 3, velocityX: -600 },
  ]));
  expect(position(1)).toBeOnTheScreen();
  await tick();
  expect(position(2)).toBeOnTheScreen();
  expect(reveals()).toBe(before + 3);
});

test('movimento reduzido mantém gesto, posição manual e acesso ao cardápio mesmo se a arte falhar', async () => {
  jest.useFakeTimers();
  await render(<Lab />);
  await visiblePosters();
  await tick();
  expect(position(1)).toBeOnTheScreen();
  expect(screen.queryByText('Pausar rotação')).toBeNull();
  await act(() => fireGestureHandler(getByGestureTestId('restaurant-swipe'), [
    { state: State.BEGAN, absoluteX: 222, absoluteY: 100 },
    { state: State.ACTIVE, absoluteX: 172, absoluteY: 110 },
    { state: State.END, absoluteX: 100, absoluteY: 114, translationX: -122, translationY: 14, velocityX: -600 },
  ]));
  expect(position(2)).toBeOnTheScreen();
  await fireEvent.press(position(2));
  expect(position(1)).toBeOnTheScreen();
  await fireEvent(screen.getByTestId('restaurant-art'), 'error');
  expect(screen.queryByTestId('restaurant-art')).toBeNull();
  await tap(/Destaque,/);
  expect(screen.getByLabelText('Buscar no cardápio')).toBeOnTheScreen();
});

test('navegar entre casas preserva a sacola e só substitui itens após confirmação no segundo cardápio', async () => {
  await render(<Lab />);
  await tap(/Ver cardápio de Brasa/);
  await tap(/Smash Duplo.*Ver detalhes/);
  await fireEvent.press(screen.getByRole('radio', { name: /Duplo 180g/ }));
  await tap(/Adicionar à sacola/);
  await waitFor(() => expect(screen.getByRole('button', { name: /Ver sacola.*30,00/ })).toBeOnTheScreen());
  await tap(/Ver cardápio de Marmitaria Raiz/);
  await tap('Voltar');
  expect(Alert.alert).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: /Ver sacola.*30,00/ })).toBeOnTheScreen();
  for (const [size, choice] of [['M', 'Manter sacola'], ['G', 'Trocar sacola']]) {
    await tap(/Ver cardápio de Marmitaria Raiz/);
    await tap(/Marmita M Frango.*Ver detalhes/);
    await fireEvent.press(screen.getByRole('radio', { name: new RegExp('^Tamanho ' + size) }));
    expect(screen.getByRole('button', { name: /Adicionar à sacola/ })).toBeDisabled();
    await fireEvent.press(screen.getByRole('radio', { name: 'Baião' }));
    await tap(/Adicionar à sacola/);
    await waitFor(() => expect(Alert.alert).toHaveBeenCalledWith('Trocar de restaurante?',
      expect.stringMatching(/Brasa do Vale Burger.*Marmitaria Raiz.*removidos/), expect.any(Array), { cancelable: false }));
    const dialog = jest.mocked(Alert.alert).mock.calls.at(-1);
    await act(() => dialog?.[2]?.find(item => item.text === choice)?.onPress?.());
    jest.mocked(Alert.alert).mockClear();
    await tap(/Ver sacola/);
    expect(screen.getByText(size === 'M' ? /1× Smash Duplo/ : /1× Marmita M/)).toBeOnTheScreen();
    expect(screen.queryByText(size === 'M' ? /1× Marmita M/ : /1× Smash Duplo/)).toBeNull();
    await tab('Início');
  }
});

test('seletor salva apelido e mascote abre o Clube sem mudar opções de pedidos', async () => {
  await render(<Lab />);
  await tap('Cidade, Limoeiro do Norte');
  await tap('Endereços salvos');
  await tap('Novo endereço');
  await fill('Apelido', 'Casa');
  await fill('Rua', 'Rua Exemplo');
  await fill('Número', '25');
  await tap('Salvar endereço');
  expect(screen.getByText('Rua Exemplo, 25')).toBeOnTheScreen();
  await tap('Marmitinha, abrir Clube KÔMI');
  expect(screen.getByText('Clube KÔMI')).toBeOnTheScreen();
});


test('checkout de entrega não envia o pedido até confirmar o endereço quando o GPS indica outra cidade', async () => {
  const permission = jest.mocked(Location.getForegroundPermissionsAsync);
  permission.mockResolvedValueOnce({ granted:true } as Awaited<ReturnType<typeof Location.getForegroundPermissionsAsync>>);
  jest.mocked(Location.getCurrentPositionAsync).mockResolvedValueOnce({
    coords:{latitude:-4.943,longitude:-37.976,accuracy:35},
  } as Awaited<ReturnType<typeof Location.getCurrentPositionAsync>>);
  const submit = jest.mocked(simulatePrototypeOrder).mockReset().mockResolvedValueOnce({
    order_id:'entrega-fixture', restaurant_id:'rest-01', fulfillment_modality:'delivery',
    simulated:true,total_cents:950,payment_status:'SIMULATED_CONFIRMED',
    fulfillment_status:'AWAITING_RESTAURANT_ACCEPTANCE',payment_executed:false,
    lines:[{ item_id:'item-04',size_id:null,quantity:1, addon_ids:[], unit_price_cents:950,line_total_cents:950 }],
  });
  await render(<Lab />);
  await tap('Cidade, Limoeiro do Norte');
  await tap('Endereços salvos');
  await tap('Novo endereço');
  await fill('Apelido','Casa');
  await fill('Rua','Rua Exemplo');
  await fill('Número','25');
  await tap('Salvar endereço');
  expect(permission).not.toHaveBeenCalled();
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  await tap(/Limonada com Hortelã.*Ver detalhes/);
  await tap(/Adicionar à sacola/);
  await tap(/Ver sacola/);
  await tap('Entrega');
  await tap(/Finalizar pedido/);
  await waitFor(()=>expect(screen.getByText('Entregar em outro endereço?')).toBeOnTheScreen());
  expect(submit).not.toHaveBeenCalled();
  await tap('Manter endereço');
  await waitFor(()=>expect(submit).toHaveBeenCalledTimes(1));
  await tab('Início');
  expect(screen.getByText('Rua Exemplo, 25')).toBeOnTheScreen();
  expect([...mockFiles.values()].join('')).not.toMatch(/latitude|longitude|-4\.943|-37\.976/);
});

test('Home nativa mantém uma única busca e faixa de cozinhas no cabeçalho preso à lista', async () => {
  await render(<Lab />);
  const list=screen.getByTestId('restaurant-list');
  const tools=screen.getByTestId('home-catalog-tools');
  expect(list.props.stickyHeaderIndices).toEqual([1]);
  const identity=within(list).getByTestId('home-identity');
  expect(within(identity).getByRole('button',{name:'Cidade, Limoeiro do Norte'})).toBeOnTheScreen();
  expect(within(identity).getByRole('button',{name:'Avisos'})).toBeOnTheScreen();
  expect(within(identity).getByRole('button',{name:'Marmitinha, abrir Clube KÔMI'})).toBeOnTheScreen();
  expect(within(identity).getByRole('button',{name:'Benefícios do Clube'})).toBeOnTheScreen();
  expect(within(tools).queryByRole('button',{name:'Avisos'})).toBeNull();
  expect(screen.getAllByLabelText('Buscar restaurante ou cozinha')).toHaveLength(1);
  expect(screen.getAllByRole('button',{name:'Marmitaria'})).toHaveLength(1);
  expect(within(tools).getByLabelText('Buscar restaurante ou cozinha')).toBeOnTheScreen();
  expect(within(tools).getByRole('button',{name:'Marmitaria'})).toBeOnTheScreen();
  await fireEvent.scroll(list,{nativeEvent:{contentOffset:{x:0,y:250}}});
  await tap('Marmitaria');
  expect(screen.getByRole('button',{name:'Marmitaria',selected:true})).toBeOnTheScreen();
  expect(Haptics.selectionAsync).toHaveBeenCalledTimes(1);
  await tap('Marmitaria');
  expect(screen.getByRole('button',{name:'Todas',selected:true})).toBeOnTheScreen();
  await tap('Todas');
  expect(Haptics.selectionAsync).toHaveBeenCalledTimes(2);
  await tap('Marmitaria');
  expect(screen.getByRole('button',{name:/^Ver cardápio de Marmitaria Raiz/})).toBeOnTheScreen();
  expect(screen.queryByRole('button',{name:/^Ver cardápio de Brasa do Vale Burger/})).toBeNull();
  expect(screen.getByTestId('restaurant-posters')).toBeOnTheScreen();
});

test.each([
  { width: 320, fontScale: 1, copy: 'Clube' },
  { width: 390, fontScale: 1, copy: 'Clube' },
  { width: 440, fontScale: 1, copy: 'Benefícios do Clube' },
  { width: 440, fontScale: 1.5, copy: 'Clube' },
])('convite fica na faixa da Marmitinha em $width dp (fonte $fontScale)', async ({ width, fontScale, copy }) => {
  const original = Dimensions.get.bind(Dimensions);
  jest.spyOn(Dimensions, 'get').mockImplementation((dimension) => {
    const current = original(dimension);
    return dimension === 'window' ? { ...current, width, fontScale } : current;
  });
  await render(<Lab />);
  const row = screen.getByTestId('home-topbar');
  const invite = within(row).getByRole('button', { name: 'Benefícios do Clube' });
  expect(StyleSheet.flatten(row.props.style).flexDirection).toBe('row');
  expect(StyleSheet.flatten(invite.props.style)).toMatchObject({ minWidth: 44, minHeight: 44 });
  expect(within(invite).getByText(copy)).toBeOnTheScreen();
  expect(within(row).getAllByRole('button').map(button => button.props.accessibilityLabel)).toEqual([
    'Menu da conta', 'Cidade, Limoeiro do Norte', 'Avisos', 'Benefícios do Clube', 'Marmitinha, abrir Clube KÔMI',
  ]);
  expect(screen.getByLabelText('Buscar restaurante ou cozinha')).toBeOnTheScreen();
  await fireEvent.press(invite);
  await tab('Início');
  expect(screen.queryByRole('button', { name: 'Benefícios do Clube' })).toBeNull();
  expect(within(screen.getByTestId('home-topbar')).getByRole('button', { name: 'Avisos' })).toBeOnTheScreen();
});

test('a dock abre o Guia, salva uma casa separadamente e não inicia vídeo', async () => {
  await render(<Lab />);
  await tab('Explorar');
  expect(screen.getByText('Guia local')).toBeOnTheScreen();
  expect(screen.queryByTestId('feed-viewport')).toBeNull();
  await tap('Só no Guia');
  await tap('Salvar Café Aloa em Quero Provar');
  expect(screen.getByRole('button', { name: 'Remover Café Aloa em Quero Provar' })).toBeOnTheScreen();
  await tap('Vídeos');
  await tab('Explorar');
  expect(screen.getByText('Guia local')).toBeOnTheScreen();
});

test('perfil nativo expõe formas de pagamento e só salva cartões de demonstração', async()=>{
  await render(<Lab initial={4}/>);
  await tap('Formas de pagamento');
  expect(screen.getByText('Nenhum cartão de teste salvo')).toBeOnTheScreen();
  await tap('Adicionar cartão de teste');
  expect(screen.getByRole('button',{name:'Salvar cartão de teste'})).toBeDisabled();
  const number=screen.getByLabelText('Número de teste');
  await fireEvent.changeText(number,'4111111111111111');
  expect(screen.getByText('Use apenas um número do exemplo de teste.')).toBeOnTheScreen();
  expect(number.props.value).toBe('');
  await tap('Preencher exemplo Visa');
  const code=screen.getByLabelText('Código de teste');
  const save=()=>screen.getByRole('button',{name:'Salvar cartão de teste'});
  expect(code.props.secureTextEntry).toBe(true);
  expect(save()).not.toBeDisabled();
  await fireEvent.changeText(number,'4111111111111111');
  expect(screen.getByText('Use apenas um número do exemplo de teste.')).toBeOnTheScreen();
  expect(save()).toBeDisabled();
  await tap('Preencher exemplo Visa');
  expect(save()).not.toBeDisabled();
  await fireEvent.changeText(code,'999');
  expect(screen.getByText('Código de teste inválido. Use 123.')).toBeOnTheScreen();
  expect(save()).toBeDisabled();
  await fireEvent.changeText(code,'123');
  expect(save()).not.toBeDisabled();
  await fireEvent(code,'focus');
  expect(screen.getByText('Verso · código de segurança')).toBeOnTheScreen();
  await fireEvent(number,'focus');
  expect(screen.getByText('Frente do cartão')).toBeOnTheScreen();
  await tap('Salvar cartão de teste');
  expect(screen.getByText('Visa de teste •••• 4242')).toBeOnTheScreen();
  expect([...mockFiles.values()].some(value=>value.includes('visa-demo'))).toBe(true);
  expect([...mockFiles.values()].some(value=>value.includes('4242424242424242')||value.includes('KÔMI TESTE'))).toBe(false);
  await tap('Remover Visa de teste');
  await tap('Remover cartão de teste');
  expect(screen.getByText('Nenhum cartão de teste salvo')).toBeOnTheScreen();
});


test('carteira preserva escopo ao cancelar, valida validade, evita duplicação e confirma remoção', async () => {
  await render(<Lab initial={4}/>);
  await tap('Formas de pagamento');
  await tap('Adicionar cartão de teste');
  await tap('Preencher exemplo Mastercard');
  await tap('Cancelar');
  expect(screen.getByText('Nenhum cartão de teste salvo')).toBeOnTheScreen();
  expect([...mockFiles.values()].some(value => value.includes('mastercard-demo'))).toBe(false);

  await tap('Adicionar cartão de teste');
  await tap('Preencher exemplo Mastercard');
  const month = screen.getByLabelText('Mês de validade');
  const year = screen.getByLabelText('Ano de validade');
  const save = () => screen.getByRole('button', { name: 'Salvar cartão de teste' });
  await fireEvent.changeText(month, '13');
  expect(screen.getByText('Informe um mês de 01 a 12.')).toBeOnTheScreen();
  expect(save()).toBeDisabled();
  await fireEvent.changeText(month, '12');
  await fireEvent.changeText(year, String(new Date().getFullYear()-1));
  expect(screen.getByText('Informe um ano dentro dos próximos dez anos.')).toBeOnTheScreen();
  expect(save()).toBeDisabled();
  await fireEvent.changeText(year, String(new Date().getFullYear()+1));
  expect(save()).not.toBeDisabled();
  await tap('Salvar cartão de teste');

  await tap('Adicionar cartão de teste');
  expect(screen.queryByRole('button', { name:'Preencher exemplo Mastercard' })).toBeNull();
  await tap('Preencher exemplo Visa');
  await tap('Salvar cartão de teste');
  expect(screen.getByRole('button', { name:'Adicionar cartão de teste' })).toBeDisabled();
  expect(screen.getByText('Todos os exemplos estão salvos.')).toBeOnTheScreen();
  await tap('Remover Mastercard de teste');
  await tap('Cancelar');
  expect(screen.getByText('Mastercard de teste •••• 4444')).toBeOnTheScreen();
  await tap('Remover Mastercard de teste');
  await tap('Remover cartão de teste');
  expect(screen.queryByText('Mastercard de teste •••• 4444')).toBeNull();
  expect(screen.getByRole('button', { name:'Adicionar cartão de teste' })).not.toBeDisabled();
});

test.each([{ width: 320, fontScale: 1 }, { width: 360, fontScale: 1.5 }, { width: 390, fontScale: 1.5 }])(
  'editor de pagamentos preserva campos e escolha em $width dp (fonte $fontScale)',
  async ({ width, fontScale }) => {
    const original = Dimensions.get.bind(Dimensions);
    const spy = jest.spyOn(Dimensions, 'get').mockImplementation(dimension => {
      const current = original(dimension);
      return dimension === 'window' ? { ...current, width, fontScale } : current;
    });
    try {
      await render(<Lab initial={4}/>);
      await tap('Formas de pagamento');
      await tap('Adicionar cartão de teste');
      const presets = screen.getByTestId('payment-presets');
      expect(StyleSheet.flatten(presets.props.style).flexDirection).toBe(fontScale > 1.25 ? 'column' : 'row');
      await tap('Preencher exemplo Visa');
      expect(screen.getByLabelText('Número de teste')).toBeOnTheScreen();
      expect(screen.getByLabelText('Titular fictício')).toBeOnTheScreen();
      expect(screen.getByLabelText('Mês de validade')).toBeOnTheScreen();
      expect(screen.getByLabelText('Ano de validade')).toBeOnTheScreen();
      expect(screen.getByLabelText('Código de teste')).toBeOnTheScreen();
      expect(screen.getByRole('button', { name:'Salvar cartão de teste' })).not.toBeDisabled();
      await tap('Cancelar');
      expect(screen.getByText('Nenhum cartão de teste salvo')).toBeOnTheScreen();
    } finally {
      spy.mockRestore();
    }
  }
);

test('avatar da Home abre atalhos da conta sobre a tela sem editar automaticamente', async () => {
  await render(<Lab/>);
  const avatar = () => screen.getByRole('button', { name: 'Menu da conta' });
  expect(avatar().props.accessibilityState.expanded).toBe(false);
  await fireEvent.press(avatar());
  const menu = () => screen.getByTestId('home-account-menu');
  const select = async (label: string) => {
    await waitFor(() => expect(within(menu()).getByRole('button', { name: label })).not.toBeDisabled());
    await fireEvent.press(within(menu()).getByRole('button', { name: label }));
  };
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  expect(screen.queryByText('Seu perfil local')).toBeNull();
  for (const label of ['Meu perfil', 'Editar dados', 'Meus pedidos', 'Formas de pagamento', 'Meus endereços', 'Configurações']) {
    expect(within(menu()).getByRole('button', { name: label })).toBeOnTheScreen();
  }
  await fireEvent.press(screen.getByTestId('home-account-backdrop'));
  expect(screen.queryByTestId('home-account-menu')).toBeNull();
  expect(avatar().props.accessibilityState.expanded).toBe(false);
  await waitFor(() => expect(avatar()).not.toBeDisabled());
  await fireEvent.press(avatar());
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  await fireEvent(screen.getByTestId('home-account-modal'), 'requestClose');
  expect(screen.queryByTestId('home-account-menu')).toBeNull();
  expect(screen.getByLabelText('Buscar restaurante ou cozinha')).toBeOnTheScreen();
  await waitFor(() => expect(avatar()).not.toBeDisabled());

  await fireEvent.press(avatar());
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  await select('Formas de pagamento');
  await waitFor(() => expect(screen.getByText('Cartões salvos')).toBeOnTheScreen());
  await tap('Voltar');
  await fireEvent.press(avatar());
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  await select('Meus endereços');
  await waitFor(() => expect(screen.getByText('Endereço de entrega')).toBeOnTheScreen());
  await tap('Fechar');
  await fireEvent.press(avatar());
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  await select('Configurações');
  await waitFor(() => expect(screen.getByText('Configurações')).toBeOnTheScreen());
  await tap('Voltar');
  await fireEvent.press(avatar());
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  await select('Editar dados');
  await waitFor(() => expect(screen.getByText('Seu perfil local')).toBeOnTheScreen());
  await tap('Voltar');
  await fireEvent.press(avatar());
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  await select('Meus pedidos');
  await waitFor(() => expect(screen.getByText('Sacola vazia.')).toBeOnTheScreen());
  await tab('Início');
  await fireEvent.press(avatar());
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  await select('Meu perfil');
  await waitFor(() => expect(screen.getByRole('tab', { name: 'Perfil', selected: true })).toBeOnTheScreen());
  expect(screen.getByRole('button', { name:'Formas de pagamento' })).toBeOnTheScreen();
}, 20_000);


test('menu da conta respeita a cascata de abertura, bloqueia toque antecipado e retorna à Home ao fechar', async () => {
  mockReduced = false;
  jest.mocked(withTiming).mockClear();
  await render(<Lab/>);
  await tap('Menu da conta');
  const menu = () => screen.getByTestId('home-account-menu');
  await waitFor(() => expect(menu()).toBeOnTheScreen());
  expect(jest.mocked(withTiming)).toHaveBeenCalledWith(1, { duration: 260 });
  await waitFor(() => expect(within(menu()).getByRole('button', { name:'Meu perfil' })).not.toBeDisabled());
  await tap('Fechar menu da conta');
  await waitFor(() => expect(screen.queryByTestId('home-account-menu')).toBeNull());
  expect(jest.mocked(withTiming)).toHaveBeenCalledWith(0, { duration: 145 });
  expect(screen.getByLabelText('Buscar restaurante ou cozinha')).toBeOnTheScreen();
  expect(screen.queryByText('Seu perfil local')).toBeNull();
}, 15_000);

test('ficha do prato nasce sobre o cardápio e retorna ao mesmo filtro sem duplicar formulário', async () => {
  await render(<Lab/>);
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  await fill('Buscar no cardápio', 'Smash');
  await tap(/Smash Duplo da Casa.*Ver detalhes/);
  const dialog = screen.getByTestId('dish-morph-dialog');
  expect(dialog).toBeOnTheScreen();
  expect(within(dialog).getAllByRole('button', { name: /Adicionar à sacola/ })).toHaveLength(1);
  expect(within(dialog).getByRole('button', { name: /Adicionar à sacola/ })).toBeDisabled();
  await fireEvent.press(within(dialog).getByRole('radio', { name: /Duplo 180g/ }));
  expect(within(dialog).getByRole('button', { name: /Adicionar à sacola/ })).not.toBeDisabled();
  await tap('Fechar detalhes do prato');
  expect(screen.queryByTestId('dish-morph-dialog')).toBeNull();
  expect(screen.getByDisplayValue('Smash')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: /Smash Duplo da Casa.*Ver detalhes/ })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /Ver sacola/ })).toBeNull();

  await tap(/Smash Duplo da Casa.*Ver detalhes/);
  expect(screen.getByRole('button', { name: /Adicionar à sacola/ })).toBeDisabled();
  await fireEvent.press(screen.getByTestId('dish-morph-backdrop'));
  expect(screen.queryByTestId('dish-morph-dialog')).toBeNull();
  await tap(/Smash Duplo da Casa.*Ver detalhes/);
  await tap('Voltar');
  expect(screen.queryByTestId('dish-morph-dialog')).toBeNull();
  expect(screen.getByDisplayValue('Smash')).toBeOnTheScreen();
}, 20_000);

test('morph sem geometria nativa válida usa fade e volta pelo Back sem alterar a sacola', async () => {
  mockReduced = false;
  jest.mocked(withTiming).mockClear();
  await render(<Lab/>);
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  await fill('Buscar no cardápio', 'Smash');
  await tap(/Smash Duplo da Casa.*Ver detalhes/);
  await waitFor(() => expect(screen.getByRole('button', { name: /Adicionar à sacola/ })).toBeOnTheScreen());
  expect(jest.mocked(withTiming)).toHaveBeenCalledWith(1, { duration: 275 }, expect.any(Function));
  await fireEvent(screen.getByTestId('renaissance-panels'), 'requestClose');
  await waitFor(() => expect(screen.queryByTestId('dish-morph-dialog')).toBeNull());
  expect(jest.mocked(withTiming)).toHaveBeenCalledWith(0, { duration: 205 }, expect.any(Function));
  expect(screen.getByDisplayValue('Smash')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /Ver sacola/ })).toBeNull();
}, 20_000);

test('Renaissance padrão mostra apenas parceiros; o morph e a carteira não dependem do Guia', async () => {
  await render(<Lab guideStudy={false} />);
  expect(screen.getAllByRole('tab').map(button => button.props.accessibilityLabel)).toEqual(['Início','Clube','Diário','Perfil']);
  expect(screen.queryByRole('button',{name:'Abrir mapa'})).toBeNull();
  expect(screen.queryByRole('button',{name:'Guia local'})).toBeNull();
  expect(screen.queryByText('Roteiros e coleções')).toBeNull();
  await fill('Buscar restaurante ou cozinha','Café Aloa');
  expect(screen.getByText(/Nenhum restaurante encontrado/)).toBeOnTheScreen();
  await fill('Buscar restaurante ou cozinha','');
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  expect(screen.queryByRole('button',{name:'Conteúdo'})).toBeNull();
  await fill('Buscar no cardápio','Smash');
  await tap(/Smash Duplo da Casa.*Ver detalhes/);
  expect(screen.getByTestId('dish-morph-dialog')).toBeOnTheScreen();
  await tap('Fechar detalhes do prato');
  expect(screen.getByDisplayValue('Smash')).toBeOnTheScreen();
  await tap('Voltar');
  await tab('Perfil');
  expect(screen.queryByRole('button',{name:'Coleções'})).toBeNull();
  await tap('Formas de pagamento');
  expect(within(screen.getByTestId('renaissance-panels')).getByText('Formas de pagamento')).toBeOnTheScreen();
}, 20_000);

test('rota Expo antiga de Explorar retorna à Home padrão sem montar o Guia', async () => {
  await render(<Lab initial={1} guideStudy={false}/>);
  await waitFor(()=>expect(screen.getByRole('tab',{name:'Início'}).props.accessibilityState.selected).toBe(true));
  expect(screen.queryByText('Guia local')).toBeNull();
  expect(screen.getByLabelText('Buscar restaurante ou cozinha')).toBeOnTheScreen();
});

test('Diário editorial folheia somente meses registrados e busca em todo o caderno', async () => {
  await render(<Lab initial={3} guideStudy={false}/>);
  expect(screen.queryByTestId('journal-month-calendar')).toBeNull();
  await tap('Registrar experiência');
  await fill('Nome do lugar', 'Café de novembro');
  await fill('Prato (opcional)', 'Tapioca antiga');
  await fill('Data da visita', '12/11/2026');
  await tap('Salvar experiência');
  await tap('Registrar experiência');
  await fill('Nome do lugar', 'Cantina de dezembro');
  await fill('Prato (opcional)', 'Caldo recente');
  await fill('Data da visita', '03/12/2026');
  await tap('Salvar experiência');
  expect(screen.getByTestId('journal-month-calendar').props.accessibilityLabel).toContain('dia 3, 1 registro');
  expect(screen.getByText('Dezembro de 2026')).toBeOnTheScreen();
  expect(screen.getByText('Caldo recente')).toBeOnTheScreen();
  expect(screen.queryByText('Tapioca antiga')).toBeNull();
  await tap('Mês anterior');
  expect(screen.getByText('Novembro de 2026')).toBeOnTheScreen();
  expect(screen.getByTestId('journal-month-calendar').props.accessibilityLabel).toContain('dia 12, 1 registro');
  expect(screen.getByText('Tapioca antiga')).toBeOnTheScreen();
  expect(screen.queryByText('Caldo recente')).toBeNull();
  expect(screen.getByRole('button', { name: 'Mês anterior' })).toBeDisabled();
  await fill('Buscar no Diário', 'caldo');
  expect(screen.getByText('Caldo recente')).toBeOnTheScreen();
  expect(screen.queryByText('Tapioca antiga')).toBeNull();
  await fill('Buscar no Diário', '');
  expect(screen.getByText('Tapioca antiga')).toBeOnTheScreen();
}, 20_000);


test('Diário mostra foto local existente e não inventa imagem para registro sem foto', async () => {
  const app = await render(<Lab initial={3}/>);
  await tap('Registrar experiência');
  await fill('Nome do lugar', 'Cantina com registro fotográfico');
  await fill('Impressões', 'Somente um dado fictício.');
  await tap('Salvar experiência');
  expect(screen.queryByTestId('journal-record-photo')).toBeNull();
  await app.unmount();
  const photo = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAACAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDlaKKK4TuP/9k=';
  const snapshots = [...mockFiles.entries()].flatMap(([key, raw]) => {
    try { const data = JSON.parse(raw); return data.journal?.entries?.length ? [{ key, data }] : []; }
    catch { return []; }
  }).sort((a, b) => b.data.revision - a.data.revision);
  const latest = snapshots[0];
  const id = latest.data.journal.entries[0].id;
  latest.data.journal.details[id].photo = photo;
  mockFiles.set(latest.key, JSON.stringify(latest.data));
  await render(<Lab initial={3}/>);
  const image = screen.getByTestId('journal-record-photo');
  expect(image.props.source.uri).toBe(photo);
  expect(screen.getByText('Somente um dado fictício.')).toBeOnTheScreen();
  await fireEvent(image, 'error', { nativeEvent: { error: 'Indisponível' } });
  expect(screen.queryByTestId('journal-record-photo')).toBeNull();
}, 15_000);

test('Home de parceiros recolhe o cartaz no vazio e oferece alternativas explicitamente fora da busca', async () => {
  await render(<Lab guideStudy={false}/>);
  expect(screen.queryByRole('button',{name:'Sushi'})).toBeNull();
  await fill('Buscar restaurante ou cozinha','nenhum-resultado-qa');
  expect(screen.getByTestId('home-no-results')).toBeOnTheScreen();
  const alternatives=within(screen.getByTestId('home-recovery-places'));
  expect(alternatives.getByText('Fora da sua busca · Limoeiro do Norte')).toBeOnTheScreen();
  expect(alternatives.getByRole('button',{name:/Ver cardápio de Brasa do Vale Burger/})).toBeOnTheScreen();
  expect(alternatives.getByRole('button',{name:/Ver cardápio de Marmitaria Raiz/})).toBeOnTheScreen();
  expect(alternatives.queryByText('Café Aloa')).toBeNull();
  expect(screen.queryByTestId('restaurant-posters')).toBeNull();
  await tap('Remover busca nenhum-resultado-qa');
  expect(screen.queryByTestId('home-no-results')).toBeNull();
  expect(screen.getByTestId('restaurant-posters')).toBeOnTheScreen();
});

test('recolhimento nativo da campanha usa a altura medida e movimento funcional', async () => {
  mockReduced=false;
  jest.mocked(withTiming).mockClear();
  await render(<Lab guideStudy={false}/>);
  await fireEvent(screen.getByTestId('restaurant-posters'),'layout',{nativeEvent:{layout:{x:0,y:128,width:354,height:154}}});
  await fill('Buscar restaurante ou cozinha','nenhum-resultado-qa');
  expect(jest.mocked(withTiming)).toHaveBeenCalledWith(0,expect.objectContaining({duration:180}));
  await tap('Remover busca nenhum-resultado-qa');
  expect(jest.mocked(withTiming)).toHaveBeenCalledWith(154,expect.objectContaining({duration:180}));
});

test('praça sem parceiros da Home normal oferece Diário e cidade sem sugerir pedidos',async()=>{
  await render(<Lab guideStudy={false}/>);
  await tap('Cidade, Limoeiro do Norte');
  await tap('Tabuleiro do Norte');
  expect(screen.getByText('Ainda não há restaurantes em Tabuleiro do Norte.')).toBeOnTheScreen();
  expect(screen.queryByTestId('restaurant-posters')).toBeNull();
  expect(screen.queryByTestId('home-recovery-places')).toBeNull();
  await tap('Abrir meu Diário');
  expect(screen.getByRole('tab',{name:'Diário'})).toBeSelected();
});

test('Quero Provar vazio recupera parceiros abertos e ficha guarda no mesmo destino', async () => {
  await render(<Lab initial={4} />);
  await tap('Quero Provar (0)');
  expect(screen.getByText('Experimente hoje')).toBeOnTheScreen();
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  await tap('Salvar Brasa do Vale Burger em Quero Provar');
  expect(screen.getByText('Salvo em Quero Provar')).toBeOnTheScreen();
  await tap('Ver Quero Provar');
  expect(screen.getByText('Você guardou esta casa')).toBeOnTheScreen();
  expect(screen.getByRole('button',{name:'Remover Brasa do Vale Burger em Quero Provar'})).toBeOnTheScreen();
});

test('ordem dos favoritos no caderno Expo persiste sem mudar as escolhas', async () => {
  const app=await render(<Lab initial={0} guideStudy={false}/>);
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  await tap('Favoritar');
  await tap('Voltar');
  await tap(/Ver cardápio de Marmitaria Raiz/);
  await tap('Favoritar');
  await tap('Voltar');
  await tab('Perfil');
  await tap('Favoritos');
  await tap('Editar ordem de restaurantes favoritos');
  await tap('Mover Marmitaria Raiz para cima');
  await tap('Salvar ordem');
  expect(screen.getByText('Ordem dos favoritos salva')).toBeOnTheScreen();
  expect([...mockFiles.values()].some(raw=>raw.includes('"favoriteStores":["rest-02","rest-01"]'))).toBe(true);
  await app.unmount();
  await render(<Lab initial={4} guideStudy={false}/>);
  await tap('Favoritos');
  await tap('Editar ordem de restaurantes favoritos');
  expect(screen.getByRole('button',{name:'Mover Marmitaria Raiz para cima'})).toBeDisabled();
});

test('ficha mostra Sua história aqui apenas após visita da casa e antes das avaliações',async()=>{
  await render(<Lab guideStudy={false}/>);
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  expect(screen.queryByTestId('store-visit-memory')).toBeNull();
  await tap('Registrar visita');
  await fill('Prato (opcional)','Memória QA da casa');
  await fill('Impressões','Nota particular não pertence ao cabeçalho');
  await tap('Salvar experiência');
  await tab('Início');
  await tap(/Ver cardápio de Brasa do Vale Burger/);
  const memory=within(screen.getByTestId('store-visit-memory'));
  expect(memory.getByText('Sua história aqui')).toBeOnTheScreen();
  expect(memory.getByText('Memória QA da casa')).toBeOnTheScreen();
  expect(memory.queryByText('Nota particular não pertence ao cabeçalho')).toBeNull();
  await tap('Avaliações');
  expect(screen.getAllByTestId('store-visit-memory')).toHaveLength(1);
  await tap('Voltar');
  await tap(/Ver cardápio de Marmitaria Raiz/);
  expect(screen.queryByTestId('store-visit-memory')).toBeNull();
});

test('passaporte nativo tem folha real do piloto e insígnia seguinte verificável sem gastar', async () => {
  await render(<Lab initial={4} guideStudy={false}/>);
  await tap('Passaporte');
  expect(screen.getByText('Cidade do piloto')).toBeOnTheScreen();
  expect(screen.getByText('Aguardando seu registro')).toBeOnTheScreen();
  await tap('Voltar');
  await tap('Insígnias');
  expect(screen.getByText('Sua próxima insígnia')).toBeOnTheScreen();
  expect(screen.getByRole('button',{name:'Registrar próxima experiência'})).toBeOnTheScreen();
});
