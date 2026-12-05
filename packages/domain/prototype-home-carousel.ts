export const HOME_CAMPAIGN_HOLD_MS = 5500;
export const HOME_PUBLIC_CAMPAIGN_HOLD_MS = 4000;

/** Reject vertical scrolling, taps and short diagonal gestures. */
export function campaignSwipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  return Math.abs(dx) >= 42 && Math.abs(dx) >= 1.35 * Math.abs(dy) ? (dx < 0 ? 1 : -1) : 0;
}

export function campaignIndex(index: number, offset: number, count: number): number {
  return count > 0 ? ((index + offset) % count + count) % count : 0;
}

/** Same ratio for the marker and the timed switch, without frame renders. */
export function campaignProgressRatio(elapsedMs: number, holdMs: number) {
  'worklet';
  return holdMs > 0 ? Math.max(0, Math.min(1, elapsedMs / holdMs)) : 0;
}
