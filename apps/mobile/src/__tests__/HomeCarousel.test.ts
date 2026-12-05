import { campaignIndex, campaignSwipeDirection, nativeCampaignSwipeDirection } from '@koma-b2c/domain/prototype-home-carousel';

test('reconhece gestos horizontais, sem capturar toque e rolagem vertical', () => {
  expect(campaignSwipeDirection(-68, 14)).toBe(1);
  expect(campaignSwipeDirection(73, -17)).toBe(-1);
  expect(campaignSwipeDirection(37, 6)).toBe(0);
  expect(campaignSwipeDirection(48, -56)).toBe(0);
});

test('retorna ao início e ao fim do ciclo ao navegar', () => {
  expect(campaignIndex(2, 1, 3)).toBe(0);
  expect(campaignIndex(0, -1, 3)).toBe(2);
  expect(campaignIndex(0, -1, 0)).toBe(0);
});

test('Android diferencia uma passada rápida de tremor, recuo ou rolagem vertical', () => {
  expect(nativeCampaignSwipeDirection(-28, 7, -670)).toBe(1);
  expect(nativeCampaignSwipeDirection(27, -6, 620)).toBe(-1);
  expect(nativeCampaignSwipeDirection(65, 12, 0)).toBe(-1);
  expect(nativeCampaignSwipeDirection(15, 3, 880)).toBe(0);
  expect(nativeCampaignSwipeDirection(28, 6, -620)).toBe(0);
  expect(nativeCampaignSwipeDirection(-29, 40, -670)).toBe(0);
});
