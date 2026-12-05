import { pixelSignatureFrame, PIXEL_SIGNATURE_FRAMES } from '@koma-b2c/domain/prototype-local-opening-pixel-signature';
import { SIGNATURE_MS, SIGNATURE_QUICK_MS, signatureClock } from '@koma-b2c/domain/prototype-local-opening-signature';

test.each([[320, 667], [360, 800], [390, 844], [430, 932]])(
  'encerra o Pular antes de revelar a Home aos %ix%i dp', (width, height) => {
    const first = pixelSignatureFrame(0, width, height, 53, 59, 74);
    const before = pixelSignatureFrame(2200, width, height, 53, 59, 74);
    const reveal = pixelSignatureFrame(2550, width, height, 53, 59, 74);
    const final = pixelSignatureFrame(SIGNATURE_MS, width, height, 53, 59, 74);
    expect(first.skip).toBe(1);
    expect(first.mascotClip).toBeGreaterThanOrEqual(height);
    expect(before.mascotClip).toBeGreaterThan(0);
    expect(before.mascotClip).toBeLessThan(height);
    expect(before.skip).toBe(0);
    expect(before.cover).toBe(1);
    expect(reveal.skip).toBe(0);
    expect(reveal.cover).toBeGreaterThan(0);
    expect(reveal.cover).toBeLessThan(1);
    expect(final.cover).toBe(0);
    expect(final.mascot).toBe(0);
    expect([final.lockX, final.lockY, final.lockW]).toEqual([53, 59, 74]);
  },
);

test('reabertura abre no trecho de encaixe e não reintroduz o botão', () => {
  expect(pixelSignatureFrame(signatureClock(0, true), 360, 800).skip).toBe(0);
  expect(pixelSignatureFrame(signatureClock(0, true), 360, 800).mascot).toBe(0);
  expect(signatureClock(SIGNATURE_QUICK_MS, true)).toBe(SIGNATURE_MS);
});

test('piscada e aceno são quadros da biblioteca original', () => {
  const name=(ms:number)=>PIXEL_SIGNATURE_FRAMES[pixelSignatureFrame(ms,360,800).frame];
  expect([name(0),name(225),name(1080),name(1180),name(1300),name(1430)]).toEqual([
    'idle-00','idle-02','wave-00','wave-01','wave-02','wave-03',
  ]);
});
