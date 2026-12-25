import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { Dimensions, StyleSheet, View } from 'react-native';
import { withTiming } from 'react-native-reanimated';
import { RENAISSANCE_CATALOG } from '@koma-b2c/domain/renaissance-catalog';
import { RENAISSANCE_HOME_INKS, RENAISSANCE_FACADE_INKS } from '@koma-b2c/design-tokens/renaissance';
import { DockItem, HomeVenueRow } from '../renaissance/ui';

jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');
  return {
    __esModule: true, default: { View, createAnimatedComponent: (c: unknown) => c }, createAnimatedComponent: (c: unknown) => c,
    useSharedValue: (value: number) => require('react').useRef({ value }).current,
    useAnimatedStyle: (style: () => unknown) => style(),
    useReducedMotion: () => false,
    interpolate: (value: number) => value,
    Easing: { bezier: () => (value: number) => value },
    cancelAnimation: jest.fn(),
    withSequence: (...values: unknown[]) => values.at(-1),
    withTiming: jest.fn((value: number) => value),
  };
});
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
  expect(within(club).getByTestId('renaissance-dock-ticket-shape', decoration).props.fill).toBeNull();
  const touch = StyleSheet.flatten(club.props.style);
  expect(touch.minWidth).toBe(44);
  expect(touch.minHeight).toBeGreaterThanOrEqual(64);
  await fireEvent.press(club);
  expect(onClub).toHaveBeenCalledTimes(1);
  expect(onHome).not.toHaveBeenCalled();
  await app.rerender(tabs(true));
  expect(screen.queryByTestId('renaissance-dock-current-mark', decoration)).toBeNull();
  const activeClub=screen.getByRole('tab', { name: 'Clube', selected: true });
  expect(activeClub).toBeOnTheScreen();
  expect(within(activeClub).getByTestId('renaissance-dock-ticket-shape', decoration).props.fill).not.toBeNull();
});

test('dock anima só ao trocar aba em 200ms, recolhe o ticket e mantém teclas estáveis', async () => {
  const move = jest.mocked(withTiming);
  const tab = (club: boolean, reducedMotion = false) => <View>
    <DockItem name="home" label="Início" selected={!club} center={false} reducedMotion={reducedMotion} onPress={jest.fn()}/>
    <DockItem name="club-pass" label="Clube" selected={club} center reducedMotion={reducedMotion} onPress={jest.fn()}/>
  </View>;
  move.mockClear();
  const app = await render(tab(false));
  expect(move).not.toHaveBeenCalled();
  move.mockClear();
  await app.rerender(tab(false));
  expect(move).not.toHaveBeenCalled();
  await app.rerender(tab(true));
  expect(move).toHaveBeenCalledWith(12, expect.objectContaining({ duration: 200 }));
  expect(move).toHaveBeenCalledWith(0, expect.objectContaining({ duration: 200 }));
  expect(move).toHaveBeenCalledWith(1, expect.objectContaining({ duration: 200 }));
  move.mockClear();
  await app.rerender(tab(false));
  expect(move).toHaveBeenCalledWith(-9, expect.objectContaining({ duration: 200 }));
  expect(move).toHaveBeenCalledWith(1, expect.objectContaining({ duration: 200 }));
  expect(StyleSheet.flatten(screen.getByText('Início').props.style).transform).toBeUndefined();
  expect(StyleSheet.flatten(screen.getByRole('tab', { name: 'Início' }).props.style).transform).toBeUndefined();
  move.mockClear();
  await app.rerender(tab(true, true));
  expect(move).not.toHaveBeenCalled();
  expect(screen.getByRole('tab', { name: 'Clube', selected: true })).toBeOnTheScreen();
});

test('dock expande somente a cápsula ativa sem mover a região tocável ou o bilhete do Clube', async () => {
  await render(<View>
    <DockItem name="home" label="Início" selected center={false} onPress={jest.fn()}/>
    <DockItem name="club-pass" label="Clube" selected={false} center onPress={jest.fn()}/>
  </View>);
  const home = screen.getByRole('tab', { name:'Início', selected:true });
  const club = screen.getByRole('tab', { name:'Clube', selected:false });
  expect(within(home).getByTestId('renaissance-dock-pill', decoration)).toBeTruthy();
  expect(within(home).getByTestId('renaissance-dock-label').props.accessibilityElementsHidden).toBe(false);
  expect(within(club).getByTestId('renaissance-dock-label', decoration).props.accessibilityElementsHidden).toBe(true);
  expect(StyleSheet.flatten(home.props.style).transform).toBeUndefined();
  expect(within(club).getByTestId('renaissance-dock-ticket', decoration)).toBeTruthy();
});


test.each([{ width: 320, fontScale: 1, height: 64 }, { width: 390, fontScale: 1, height: 64 },
  { width: 390, fontScale: 1.5, height: 78 }])(
  'dock mantém alvo estável em $width dp com fonte $fontScale', async ({ width, fontScale, height }) => {
    const original = Dimensions.get.bind(Dimensions);
    const spy = jest.spyOn(Dimensions, 'get').mockImplementation(dimension => {
      const current = original(dimension);
      return dimension === 'window' ? { ...current, width, fontScale } : current;
    });
    try {
      await render(<View>
        <DockItem name="home" label="Início" selected center={false} slotWidth={width / 4} onPress={jest.fn()}/>
        <DockItem name="club-pass" label="Clube" selected={false} center slotWidth={width / 4} onPress={jest.fn()}/>
      </View>);
      const tabs = screen.getAllByRole('tab');
      for (const tab of tabs) {
        const style = StyleSheet.flatten(tab.props.style);
        expect(style.minHeight).toBe(height);
        expect(style.minWidth).toBe(44);
        expect(style.transform).toBeUndefined();
      }
      expect(within(tabs[0]).getByTestId('renaissance-dock-label').props.accessibilityElementsHidden).toBe(false);
      expect(within(tabs[1]).getByTestId('renaissance-dock-label', decoration).props.accessibilityElementsHidden).toBe(true);
    } finally {
      spy.mockRestore();
    }
  }
);

test('linha operacional mostra mínimo, prazo e taxa só quando catálogo fornece valores explícitos',async()=>{
  const base=restaurant('rest-01');
  const store={...base,marketplace:{...base.marketplace,deliveryEstimateMinutes:{min:20,max:35},deliveryFeeCents:0,commercialInfo:{minimumOrderCents:2500}}};
  const app=await render(<HomeVenueRow store={store} editorial={false} saved={false} onOpen={jest.fn()} onSave={()=>true}/>);
  expect(screen.getByText('20–35 min · Entrega grátis')).toBeOnTheScreen();
  expect(screen.getByText(/Mín\. R[$]\s*25,00/)).toBeOnTheScreen();
  const row=screen.getByRole('button',{name:/Ver cardápio de Brasa.*20–35 min.*Mín\. R[$]\s*25,00/});
  expect(row).toBeOnTheScreen();
  await app.rerender(<HomeVenueRow store={{...store,isOpen:false}} editorial={false} saved={false} onOpen={jest.fn()} onSave={()=>true}/>);
  expect(screen.queryByText(/Mín\./)).toBeNull();expect(screen.queryByText(/20–35 min/)).toBeNull();
  await app.rerender(<HomeVenueRow store={{...store,marketplace:{...store.marketplace,commercialInfo:{minimumOrderCents:0}}}} editorial={false} saved={false} onOpen={jest.fn()} onSave={()=>true}/>);
  expect(screen.getByText('Sem mínimo')).toBeOnTheScreen();
});
