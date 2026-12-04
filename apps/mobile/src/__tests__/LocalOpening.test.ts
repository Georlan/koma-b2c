import { LOCAL_OPENING_MS, LOCAL_OPENING_TRACKS } from '@koma-b2c/domain/prototype-local-opening';
import { campaignPose } from '@koma-b2c/domain/prototype-home-campaign-motion';

test('começa em close, revela a logo e libera a Home sem loop', () => {
  expect(campaignPose(LOCAL_OPENING_TRACKS.mascot, 0)[2]).toBeGreaterThan(4);
  expect(campaignPose(LOCAL_OPENING_TRACKS.wordmark, 0)[4]).toBe(0);
  expect(campaignPose(LOCAL_OPENING_TRACKS.wordmark, 820)[4]).toBe(1);
  expect(campaignPose(LOCAL_OPENING_TRACKS.mascot, 1000)[2]).toBe(1);
  expect(campaignPose(LOCAL_OPENING_TRACKS.scene, LOCAL_OPENING_MS)[4]).toBe(0);
  expect(LOCAL_OPENING_MS).toBeLessThan(1500);
});
