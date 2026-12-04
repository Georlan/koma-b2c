import { HOME_EDITORIAL_HIGHLIGHTS, localEditorialMinute, pickHomeEditorial, type HomeEditorialHighlight } from '@koma-b2c/domain/prototype-home-editorial';
const fallback = HOME_EDITORIAL_HIGHLIGHTS[0]!;
const limited: HomeEditorialHighlight = { ...fallback, id: 'regional', cities: ['Russas'], categories: ['Regional'], window: { start: 1080, end: 1200 } };

test('seleção editorial cruza cidade, categoria e janela local sem inferir disponibilidade', () => {
  const entries = [limited, fallback];
  const localMinute = localEditorialMinute(new Date('2026-12-04T21:00:00Z'));
  expect(localMinute).toBe(1080);
  expect(pickHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute })?.id).toBe('regional');
  expect(pickHomeEditorial(entries, { city: 'Russas', categories: ['Marmitaria'], localMinute })?.id).toBe(fallback.id);
  expect(pickHomeEditorial(entries, { city: 'Limoeiro do Norte', categories: ['Regional'], localMinute })?.id).toBe(fallback.id);
  expect(pickHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute: 1200 })?.id).toBe(fallback.id);
  expect(pickHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute: null })?.id).toBe(fallback.id);
  expect(pickHomeEditorial([limited], { city: 'Russas', categories: [] })).toBeNull();
});

test('permite janela que passa da meia-noite sem exibir fora do recorte', () => {
  const entries = [{ ...limited, window: { start: 1320, end: 120 } }, fallback];
  expect(pickHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute: 60 })?.id).toBe('regional');
  expect(pickHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute: 120 })?.id).toBe(fallback.id);
});
