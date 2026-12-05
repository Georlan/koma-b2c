import { SvgXml } from 'react-native-svg';
import { komiCategory25dArtwork, vitrine25dArtwork } from '@koma-b2c/design-tokens/icons/vitrines25d';
import { KomaIcon, type KomaIconName } from './KomaIcon';

export function KomaVitrine25d({ name, size, palette = 'original' }: { name: KomaIconName; size: number; palette?: 'original' | 'komi' }) {
  const art = palette === 'komi' ? komiCategory25dArtwork(name) : vitrine25dArtwork(name);
  if (!art) return <KomaIcon name={name} size={size} treatment="editorial" />;
  return <SvgXml xml={art} width={size} height={size} accessible={false} />;
}
