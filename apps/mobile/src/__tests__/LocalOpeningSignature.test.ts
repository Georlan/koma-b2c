import { SIGNATURE_MS, SIGNATURE_QUICK_MS, signatureClock, signatureFrame } from '@koma-b2c/domain/prototype-local-opening-signature';

test.each([[320, 667], [360, 800], [390, 844], [430, 932]])(
  'encerra o Pular antes de revelar a Home aos %ix%i dp', (width, height) => {
    const first = signatureFrame(0, width, height, 53, 59, 74);
    const before = signatureFrame(2200, width, height, 53, 59, 74);
    const reveal = signatureFrame(2550, width, height, 53, 59, 74);
    const final = signatureFrame(SIGNATURE_MS, width, height, 53, 59, 74);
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
  expect(signatureFrame(signatureClock(0, true), 360, 800).skip).toBe(0);
  expect(signatureFrame(signatureClock(0, true), 360, 800).mascot).toBe(0);
  expect(signatureClock(SIGNATURE_QUICK_MS, true)).toBe(SIGNATURE_MS);
});
