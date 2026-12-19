const SVG = 'http://www.w3.org/2000/svg';
const BUBBLE_CLIP_ID = 'komi-theme-bubbles';
const DURATION = 640;
// [ângulo, início, primeira expansão, pausa até, expansão final, tamanho]
const WAVES = [
  [190, 0.00, 0.19, 0.28, 0.46, 1.28],
  [244, 0.06, 0.29, 0.39, 0.64, 0.99],
  [139, 0.13, 0.32, 0.40, 0.62, 1.10],
  [204, 0.22, 0.47, 0.52, 0.70, 0.86],
  [110, 0.09, 0.23, 0.37, 0.68, 0.66],
  [285, 0.20, 0.37, 0.47, 0.71, 0.72],
  [166, 0.29, 0.46, 0.58, 0.78, 1.05],
  [320, 0.04, 0.24, 0.35, 0.60, 0.60],
  [62, 0.24, 0.48, 0.57, 0.75, 0.65],
  [28, 0.12, 0.36, 0.48, 0.72, 0.57],
] as const;
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function makeBubbles(x: number, y: number) {
  const shape = document.createElementNS(SVG, 'svg');
  shape.setAttribute('aria-hidden', 'true');
  shape.setAttribute('width', '0');
  shape.setAttribute('height', '0');
  shape.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none';
  const clip = document.createElementNS(SVG, 'clipPath');
  clip.id = BUBBLE_CLIP_ID;
  clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
  shape.append(clip);

  const coverage = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 2;
  const size = Math.min(innerWidth, innerHeight);
  const center = document.createElementNS(SVG, 'circle');
  clip.append(center);
  // Aim the prominent lobes into the viewport even when the control is near an edge.
  const bias = Math.atan2(innerHeight / 2 - y, innerWidth / 2 - x) - Math.PI;
  const bubbles = WAVES.map(([angle, start, swell, hold, end, gain]) => {
    const circle = document.createElementNS(SVG, 'circle');
    clip.append(circle);
    return { circle, angle: angle * Math.PI / 180 + bias, start, swell, hold, end, gain };
  });

  function draw(progress: number) {
    // A small nucleus forms first; the final wash waits for the individual swells.
    const core = size * 0.145 * smooth(progress / 0.36)
      + coverage * smooth((progress - 0.40) / 0.57);
    center.setAttribute('cx', String(x));
    center.setAttribute('cy', String(y));
    center.setAttribute('r', String(core));
    for (const { circle, angle, start, swell, hold, end, gain } of bubbles) {
      const bud = smooth((progress - start) / (swell - start));
      const burst = smooth((progress - hold) / (end - hold));
      // Each radius is independent: its first swell can rest while its neighbors accelerate.
      const radius = size * gain * (0.102 * bud + 0.235 * burst);
      const rim = Math.min(core * 0.94, size * gain * (0.17 * bud + 0.44 * burst));
      circle.setAttribute('cx', String(x + Math.cos(angle) * rim));
      circle.setAttribute('cy', String(y + Math.sin(angle) * rim));
      circle.setAttribute('r', String(radius));
    }
  }
  draw(0);
  return { shape, draw };
}

/** The clip is a union of moving circles on one snapshot; the live page never remounts. */
export function revealTheme(button: HTMLElement, apply: () => void) {
  const root = document.documentElement;
  if (root.hasAttribute('data-komi-theme-reveal')) return;
  if (typeof document.startViewTransition !== 'function'
    || typeof root.animate !== 'function'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    apply();
    return;
  }

  const rect = button.getBoundingClientRect();
  const bubbles = makeBubbles(rect.left + rect.width / 2, rect.top + rect.height / 2);
  let frame = 0;
  let applied = false;
  const clear = () => {
    cancelAnimationFrame(frame);
    root.removeAttribute('data-komi-theme-reveal');
    bubbles.shape.remove();
  };
  const update = () => {
    if (applied) return;
    applied = true;
    apply();
  };

  document.body.append(bubbles.shape);
  root.setAttribute('data-komi-theme-reveal', '');
  try {
    const transition = document.startViewTransition(update);
    void transition.ready.then(() => {
      const clock = root.animate([{ opacity: 1 }, { opacity: 1 }], {
        duration: DURATION, fill: 'both', pseudoElement: '::view-transition-new(root)',
      });
      const paint = () => {
        const progress = clamp(Number(clock.currentTime ?? 0) / DURATION);
        bubbles.draw(progress);
        if (progress < 1) frame = requestAnimationFrame(paint);
      };
      paint();
    }).catch(() => transition.skipTransition());
    void transition.finished.then(clear, () => {
      clear();
      update();
    });
  } catch {
    clear();
    update();
  }
}
