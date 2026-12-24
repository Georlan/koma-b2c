import { dishMorphGeometry } from '../renaissance/dish-morph-geometry';

const viewport = { x: 0, y: 60, width: 390, height: 780 };
const row = { x: 16, y: 200, width: 358, height: 84 };
const dialog = { x: 12, y: 94, width: 366, height: 700 };
const thumbnail = { x: 16, y: 216, width: 52, height: 44 };
const hero = { x: 26, y: 170, width: 338, height: 155 };

test('FLIP mede o centro e a escala da linha para a ficha e da foto para o hero', () => {
  const geometry = dishMorphGeometry(viewport, row, dialog, thumbnail, hero)!;
  expect(geometry.surface).toEqual({
    translateX: 0, translateY: -202, scaleX: 358 / 366, scaleY: 84 / 700,
  });
  expect(geometry.photo).toEqual({
    frame: { x: 26, y: 110, width: 338, height: 155 },
    inverse: { translateX: -153, translateY: -9.5, scaleX: 52 / 338, scaleY: 44 / 155 },
  });
});

test('retira voo da foto se ela sumiu no scroll, mas conserva o morph de superfície', () => {
  const geometry = dishMorphGeometry(viewport, row, dialog, thumbnail, { ...hero, y: -70 });
  expect(geometry?.surface).toBeDefined();
  expect(geometry?.photo).toBeUndefined();
});

test('não inventa geometria para origem desmontada, zero, não finita ou fora da tela', () => {
  expect(dishMorphGeometry(viewport, null, dialog)).toBeNull();
  expect(dishMorphGeometry(viewport, { ...row, width: 0 }, dialog)).toBeNull();
  expect(dishMorphGeometry(viewport, { ...row, x: Number.NaN }, dialog)).toBeNull();
  expect(dishMorphGeometry(viewport, { ...row, y: -100 }, dialog)).toBeNull();
});
