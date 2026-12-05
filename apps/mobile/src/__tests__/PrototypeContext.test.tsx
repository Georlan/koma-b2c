import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert, Button, Text } from 'react-native';
import { simulatePrototypeOrder } from '@koma-b2c/api-client';
import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { PrototypeProvider, usePrototype } from '../PrototypeContext';

jest.mock('@koma-b2c/api-client', () => ({
  ...jest.requireActual('@koma-b2c/api-client'),
  simulatePrototypeOrder: jest.fn(),
}));
jest.mock('expo-haptics', () => ({
  NotificationFeedbackType: { Success: 'success' },
  notificationAsync: jest.fn().mockResolvedValue(undefined),
}));

const brasa = SYNTHETIC_RESTAURANTS.find(({ id }) => id === 'rest-01')!;
const marmitaria = SYNTHETIC_RESTAURANTS.find(({ id }) => id === 'rest-02')!;
const lemonade = brasa.menu.find(({ id }) => id === 'item-04')!;
const meal = marmitaria.menu.find(({ id }) => id === 'item-03')!;
const simulate = jest.mocked(simulatePrototypeOrder);

function CartProbe() {
  const { addToCart, bag, checkout, order } = usePrototype();
  return (
    <>
      <Button title="Adicionar limonada" onPress={() => addToCart(brasa, lemonade, {})} />
      <Button title="Tentar marmita sem acompanhamento" onPress={() => addToCart(marmitaria, meal, { sizeId: 'sz-m' })} />
      <Button title="Adicionar marmita configurada" onPress={() => addToCart(marmitaria, meal, { sizeId: 'sz-m', addonIds: ['ad-baiao'] })} />
      <Button title="Enviar duas vezes" onPress={() => { void checkout(); void checkout(); }} />
      <Text>{bag?.lines.map((line) => line.item.name).join(', ') ?? 'Sacola vazia'}</Text>
      {order && <Text>{order.fulfillment_status}</Text>}
    </>
  );
}

beforeEach(() => {
  simulate.mockReset();
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('exige acompanhamento e mantém a sacola até a troca ser confirmada', async () => {
  const confirm = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await render(<PrototypeProvider><CartProbe /></PrototypeProvider>);

  await fireEvent.press(screen.getByText('Adicionar limonada'));
  await fireEvent.press(screen.getByText('Tentar marmita sem acompanhamento'));
  expect(confirm).not.toHaveBeenCalled();
  expect(screen.getByText(lemonade.name)).toBeOnTheScreen();

  await fireEvent.press(screen.getByText('Adicionar marmita configurada'));
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(screen.getByText(lemonade.name)).toBeOnTheScreen();

  await act(async () => {
    confirm.mock.calls[0][2]?.find(({ text }) => text === 'Trocar sacola')?.onPress?.();
  });
  expect(screen.queryByText(lemonade.name)).toBeNull();
  expect(screen.getByText(meal.name)).toBeOnTheScreen();
});

test('envia uma única simulação e atualiza estado após confirmação do servidor', async () => {
  simulate.mockResolvedValue({
    order_id: 'example-order',
    restaurant_id: brasa.id,
    total_cents: lemonade.priceCents,
    fulfillment_modality: 'delivery',
    lines: [],
    simulated: true,
    payment_executed: false,
    payment_status: 'SIMULATED_CONFIRMED',
    fulfillment_status: 'AWAITING_RESTAURANT_ACCEPTANCE',
  });
  await render(<PrototypeProvider><CartProbe /></PrototypeProvider>);

  await fireEvent.press(screen.getByText('Adicionar limonada'));
  await fireEvent.press(screen.getByText('Enviar duas vezes'));
  await waitFor(() => expect(screen.getByText('AWAITING_RESTAURANT_ACCEPTANCE')).toBeOnTheScreen());

  expect(screen.getByText('Sacola vazia')).toBeOnTheScreen();
  expect(simulate).toHaveBeenCalledTimes(1);
  expect(simulate).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
    restaurant_id: brasa.id,
    expected_total_cents: lemonade.priceCents,
    lines: [expect.objectContaining({ item_id: lemonade.id, quantity: 1 })],
  }), expect.stringMatching(/^[\w-]{16,128}$/));
});

test('pause after adding blocks checkout without discarding the bag', async () => {
  const before = brasa.marketplace;
  try {
    await render(<PrototypeProvider><CartProbe /></PrototypeProvider>);
    await fireEvent.press(screen.getByText('Adicionar limonada'));
    brasa.marketplace = { ...before, onlineOrdersPaused: true };
    await fireEvent.press(screen.getByText('Enviar duas vezes'));
    expect(simulate).not.toHaveBeenCalled();
    expect(screen.getByText(lemonade.name)).toBeOnTheScreen();
  } finally {
    brasa.marketplace = before;
  }
});
