import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { komaGlyph, type KomaIconName } from '@koma-b2c/design-tokens/icons';
import Svg, { Path } from 'react-native-svg';

export { komaCategoryIcon, type KomaIconName } from '@koma-b2c/design-tokens/icons';

interface KomaIconProps {
  name: KomaIconName;
  size?: number;
  color?: string;
}

export function KomaIcon({ name, size = 24, color = KOMA_TOKENS.brand }: KomaIconProps) {
  const glyph = komaGlyph(name);

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" accessible={false}>
      {glyph.pixels && <Path d={glyph.pixels} fill={color} />}
      {glyph.shade && <Path d={glyph.shade} fill={color} opacity={0.18} />}
      {glyph.cut && <Path d={glyph.cut} fill={color} />}
      {glyph.outline && <Path
        d={glyph.outline}
        stroke={color}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />}
    </Svg>
  );
}
