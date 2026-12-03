import { komaGlyph, type KomaIconName } from './index';

export const KOMA_EDITORIAL_VIEWBOX = '0 0 360 216';
// Cores de ilustração; textos, controles e superfícies usam os tokens do tema.
export const KOMA_ART_PALETTE = { paper: '#F5E7C9', ink: '#23362D', mint: '#A5CFAD', warm: '#D7A468' } as const;
type ArtTone = keyof typeof KOMA_ART_PALETTE;
type ArtShape = { d: string; tone: ArtTone; stroke?: number; opacity?: number; transform?: string };
const SUBJECTS = {
  restaurant: 'mint', burger: 'warm', pizza: 'warm', marmita: 'mint',
  dessert: 'warm', regional: 'warm', coffee: 'mint', drink: 'mint', sides: 'warm',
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
  return [
    { d: `M${center - 62} 108a62 62 0 1 1 124 0a62 62 0 1 1-124 0Z`, tone: SUBJECTS[subject] },
    { d: komaGlyph(subject).outline, tone: 'ink', stroke: 1.2, transform: `translate(${center - 44.4} 63.6) scale(3.7)` },
  ];
}
