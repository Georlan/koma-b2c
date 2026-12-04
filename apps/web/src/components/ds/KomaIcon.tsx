import type { CSSProperties } from 'react';
import { komaGlyph, type KomaIconName } from '@koma-b2c/design-tokens/icons';

import { vitrineDrawing, VITRINES_PALETTE, VITRINES_MONO_OPACITY } from '@koma-b2c/design-tokens/icons/vitrines';

export { komaCategoryIcon, type KomaIconName } from '@koma-b2c/design-tokens/icons';
export { KomaEditorialArt, type KomaEditorialVariant, komaCategoryArt } from './KomaEditorialArt';

interface KomaIconProps {
  name: KomaIconName;
  size?: number;
  color?: string;
  detailColor?: string;
  treatment?: 'interface' | 'editorial' | 'outline';
  className?: string;
  style?: CSSProperties;
  title?: string;
}

export function KomaIcon({
  name, size = 24, color = 'currentColor', detailColor, treatment = 'interface', className, style, title,
}: KomaIconProps) {
  const glyph = komaGlyph(name);
  const drawing = treatment === 'outline' ? undefined : vitrineDrawing(name);

  return (
    <svg
      width={size}
      height={size}
      viewBox={drawing ? '0 0 64 64' : '0 0 24 24'}
      fill="none"
      className={className}
      style={style}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {drawing ? drawing.map(([d, tone]) => (
        <path key={d} d={d}
          fill={treatment === 'editorial' ? VITRINES_PALETTE[tone]
            : detailColor && (tone === 'cream' || tone === 'mint') ? detailColor : color}
          opacity={treatment === 'editorial' || detailColor && (tone === 'cream' || tone === 'mint')
            ? 1 : VITRINES_MONO_OPACITY[tone]} />
      )) : <>
      {glyph.shade && <path d={glyph.shade} fill={color} opacity={0.18} />}
      {glyph.cut && <path d={glyph.cut} fill={color} />}
      {glyph.outline && <path
        d={glyph.outline}
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />}
      </>}
    </svg>
  );
}
