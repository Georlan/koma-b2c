import type { CSSProperties } from 'react';
import { komaCategoryIcon } from '@koma-b2c/design-tokens/icons';
import {
  KOMA_EDITORIAL_VIEWBOX,
  KOMA_PIXEL_PALETTE,
  komaEditorialShapes,
  komaEditorialVariant,
  type KomaEditorialVariant,
} from '@koma-b2c/design-tokens/icons/editorial';

export type { KomaEditorialVariant } from '@koma-b2c/design-tokens/icons/editorial';

interface KomaEditorialArtProps {
  variant: KomaEditorialVariant;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

export function komaCategoryArt(category: string): KomaEditorialVariant {
  return komaEditorialVariant(komaCategoryIcon(category));
}

export function KomaEditorialArt({ variant, className, style, title }: KomaEditorialArtProps) {
  const background = variant === 'cover' ? 'none' : 'var(--koma-surface-raised)';
  const shapes = komaEditorialShapes(variant);

  return (
    <svg
      width="100%"
      height="100%"
      viewBox={KOMA_EDITORIAL_VIEWBOX}
      preserveAspectRatio="xMidYMid slice"
      fill={background}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      className={className}
      style={style}
      focusable="false"
    >
      <path d="M0 0h360v216H0Z" />
      {shapes.map(({ d, tone, stroke, opacity }) => (
        <path
          key={d}
          d={d}
          opacity={opacity}
          fill={stroke ? 'none' : KOMA_PIXEL_PALETTE[tone]}
          stroke={stroke ? KOMA_PIXEL_PALETTE[tone] : undefined}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
