import { HOME_EDITORIAL_HIGHLIGHTS, localEditorialMinute, listHomeEditorial, type HomeEditorialHighlight } from '@koma-b2c/domain/prototype-home-editorial';
const fallback = HOME_EDITORIAL_HIGHLIGHTS[0]!;
const limited: HomeEditorialHighlight = { ...fallback, id: 'regional', cities: ['Russas'], categories: ['Regional'], window: { start: 1080, end: 1200 } };

test('seleção editorial cruza cidade, categoria e janela local sem inferir disponibilidade', () => {
  const entries = [limited, fallback];
  const localMinute = localEditorialMinute(new Date('2026-12-04T21:00:00Z'));
  expect(localMinute).toBe(1080);
  expect(listHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute })[0]?.id).toBe('regional');
  expect(listHomeEditorial(entries, { city: 'Russas', categories: ['Marmitaria'], localMinute })[0]?.id).toBe(fallback.id);
  expect(listHomeEditorial(entries, { city: 'Limoeiro do Norte', categories: ['Regional'], localMinute })[0]?.id).toBe(fallback.id);
  expect(listHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute: 1200 })[0]?.id).toBe(fallback.id);
  expect(listHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute: null })[0]?.id).toBe(fallback.id);
  expect(listHomeEditorial([limited], { city: 'Russas', categories: [] })).toEqual([]);
});

test('permite janela que passa da meia-noite sem exibir fora do recorte', () => {
  const entries = [{ ...limited, window: { start: 1320, end: 120 } }, fallback];
  expect(listHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute: 60 })[0]?.id).toBe('regional');
  expect(listHomeEditorial(entries, { city: 'Russas', categories: ['Regional'], localMinute: 120 })[0]?.id).toBe(fallback.id);
});

test('campanha de exemplo não representa desconto do KÔMA nem uma oferta ativa', () => {
  const [demo] = HOME_EDITORIAL_HIGHLIGHTS.filter((entry) => entry.promotion);
  expect(demo?.promotion).toEqual({ status: 'demo', fundedBy: 'restaurant' });
  expect(demo?.cta.to).toBe('guide');
  expect(listHomeEditorial(HOME_EDITORIAL_HIGHLIGHTS, { city: 'Russas', categories: ['Regional', 'Marmitaria'] })).not.toContain(demo);
  expect(listHomeEditorial(HOME_EDITORIAL_HIGHLIGHTS, { city: 'Limoeiro do Norte', categories: ['Hamburgueria', 'Marmitaria'] })).toContain(demo);
});
