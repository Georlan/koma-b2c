/** Window-space rectangles obtained from the mounted native views, never guessed. */
export type MorphRect = { x: number; y: number; width: number; height: number };
type Inverse = { translateX: number; translateY: number; scaleX: number; scaleY: number };
export type DishMorphGeometry = {
  surface: Inverse;
  photo?: { frame: MorphRect; inverse: Inverse };
};

function valid(rect: MorphRect | null | undefined): rect is MorphRect {
  return !!rect && [rect.x, rect.y, rect.width, rect.height].every(Number.isFinite)
    && rect.width > 0 && rect.height > 0;
}

function visible(rect: MorphRect, within: MorphRect, threshold: number) {
  const width = Math.max(0, Math.min(rect.x + rect.width, within.x + within.width) - Math.max(rect.x, within.x));
  const height = Math.max(0, Math.min(rect.y + rect.height, within.y + within.height) - Math.max(rect.y, within.y));
  return width * height >= threshold * rect.width * rect.height;
}

function invert(from: MorphRect, to: MorphRect): Inverse {
  return {
    translateX: from.x + from.width / 2 - to.x - to.width / 2,
    translateY: from.y + from.height / 2 - to.y - to.height / 2,
    scaleX: from.width / to.width,
    scaleY: from.height / to.height,
  };
}

/** Return null for stale, clipped or unavailable views. The caller must then use a fade. */
export function dishMorphGeometry(root: MorphRect | null, source: MorphRect | null, target: MorphRect | null,
  sourcePhoto?: MorphRect | null, targetPhoto?: MorphRect | null): DishMorphGeometry | null {
  if (!valid(root) || !valid(source) || !valid(target)
    || !visible(source, root, .5) || !visible(target, root, .8)) return null;
  const surface = invert(source, target);
  if (surface.scaleX < .05 || surface.scaleY < .05 || surface.scaleX > 4 || surface.scaleY > 4) return null;
  if (!valid(sourcePhoto) || !valid(targetPhoto) || !visible(sourcePhoto, source, .9)
    || !visible(sourcePhoto, root, .9) || !visible(targetPhoto, target, .85) || !visible(targetPhoto, root, .85)) return { surface };
  return {
    surface,
    photo: {
      frame: { x: targetPhoto.x - root.x, y: targetPhoto.y - root.y, width: targetPhoto.width, height: targetPhoto.height },
      inverse: invert(sourcePhoto, targetPhoto),
    },
  };
}
