// Geometry in density-independent pixels, reused by the SVG on both platforms.
export const DOCK = { duration: 360, size: 46, halfCut: 34, rise: 23, row: 66 } as const;

export function dockContour(width: number, center: number) {
  'worklet';
  const x = Math.max(0, Math.min(width, center));
  const half = Math.min(DOCK.halfCut, x, width - x), shoulder = half * (24 / 34);
  return `M0 0H${x - half}C${x - shoulder} 0 ${x - shoulder} 27 ${x} 27C${x + shoulder} 27 ${x + shoulder} 0 ${x + half} 0H${width}`;
}

export function dockLift(index: number, position: number) {
  'worklet';
  const t = Math.max(0, 1 - Math.abs(index - position) / .62);
  return t * t * (3 - 2 * t);
}

export function dockSpring(t: number) {
  'worklet';
  const k = 7;
  const p = Math.max(0, Math.min(1, t));
  return (1 - (1 + k * p) * Math.exp(-k * p)) / (1 - (1 + k) * Math.exp(-k));
}

// Park tabs the indicator is only passing. Hide their glyph before it reaches
// the visible edge; the label, focus ring and hit target never move.
export function dockGlyphFrame(index: number, position: number, source: number, target: number, step: number) {
  'worklet';
  const endpoint = index === source || index === target;
  if (endpoint) return { lift: dockLift(index, position), opacity: 1 };
  const edgeDistance = Math.hypot(Math.max(0, Math.abs(index - position) * step - 11), 12);
  return { lift: 0, opacity: Math.max(0, Math.min(1, (edgeDistance - DOCK.size / 2 - 1) / 9)) };
}
