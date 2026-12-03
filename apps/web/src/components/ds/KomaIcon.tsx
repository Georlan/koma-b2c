import type { CSSProperties } from 'react';
import { komaGlyph, type KomaIconName } from '@koma-b2c/design-tokens/icons';

export { komaCategoryIcon, type KomaIconName } from '@koma-b2c/design-tokens/icons';
export { KomaEditorialArt, type KomaEditorialVariant, komaCategoryArt } from './KomaEditorialArt';

interface KomaIconProps {
  name: KomaIconName;
  size?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

export function KomaIcon({
  name, size = 24, color = 'currentColor', className, style, title,
}: KomaIconProps) {
  const glyph = komaGlyph(name);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={style}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {glyph.pixels && <path d={glyph.pixels} fill={color} />}
      {glyph.shade && <path d={glyph.shade} fill={color} opacity={0.18} />}
      {glyph.cut && <path d={glyph.cut} fill={color} />}
      {glyph.outline && <path
        d={glyph.outline}
        stroke={color}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />}
    </svg>
  );
}
