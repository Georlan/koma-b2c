import { useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { PrototypeProvider } from '../PrototypeContext';
import { NativeLocalMenu, type LocalSelection } from '../components/NativeLocalMenu';

let mockReduced = true;
let mockFinish: ((finished: boolean) => void) | undefined;
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View },
  cancelAnimation: jest.fn(),
  runOnJS: (fn: unknown) => fn,
  useAnimatedStyle: () => ({}),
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

function Journey({ onClose, onSelection, startOnDish = false }: {
  onClose: () => void;
  onSelection: (value: LocalSelection) => void;
  startOnDish?: boolean;
}) {
  const [selection, setSelection] = useState<LocalSelection | null>({ restaurant, item: startOnDish ? dish : undefined });
  return <PrototypeProvider><NativeLocalMenu theme="light" selection={selection}
    onSelection={value => { onSelection(value); setSelection(value); }}
    onClose={() => { onClose(); setSelection(null); }} onAdd={() => true} /></PrototypeProvider>;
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
  expect(screen.getByText('Informações da loja')).toBeVisible();
  expect(screen.queryByLabelText('Buscar no cardápio')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Ver cardápio' }));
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
