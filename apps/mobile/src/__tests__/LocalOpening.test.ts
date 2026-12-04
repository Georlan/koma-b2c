import { LOCAL_OPENING_FRAMES, LOCAL_OPENING_MS, openingFrame, ticketShape } from '@koma-b2c/domain/prototype-local-opening';

test('enquadra o sprite original e só imprime depois do gesto', () => {
  expect(openingFrame(0).w).toBeGreaterThan(430);
  expect(LOCAL_OPENING_FRAMES[openingFrame(0).frame]).toBe('look1-00');
  expect(openingFrame(710).paper).toBe(0);
  expect(openingFrame(890).paper).toBeGreaterThan(0);
  expect(openingFrame(910).print).toBe(0);
  expect(openingFrame(1300).print).toBe(1);
  expect(ticketShape(1)).toContain('V523');
});

test('não estica o ciclo nem deixa uma faixa atrás da transição', () => {
  expect(openingFrame(1300).w).toBe(108);
  expect(openingFrame(1660).curtain).toBe(0);
  expect(openingFrame(1850).curtain).toBe(1);
  expect(LOCAL_OPENING_MS).toBe(1900);
});
