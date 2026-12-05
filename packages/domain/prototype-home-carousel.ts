export const HOME_CAMPAIGN_HOLD_MS = 5500;
export const HOME_PUBLIC_CAMPAIGN_HOLD_MS = 6000;

// Keep both clients in sync; the current marker doubles as the quiet rotation control.
export function campaignIndicatorLabel(index: number, count: number, title: string, control: 'pause' | 'resume' | null): string {
  const slide = `${index + 1} de ${count}: ${title}`;
  if (control === 'pause') return `${slide}. Pausar rotação automática`;
  if (control === 'resume') return `${slide}. Retomar rotação automática`;
  return slide;
}

/** Reject vertical scrolling, taps and short diagonal gestures. */
export function campaignSwipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  return Math.abs(dx) >= 42 && Math.abs(dx) >= 1.35 * Math.abs(dy) ? (dx < 0 ? 1 : -1) : 0;
}

export function campaignIndex(index: number, offset: number, count: number): number {
  return count > 0 ? ((index + offset) % count + count) % count : 0;
}
