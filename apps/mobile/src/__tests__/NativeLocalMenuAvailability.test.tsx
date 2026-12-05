import { render, screen } from '@testing-library/react-native';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { PrototypeProvider } from '../PrototypeContext';
import { NativeLocalMenu } from '../components/NativeLocalMenu';

jest.mock('../components/KomaIcon', () => ({
  KomaIcon: () => null,
  komaCategoryIcon: () => 'restaurant',
}));
jest.mock('../components/KomaNativeEditorialArt', () => ({ KomaCatalogArt: () => null }));

const source = SYNTHETIC_RESTAURANTS.find(({ id }) => id === 'rest-01')!;
const item = source.menu[0];
const base = { ...source, isOpen: true };
const paused = { ...base, marketplace: { ...base.marketplace, onlineOrdersPaused: true } };

it.each([
  ['não parceiro', { ...base, isPartner: false }, 'Este restaurante não recebe pedidos pelo KÔMI.'],
  ['pausado', paused, 'Pedidos temporariamente indisponíveis.'],
  ['fechado', { ...base, isOpen: false }, 'Restaurante fechado.'],
] as const)('mantém o detalhe navegável sem sugerir compra: %s', async (_, restaurant, reason) => {
  const onAdd = jest.fn();
  await render(<PrototypeProvider><NativeLocalMenu theme="dark" selection={{ restaurant, item }}
    onSelection={jest.fn()} onClose={jest.fn()} onAdd={onAdd} onRegister={jest.fn()} /></PrototypeProvider>);
  expect(screen.getByRole('header', { name: item.name })).toBeOnTheScreen();
  expect(screen.getByText(reason)).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: /Adicionar à sacola/ })).toBeNull();
  expect(screen.getByRole('button', { name: 'Registrar no diário' })).toBeOnTheScreen();
  expect(onAdd).not.toHaveBeenCalled();
});
