import type { CSSProperties } from 'react';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { komaCategoryIcon } from '@koma-b2c/design-tokens/icons';
import {
  KOMA_EDITORIAL_VIEWBOX,
  komaEditorialShapes,
  komaEditorialVariant,
  type KomaEditorialVariant,
} from '@koma-b2c/design-tokens/icons/editorial';

export type { KomaEditorialVariant } from '@koma-b2c/design-tokens/icons/editorial';

const ART_COLORS = {
  paper: `var(--koma-art-paper, ${KOMA_TOKENS.light.page})`,
  ink: `var(--koma-art-ink, ${KOMA_TOKENS.dark.page})`,
  mint: 'var(--koma-art-mint, var(--koma-brand-reference))',
  warm: `var(--koma-art-warm, ${KOMA_TOKENS.dark.warmAccent})`,
  frame: 'var(--koma-art-frame, var(--koma-text-secondary))',
} as const;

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
          fill={stroke ? 'none' : ART_COLORS[tone]}
          stroke={stroke ? ART_COLORS[tone] : undefined}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
