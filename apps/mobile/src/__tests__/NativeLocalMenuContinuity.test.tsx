import { useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { getPrototypeQuantityLimit, SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { PrototypeProvider } from '../PrototypeContext';
import { NativeLocalMenu, type LocalSelection } from '../components/NativeLocalMenu';

let mockReduced = true;
let mockFinish: ((finished: boolean) => void) | undefined;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View, createAnimatedComponent: (component: unknown) => component },
  cancelAnimation: jest.fn(),
  runOnJS: (fn: unknown) => fn,
  useAnimatedStyle: () => ({}),
  useEvent: () => jest.fn(),
  useReducedMotion: () => mockReduced,
  useSharedValue: (value: unknown) => require('react').useRef({ value }).current,
  withTiming: (value: unknown, _: unknown, callback?: (finished: boolean) => void) => {
    if (callback) mockFinish = callback;
    return value;
  },
}));
jest.mock('react-native/Libraries/ReactNative/RendererProxy', () => ({ findNodeHandle: () => null }));
jest.mock('../components/KomaIcon', () => ({ KomaIcon: () => null, komaCategoryIcon: () => 'restaurant' }));
jest.mock('../components/KomaNativeEditorialArt', () => ({ KomaCatalogArt: () => null }));
jest.mock('../components/NativeKomiMotion', () => ({
  NativeMotionGlyph: ({ children }: { children: React.ReactNode }) => children,
}));

const restaurant = SYNTHETIC_RESTAURANTS.find(({ id }) => id === 'rest-01')!;
const dish = restaurant.menu[0];
const modal = () => screen.getByTestId('native-local-menu');
const list = () => screen.getByTestId('native-menu-list', { includeHiddenElements: true });

function Journey({ onClose, onSelection, startOnDish = false, returnToResults = false }: {
  onClose: () => void;
  onSelection: (value: LocalSelection) => void;
  startOnDish?: boolean;
  returnToResults?: boolean;
}) {
  const [selection, setSelection] = useState<LocalSelection | null>({ restaurant, item: startOnDish ? dish : undefined, returnToResults });
  const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 24, bottom: 24, left: 0, right: 0 } };
  return <SafeAreaProvider initialMetrics={metrics}><PrototypeProvider><NativeLocalMenu theme="light" selection={selection}
    onSelection={value => { onSelection(value); setSelection(value); }}
    onClose={() => { onClose(); setSelection(null); }} onAdd={() => true} /></PrototypeProvider></SafeAreaProvider>;
}

afterEach(() => {
  mockReduced = true;
  mockFinish = undefined;
  jest.restoreAllMocks();
});

it('mantém a mesma lista nativa, consulta e categoria ao voltar de prato e informações', async () => {
  jest.spyOn(Keyboard, 'isVisible').mockReturnValue(false);
  const onClose = jest.fn();
  const onSelection = jest.fn();
  await render(<Journey onClose={onClose} onSelection={onSelection} />);
  const originalList = list();
  await fireEvent.press(screen.getByRole('button', { name: dish.category }));
  await fireEvent.changeText(screen.getByLabelText('Buscar no cardápio'), dish.name);
  const row = screen.getByRole('button', { name: new RegExp(dish.name) });
  await fireEvent.press(row);
  expect(onSelection).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('header', { name: dish.name })).toBeVisible();
  expect(screen.queryByLabelText('Buscar no cardápio')).toBeNull();
  expect(list()).toBe(originalList);
  await fireEvent(modal(), 'onRequestClose');
  expect(onClose).not.toHaveBeenCalled();
  expect(list()).toBe(originalList);
  expect(screen.getByLabelText('Buscar no cardápio')).toHaveProp('value', dish.name);
  expect(screen.getByRole('button', { name: dish.category, selected: true })).toBeVisible();

  await fireEvent.press(screen.getByRole('button', { name: 'Informações da loja' }));
  expect(screen.getByTestId('native-restaurant-info-sheet')).toBeVisible();
  expect(screen.getByRole('header', { name: 'Informações da loja' })).toBeVisible();
  expect(screen.queryByLabelText('Buscar no cardápio')).toBeNull();
  await fireEvent(modal(), 'onRequestClose');
  expect(screen.queryByTestId('native-restaurant-info-sheet')).toBeNull();
  expect(list()).toBe(originalList);
  expect(screen.getByLabelText('Buscar no cardápio')).toHaveProp('value', dish.name);
});

