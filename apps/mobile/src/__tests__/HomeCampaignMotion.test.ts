import { BURGER_EXIT_TRACKS, BURGER_MOTION_MS, BURGER_REVEAL_MS, BURGER_TRACKS, CLUB_REVEAL_MS, CLUB_TRACKS, GUIDE_REVEAL_MS, GUIDE_TRACKS, campaignOffsetX, campaignPose } from '@koma-b2c/domain/prototype-home-campaign-motion';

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


test('the guide and club stage different secondary beats after the food has landed', () => {
  const rest = [0, 0, 1, 0, 1];
  expect(campaignPose(GUIDE_TRACKS.food, 920)).toEqual(rest);
  expect(campaignPose(CLUB_TRACKS.food, 920)).toEqual(rest);
  expect(campaignPose(GUIDE_TRACKS.accent, 1180)[0]).toBeLessThan(0);
  expect(campaignPose(GUIDE_TRACKS.accent, GUIDE_REVEAL_MS)).toEqual([0, 0, 1, 0, 0]);
  expect(campaignPose(CLUB_TRACKS.accent, 875)[2]).toBeGreaterThan(1);
  expect(campaignPose(CLUB_TRACKS.accent, CLUB_REVEAL_MS)).toEqual([0, 0, 1, 0, 1]);
  expect(campaignPose(GUIDE_TRACKS.accent, 5000)).toEqual(campaignPose(GUIDE_TRACKS.accent, GUIDE_REVEAL_MS));
  expect(campaignPose(CLUB_TRACKS.accent, 5000)).toEqual(campaignPose(CLUB_TRACKS.accent, CLUB_REVEAL_MS));
});

test('campaigns use distinct movements, keep title legible, and reverse only the copy', () => {
  expect(campaignPose(GUIDE_TRACKS.food, 0)[1]).toBeGreaterThan(campaignPose(BURGER_TRACKS.food, 0)[1]);
  expect(campaignPose(CLUB_TRACKS.food, 0)[3]).toBeLessThan(campaignPose(GUIDE_TRACKS.food, 0)[3]);
  for (const tracks of [GUIDE_TRACKS, BURGER_TRACKS, CLUB_TRACKS]) {
    expect(campaignPose(tracks.title, 0)[4]).toBeGreaterThanOrEqual(.9);
    expect(campaignPose(tracks.cta, 1500)).toEqual([0, 0, 1, 0, 1]);
  }
  expect(campaignOffsetX('title', 8, -1)).toBe(-8);
  expect(campaignOffsetX('food', 8, -1)).toBe(8);
});

test('Guide art has a distinct late move while title and CTA stay steady', () => {
  const rest = [0, 0, 1, 0, 1];
  expect(campaignPose(GUIDE_TRACKS.food, 1500)).toEqual(rest);
  expect(campaignPose(GUIDE_TRACKS.food, 2280)[1]).toBeLessThanOrEqual(-8);
  expect(campaignPose(GUIDE_TRACKS.rule, 2380)[2]).toBeGreaterThan(1);
  expect(campaignPose(GUIDE_TRACKS.accent, 2350)[4]).toBe(1);
  expect(campaignPose(GUIDE_TRACKS.food, GUIDE_REVEAL_MS)).toEqual(rest);
  expect(campaignPose(GUIDE_TRACKS.title, 2280)).toEqual(rest);
  expect(campaignPose(GUIDE_TRACKS.cta, 2280)).toEqual(rest);
});

test('burger enters within the artwork safe envelope instead of starting at the right crop', () => {
  const [x, , scale, rotation] = campaignPose(BURGER_TRACKS.food, 0);
  expect(x).toBeLessThanOrEqual(12);
  expect(scale).toBeGreaterThanOrEqual(.82);
  expect(Math.abs(rotation)).toBeLessThanOrEqual(7);
  for (const ms of [735, 1000, 3000, 3999]) {
    expect(campaignPose(BURGER_TRACKS.food, ms)).toEqual([0, 0, 1, 0, 1]);
  }
});
