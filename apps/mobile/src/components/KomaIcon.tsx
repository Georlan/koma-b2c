import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { komaGlyph, type KomaIconName } from '@koma-b2c/design-tokens/icons';
import Svg, { Path } from 'react-native-svg';

import { vitrineDrawing, VITRINES_PALETTE, VITRINES_MONO_OPACITY } from '@koma-b2c/design-tokens/icons/vitrines';

export { komaCategoryIcon, type KomaIconName } from '@koma-b2c/design-tokens/icons';

interface KomaIconProps {
  name: KomaIconName;
  size?: number;
  color?: string;
  detailColor?: string;
  treatment?: 'interface' | 'editorial' | 'outline';
}

export function KomaIcon({ name, size = 24, color = KOMA_TOKENS.brand, detailColor, treatment = 'interface' }: KomaIconProps) {
  const glyph = komaGlyph(name);
  const drawing = treatment === 'outline' ? undefined : vitrineDrawing(name);

  return (
    <Svg width={size} height={size} viewBox={drawing ? '0 0 64 64' : '0 0 24 24'} fill="none" accessible={false}>
      {drawing ? drawing.map(([d, tone]) => (
        <Path key={d} d={d}
          fill={treatment === 'editorial' ? VITRINES_PALETTE[tone]
            : detailColor && (tone === 'cream' || tone === 'mint') ? detailColor : color}
          opacity={treatment === 'editorial' || detailColor && (tone === 'cream' || tone === 'mint')
            ? 1 : VITRINES_MONO_OPACITY[tone]} />
      )) : <>
      {glyph.shade && <Path d={glyph.shade} fill={color} opacity={0.18} />}
      {glyph.cut && <Path d={glyph.cut} fill={color} />}
      {glyph.outline && <Path
        d={glyph.outline}
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />}
      </>}
    </Svg>
  );
}
