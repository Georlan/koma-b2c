import { createContext, useContext, type RefObject } from 'react';
import type { View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';

/** The real Home owns the brand node. The optional QA overlay can measure it without navigation. */
export type NativeEntryV2Handoff = {
  brand: RefObject<View | null>;
  headerOpacity: SharedValue<number>;
};

export type NativeEntryBox = { x: number; y: number; width: number; height: number };

export const NativeEntryV2HandoffContext = createContext<NativeEntryV2Handoff | null>(null);
export const useNativeEntryV2Handoff = () => useContext(NativeEntryV2HandoffContext);

export function relativeEntryBrand(origin: NativeEntryBox, mark: NativeEntryBox): NativeEntryBox | null {
  if (
    ![origin.x, origin.y, origin.width, origin.height, mark.x, mark.y, mark.width, mark.height].every(Number.isFinite)
    || origin.width <= 0 || origin.height <= 0 || mark.width <= 0 || mark.height <= 0
  ) return null;
  const x = mark.x - origin.x;
  const y = mark.y - origin.y;
  // Do not fly into a hidden or scrolled-off header during an explicit warm QA preview.
  if (x < -1 || y < -1 || x + mark.width > origin.width + 1 || y + mark.height > origin.height + 1) return null;
  return { x, y, width: mark.width, height: mark.height };
}

export function measureNativeEntryBrand(overlay: View | null, brand: View | null, result: (box: NativeEntryBox | null) => void) {
  if (!overlay || !brand) { result(null); return; }
  // Both views use the same window coordinate space, including the system status inset.
  overlay.measureInWindow((x, y, width, height) => {
    brand.measureInWindow((markX, markY, markWidth, markHeight) => {
      result(relativeEntryBrand({ x, y, width, height }, { x: markX, y: markY, width: markWidth, height: markHeight }));
    });
  });
}
