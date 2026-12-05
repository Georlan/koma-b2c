import {
  coverV2, getOpeningV2, MOBILE_PIXELS, OPENING_V2_MS, OPENING_V2_QUICK_MS, openingV2Clock,
} from '@koma-b2c/domain/prototype-local-opening-v2';
import { getLocalOpeningVariant, isRepeatMobileOpeningLink } from '../localOpeningPreviewRoute';

test('só exibe as prévias explícitas e nunca captura fluxos de QR ou deep link', () => {
  expect(getLocalOpeningVariant('/', { abertura: 'preview' })).toBe('preview');
  expect(getLocalOpeningVariant('/', { abertura: 'mobile-v2' })).toBe('mobile-v2');
  for (const path of ['/explorar', '/pedidos', '/r/loja', '/qr', '/abertura']) {
    expect(getLocalOpeningVariant(path, { abertura: 'mobile-v2' })).toBeNull();
  }
  for (const query of [{}, { abertura: ['mobile-v2', 'preview'] }, { abertura: 'mobile-v2', qr: 'teste' },
    { abertura: 'mobile-v2', '#': 'destino' }, { abertura: 'outro' }]) {
    expect(getLocalOpeningVariant('/', query)).toBeNull();
  }
});

test.each([[320, 667], [360, 800], [390, 844], [430, 932]])(
  'a máscara e a marca convergem para a Home em %ix%i dp', (width, height) => {
    const anchorY = 59;
    const initial = getOpeningV2(0, width, height, 53, anchorY, 74);
    const identity = getOpeningV2(1700, width, height, 53, anchorY, 74);
    const final = getOpeningV2(OPENING_V2_MS, width, height, 53, anchorY, 74);
    expect(initial.s).toBeGreaterThan(identity.s * 2);
    expect(initial.markOpacity).toBe(0);
    expect(MOBILE_PIXELS[getOpeningV2(280, width, height).frame]).toBe('idle-02');
    expect(MOBILE_PIXELS[getOpeningV2(1330, width, height).frame]).toBe('wave-02');
    expect(identity.markReveal).toBe(1);
    expect(coverV2(width, height, initial.coverY, initial.coverCurl)).toBe(`M0 0H${width}V${height + 3}H0Z`);
    expect(coverV2(width, height, final.coverY, final.coverCurl)).toBe('M0 0');
    expect([final.markX, final.markY, final.markW]).toEqual([53, anchorY, 74]);
  },
);

test('repetição da prévia usa somente o trecho curto de encaixe', () => {
  expect(isRepeatMobileOpeningLink('komalocal:///?abertura=mobile-v2')).toBe(true);
  expect(isRepeatMobileOpeningLink('komalocal:///qr?abertura=mobile-v2')).toBe(false);
  expect(isRepeatMobileOpeningLink('komalocal:///?abertura=mobile-v2&destino=loja')).toBe(false);
  expect(isRepeatMobileOpeningLink('https://example.test/?abertura=mobile-v2')).toBe(false);
  expect(openingV2Clock(0, false)).toBe(0);
  expect(openingV2Clock(0, true)).toBeGreaterThan(1900);
  expect(openingV2Clock(OPENING_V2_QUICK_MS, true)).toBe(OPENING_V2_MS);
});
