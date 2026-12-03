import { komaGlyph, type KomaIconName } from './index';
import { vitrineDrawing, VITRINES_PALETTE } from './vitrines';

export const KOMA_EDITORIAL_VIEWBOX = '0 0 360 216';
// Cores de ilustração; textos, controles e superfícies usam os tokens do tema.
export const KOMA_ART_PALETTE = VITRINES_PALETTE;
type ArtTone = keyof typeof KOMA_ART_PALETTE;
type ArtShape = { d: string; tone: ArtTone; stroke?: number; opacity?: number; transform?: string };
const SUBJECTS = {
  restaurant: 'mint', burger: 'gold', pizza: 'gold', marmita: 'mint',
  dessert: 'rose', regional: 'gold', coffee: 'mint', drink: 'mint', sides: 'gold',
} as const satisfies Partial<Record<KomaIconName, ArtTone>>;
type ArtSubject = keyof typeof SUBJECTS;
export type KomaEditorialVariant = ArtSubject | 'cover';

export function komaEditorialVariant(icon: string): ArtSubject {
  return Object.hasOwn(SUBJECTS, icon) ? icon as ArtSubject : 'restaurant';
}

export function komaEditorialShapes(variant: KomaEditorialVariant): ArtShape[] {
  const cover = variant === 'cover';
  const subject = cover ? 'restaurant' : variant;
  const center = cover ? 194 : 180;
  const filled = vitrineDrawing(subject);
  return [
    { d: `M${center - 62} 108a62 62 0 1 1 124 0a62 62 0 1 1-124 0Z`, tone: filled ? 'tile' : SUBJECTS[subject] },
    ...(filled
      ? filled.map(([d, tone]) => ({ d, tone, transform: `translate(${center - 48} 60) scale(1.5)` }))
      : [{ d: komaGlyph(subject).outline, tone: 'ink' as const, stroke: 1.2, transform: `translate(${center - 44.4} 63.6) scale(3.7)` }]),
  ];
}
