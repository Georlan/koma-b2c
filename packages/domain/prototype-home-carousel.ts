export const HOME_CAMPAIGN_HOLD_MS = 5500;
export const HOME_PUBLIC_CAMPAIGN_HOLD_MS = 4000;

/** Reject vertical scrolling, taps and short diagonal gestures. */
export function campaignSwipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  return Math.abs(dx) >= 42 && Math.abs(dx) >= 1.35 * Math.abs(dy) ? (dx < 0 ? 1 : -1) : 0;
}

/** A decisive flick can travel less than a deliberate drag; never count a vertical move. */
export function nativeCampaignSwipeDirection(dx: number, dy: number, velocityX: number): -1 | 0 | 1 {
  'worklet';
  const distance = Math.abs(dx);
  if (distance < 22 || distance < 1.2 * Math.abs(dy)) return 0;
  const flick = Math.abs(velocityX) >= 550 && dx * velocityX > 0;
  return distance >= 36 || flick ? (dx < 0 ? 1 : -1) : 0;
}

export function campaignIndex(index: number, offset: number, count: number): number {
  return count > 0 ? ((index + offset) % count + count) % count : 0;
}

/** Same ratio for the marker and the timed switch, without frame renders. */
export function campaignProgressRatio(elapsedMs: number, holdMs: number) {
  'worklet';
  return holdMs > 0 ? Math.max(0, Math.min(1, elapsedMs / holdMs)) : 0;
}
