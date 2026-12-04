import { DOCK, dockContour, dockGlyphFrame, dockLift, dockSpring } from '@koma-b2c/domain/prototype-dock-motion';

test('the cutout follows the disc center and stays inside compact viewports', () => {
  for (const width of [320, 360, 390]) {
    for (let i = 0; i < 5; i += .25) {
      const center = Math.min(4.5, i + .5) * width / 5;
      const path = dockContour(width, center);
      expect(path).toContain(`27 ${center} 27C`);
      expect(path).not.toMatch(/NaN|H-/);
    }
  }
  expect(DOCK.size).toBe(46);
  expect(DOCK.duration).toBe(360);
});

test('critical damping is continuous and monotonic without overshoot', () => {
  const samples = Array.from({ length: 101 }, (_, i) => dockSpring(i / 100));
  expect(samples[0]).toBe(0);
  expect(samples.at(-1)).toBe(1);
  expect(samples.every((value, i) => value >= (samples[i - 1] ?? 0) && value <= 1)).toBe(true);
  expect(dockLift(1, 1)).toBe(1);
  expect(dockLift(1, 2)).toBe(0);
});

test('oculta apenas o ícone intermediário durante colisão e mantém as pontas da viagem', () => {
  for (const step of [64, 72, 78, 86]) {
    expect(dockGlyphFrame(2, 2, 0, 4, step)).toEqual({ opacity: 0, lift: 0 });
    expect(dockGlyphFrame(2, 1, 0, 4, step)).toEqual({ opacity: 1, lift: 0 });
    expect(dockGlyphFrame(4, 4, 0, 4, step)).toEqual({ opacity: 1, lift: 1 });
  }
});
