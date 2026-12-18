import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { StyleSheet, View } from 'react-native';
import { RENAISSANCE_CATALOG } from '@koma-b2c/domain/renaissance-catalog';
import { RENAISSANCE_HOME_INKS, RENAISSANCE_FACADE_INKS } from '@koma-b2c/design-tokens/renaissance';
import { DockItem, HomeVenueRow } from '../renaissance/ui';

jest.mock('../renaissance/context', () => ({
  useStudio: () => ({ theme: 'dark', p: require('@koma-b2c/design-tokens/renaissance').RENAISSANCE.dark, fonts: true }),
}));
jest.mock('../renaissance/location-header', () => ({}));
jest.mock('../components/NativeHomeRestaurantRow', () => ({}));
jest.mock('../components/NativeKomiSymbol', () => ({
  NativeKomiSymbol: () => null,
  useConfirmedSymbolFeedback: (trigger: () => boolean) => ({ trigger }),
}));

const restaurant = (id: string) => RENAISSANCE_CATALOG.find(store => store.id === id)!;
const decoration = { includeHiddenElements: true };

test('Home tem fachada própria por restaurante, nota verdadeira e status com entrega sem inventar prazo', async () => {
  const onOpen = jest.fn(), onSave = jest.fn(() => true);
  await render(<View>
    <HomeVenueRow store={restaurant('rest-01')} editorial={false} saved={false} onOpen={onOpen} onSave={onSave}/>
    <HomeVenueRow store={restaurant('rest-02')} editorial={false} saved={false} onOpen={onOpen} onSave={onSave}/>
  </View>);
  const red = screen.getByTestId('home-facade-rest-01', decoration);
  const green = screen.getByTestId('home-facade-rest-02', decoration);
  expect(StyleSheet.flatten(red.props.style).backgroundColor).toBe(RENAISSANCE_FACADE_INKS.tomato);
  expect(StyleSheet.flatten(green.props.style).backgroundColor).toBe(RENAISSANCE_FACADE_INKS.palm);
  expect(screen.getAllByText('Aceita pedidos')).toHaveLength(2);
  expect(screen.getByText('4,9')).toBeOnTheScreen();
  expect(screen.queryByText(/min/)).toBeNull();
  const save = screen.getByRole('button', { name: 'Salvar Brasa do Vale Burger em Quero Provar' });
  expect(StyleSheet.flatten(save.props.style)).toMatchObject({ minWidth: 44, minHeight: 44 });
  await fireEvent.press(save);
  expect(onSave).toHaveBeenCalledTimes(1);
  expect(onOpen).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: /^Ver cardápio de Brasa do Vale Burger/ }));
  expect(onOpen).toHaveBeenCalledTimes(1);
});

test('cartão editorial distingue gravura e só no Guia sem confundir com pedido disponível', async () => {
  await render(<HomeVenueRow store={restaurant('guia-aloa')} editorial saved onOpen={jest.fn()} onSave={() => true}/>);
  const art = screen.getByTestId('home-street-guia-aloa', decoration);
  expect(art.props.accessible).toBe(false);
  expect(StyleSheet.flatten(art.props.style).height).toBe(86);
  const item = screen.getByTestId('home-editorial-card');
  expect(StyleSheet.flatten(item.props.style).backgroundColor).toBe(RENAISSANCE_HOME_INKS.dark.editorial);
  expect(within(item).getByText('Só no Guia')).toBeOnTheScreen();
  expect(StyleSheet.flatten(screen.getByText('Café Aloa').props.style).fontFamily).toBe('FrauncesBold');
  expect(screen.getByRole('button', { name: /^Ver detalhes de Café Aloa.*Sem pedidos pelo app/ })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Remover Café Aloa em Quero Provar', selected: true })).toBeOnTheScreen();
});

test('dock usa marca superior só na aba ativa e bilhete decorativo do Clube sem outro alvo de toque', async () => {
  const onHome = jest.fn(), onClub = jest.fn();
  const tabs = (club: boolean) => <View>
    <DockItem name="home" label="Início" selected={!club} center={false} onPress={onHome}/>
    <DockItem name="club-pass" label="Clube" selected={club} center onPress={onClub}/>
  </View>;
  const app = await render(tabs(false));
  const home = screen.getByRole('tab', { name: 'Início', selected: true });
  expect(within(home).getByTestId('renaissance-dock-current-mark', decoration)).toBeTruthy();
  const club = screen.getByRole('tab', { name: 'Clube', selected: false });
  expect(within(club).getByTestId('renaissance-dock-ticket', decoration)).toBeTruthy();
  expect(StyleSheet.flatten(club.props.style)).toMatchObject({ minWidth: 44, minHeight: 64 });
  await fireEvent.press(club);
  expect(onClub).toHaveBeenCalledTimes(1);
  expect(onHome).not.toHaveBeenCalled();
  await app.rerender(tabs(true));
  expect(screen.queryByTestId('renaissance-dock-current-mark', decoration)).toBeNull();
  expect(screen.getByRole('tab', { name: 'Clube', selected: true })).toBeOnTheScreen();
});
