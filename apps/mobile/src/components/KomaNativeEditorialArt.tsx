import { Image, type ImageSourcePropType } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { KOMI_TOKENS as KOMA_TOKENS, KOMI_ILLUSTRATION_OVERRIDES } from '@koma-b2c/design-tokens/komi-consumer';
import { komaCategoryIcon } from '@koma-b2c/design-tokens/icons';
import {
  KOMA_EDITORIAL_VIEWBOX,
  KOMA_ART_PALETTE,
  komaEditorialShapes,
  komaEditorialVariant,
  type KomaEditorialVariant,
} from '@koma-b2c/design-tokens/icons/editorial';

export type LocalTheme = 'light' | 'dark';
const artColors = { ...KOMA_ART_PALETTE, ...KOMI_ILLUSTRATION_OVERRIDES };

const DEMO_PHOTOS: Readonly<Record<string, ImageSourcePropType>> = {
  '/images/burger-hero.jpg': require('../../../web/public/images/burger-hero.jpg'),
  '/images/drink-combo.jpg': require('../../../web/public/images/drink-combo.jpg'),
  '/images/porcao-fritas.jpg': require('../../../web/public/images/porcao-fritas.jpg'),
  '/images/smash-duplo.jpg': require('../../../web/public/images/smash-duplo.jpg'),
};

export function KomaNativeEditorialArt({ theme, variant }: {
  theme: LocalTheme;
  variant: KomaEditorialVariant;
}) {
  const palette = KOMA_TOKENS[theme];
  return (
    <Svg width="100%" height="100%" viewBox={KOMA_EDITORIAL_VIEWBOX} preserveAspectRatio="xMidYMid slice" accessible={false}>
      {variant !== 'cover' && <Path d="M0 0h360v216H0Z" fill={palette.raised} />}
      {komaEditorialShapes(variant).map(({ d, tone, stroke, opacity, transform }) => (
        <Path
          key={d}
          d={d}
          opacity={opacity}
          transform={transform}
          fill={stroke ? 'none' : artColors[tone]}
          stroke={stroke ? artColors[tone] : undefined}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </Svg>
  );
}

export function KomaCatalogArt({ theme, category, imageUrl }: {
  theme: LocalTheme;
  category: string;
  imageUrl?: string;
}) {
  const photo = imageUrl && Object.hasOwn(DEMO_PHOTOS, imageUrl) ? DEMO_PHOTOS[imageUrl] : null;

  if (photo) {
    return <Image accessible={false} source={photo} resizeMode="cover" style={{ width: '100%', height: '100%' }} />;
  }

  const variant = komaEditorialVariant(komaCategoryIcon(category));
  return <KomaNativeEditorialArt theme={theme} variant={variant} />;
}
