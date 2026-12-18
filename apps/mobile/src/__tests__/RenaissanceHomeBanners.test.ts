import { RENAISSANCE_CATALOG } from '@koma-b2c/domain/renaissance-catalog';
import { homeBannerDestination, homeBannerSlides, renaissanceHomeCampaigns } from '@koma-b2c/domain/renaissance-home-campaigns';

const city = 'Limoeiro do Norte';
const sample = { image: '/images/campanha-inverno.webp', alt: 'Festival de inverno: confira a programação', link: '#guide' };
const editorial = renaissanceHomeCampaigns(RENAISSANCE_CATALOG, city);

test('arte externa tem apenas imagem, nome acessível e destino; não mistura campanha fictícia', () => {
  expect(homeBannerSlides(editorial, [sample, sample], RENAISSANCE_CATALOG, city)).toEqual([
    { key: sample.image, artwork: sample },
  ]);
});

test.each([
  { image: '//servidor.com/promo.webp' },
  { image: '/images/../aviso.webp' },
  { image: '/images/campanha.svg' },
  { alt: ' ' },
  { link: 'javascript:alert(1)' },
  { link: '#store/rest-inexistente' },
])('entrada insegura ou indisponível conserva os cartazes editoriais (%o)', override => {
  expect(homeBannerSlides(editorial, [{ ...sample, ...override }], RENAISSANCE_CATALOG, city)).toEqual(
    editorial.map(entry => ({ key: entry.store.id, editorial: entry })),
  );
});

test('usa apenas destinos internos de campanha conhecidos', () => {
  expect(homeBannerDestination('#club')).toEqual({ to: 'club' });
  expect(homeBannerDestination('#store/rest-01')).toEqual({ to: 'store', id: 'rest-01' });
  expect(homeBannerDestination('#store/rest-01#outside')).toBeNull();
});