it('prioriza fechar o teclado no voltar e bloqueia dois fechamentos na mesma transição Android', async () => {
  const platform = jest.replaceProperty(Platform, 'OS', 'android');
  const keyboard = jest.spyOn(Keyboard, 'isVisible').mockReturnValue(true);
  const dismissKeyboard = jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});
  const onClose = jest.fn();
  mockReduced = false;
  try {
    await render(<Journey onClose={onClose} onSelection={jest.fn()} />);
    const requestBack = modal().props.onRequestClose as () => void;
    await act(() => { requestBack(); });
    expect(dismissKeyboard).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    keyboard.mockReturnValue(false);
    await act(() => { requestBack(); requestBack(); });
    expect(onClose).not.toHaveBeenCalled();
    await act(() => { mockFinish?.(true); mockFinish?.(true); });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('native-local-menu')).toBeNull();
  } finally {
    platform.restore();
  }
});


it('separa disponibilidade, permite consulta e mantém a lista longe da dock', async () => {
  jest.spyOn(Keyboard, 'isVisible').mockReturnValue(false);
  await render(<Journey onClose={jest.fn()} onSelection={jest.fn()} />);
  const available = restaurant.menu.find(item => getPrototypeQuantityLimit(item) > 0 && !!item.description)!;
  const unavailable = restaurant.menu.find(item => getPrototypeQuantityLimit(item) <= 0)!;
  expect(screen.getByText(available.description!)).toHaveProp('numberOfLines', 2);
  expect(screen.getByRole('button', { name: new RegExp(available.name) })).toHaveProp('accessibilityLabel', expect.stringContaining('Ver detalhes'));
  expect(screen.getByTestId('native-menu-categories')).toHaveProp('horizontal', true);
  const unavailableRow = screen.getByRole('button', { name: new RegExp(unavailable.name + '.*Indisponível para pedido') });
  await fireEvent.press(unavailableRow);
  expect(screen.getByTestId('native-dish-detail')).toBeOnTheScreen();
  expect(screen.getByRole('header', { name: unavailable.name })).toBeVisible();
  expect(screen.queryByRole('button', { name: /Adicionar à sacola/ })).toBeNull();
  await fireEvent(modal(), 'onRequestClose');
  expect(screen.getByRole('button', { name: new RegExp(unavailable.name) })).toBeOnTheScreen();
});


it('volta direto do prato de busca para os resultados somente quando autorizado pela origem', async () => {
  const platform = jest.replaceProperty(Platform, 'OS', 'android');
  jest.spyOn(Keyboard, 'isVisible').mockReturnValue(false);
  const onClose = jest.fn();
  const onSelection = jest.fn();
  try {
    await render(<Journey onClose={onClose} onSelection={onSelection} startOnDish returnToResults />);
    expect(screen.getByRole('button', { name: 'Voltar aos resultados' })).toBeVisible();
    await fireEvent(modal(), 'onRequestClose');
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSelection).not.toHaveBeenCalled();
  } finally { platform.restore(); }
});


it('fecha informações pelo arrasto longo e mantém o cardápio, mesmo com redução de movimento', async () => {
  const onClose = jest.fn();
  await render(<Journey onClose={onClose} onSelection={jest.fn()} />);
  const originalList = list();
  await fireEvent.press(screen.getByRole('button', { name: 'Informações da loja' }));
  const detector = getByGestureTestId('native-restaurant-info-drag');
  await act(() => fireGestureHandler(detector, [
    { state: State.BEGAN, translationY: 0, velocityY: 0 },
    { state: State.ACTIVE, translationY: 16, velocityY: 120 },
    { state: State.END, translationY: 27, velocityY: 120 },
  ]));
  expect(screen.getByTestId('native-restaurant-info-sheet')).toBeVisible();
  await act(() => fireGestureHandler(detector, [
    { state: State.BEGAN, translationY: 0, velocityY: 0 },
    { state: State.ACTIVE, translationY: 110, velocityY: 400 },
    { state: State.CANCELLED, translationY: 140, velocityY: 400 },
  ]));
  expect(screen.getByTestId('native-restaurant-info-sheet')).toBeVisible();
  await act(() => fireGestureHandler(detector, [
    { state: State.BEGAN, translationY: 0, velocityY: 0 },
    { state: State.ACTIVE, translationY: 64, velocityY: 400 },
    { state: State.END, translationY: 140, velocityY: 400 },
  ]));
  expect(screen.queryByTestId('native-restaurant-info-sheet')).toBeNull();
  expect(list()).toBe(originalList);
  expect(onClose).not.toHaveBeenCalled();
});
