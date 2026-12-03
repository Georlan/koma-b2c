import { SvgXml } from 'react-native-svg';
import { vitrine25dArtwork } from '@koma-b2c/design-tokens/icons/vitrines25d';
import { KomaIcon, type KomaIconName } from './KomaIcon';

export function KomaVitrine25d({ name, size }: { name: KomaIconName; size: number }) {
  const art = vitrine25dArtwork(name);
  if (!art) return <KomaIcon name={name} size={size} treatment="editorial" />;
  return <SvgXml xml={art} width={size} height={size} accessible={false} />;
}
