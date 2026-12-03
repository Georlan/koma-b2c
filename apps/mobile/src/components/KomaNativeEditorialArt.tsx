import { Image, type ImageSourcePropType } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { komaCategoryIcon } from '@koma-b2c/design-tokens/icons';
import {
  KOMA_EDITORIAL_VIEWBOX,
  komaEditorialShapes,
  komaEditorialVariant,
  type KomaEditorialVariant,
} from '@koma-b2c/design-tokens/icons/editorial';

export type LocalTheme = 'light' | 'dark';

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
  const colors = {
    paper: KOMA_TOKENS.light.page,
    ink: KOMA_TOKENS.dark.page,
    mint: KOMA_TOKENS.brand,
    warm: KOMA_TOKENS.dark.warmAccent,
    frame: palette.textSecondary,
  };

  return (
    <Svg width="100%" height="100%" viewBox={KOMA_EDITORIAL_VIEWBOX} preserveAspectRatio="xMidYMid slice" accessible={false}>
      {variant !== 'cover' && <Path d="M0 0h360v216H0Z" fill={palette.raised} />}
      {komaEditorialShapes(variant).map(({ d, tone, stroke, opacity }) => (
        <Path
          key={d}
          d={d}
          opacity={opacity}
          fill={stroke ? 'none' : colors[tone]}
          stroke={stroke ? colors[tone] : undefined}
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
