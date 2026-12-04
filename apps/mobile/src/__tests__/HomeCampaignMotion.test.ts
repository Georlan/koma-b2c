import { BURGER_EXIT_TRACKS, BURGER_MOTION_MS, BURGER_REVEAL_MS, BURGER_TRACKS, campaignPose } from '@koma-b2c/domain/prototype-home-campaign-motion';

test('the burger lands before reading time and remains still until handoff', () => {
  const mid = campaignPose(BURGER_TRACKS.food, 348);
  expect(mid[2]).toBeGreaterThan(1);
  expect(campaignPose(BURGER_TRACKS.food, BURGER_REVEAL_MS)).toEqual([0, 0, 1, 0, 1]);
  expect(campaignPose(BURGER_TRACKS.food, 5000)).toEqual([0, 0, 1, 0, 1]);
  expect(campaignPose(BURGER_TRACKS.accent, 1000)[4]).toBeLessThan(.1);
  expect(campaignPose(BURGER_TRACKS.title, 0)[4]).toBeGreaterThan(.8);
  expect(campaignPose(BURGER_EXIT_TRACKS.food, 255)[4]).toBe(1);
});

test('progress runs to completion in 6 seconds, independent of reveal', () => {
  expect(campaignPose(BURGER_TRACKS.progress, BURGER_MOTION_MS / 2)[2]).toBe(.5);
  expect(campaignPose(BURGER_TRACKS.progress, BURGER_MOTION_MS)[2]).toBe(1);
});
