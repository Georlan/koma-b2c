import { komiCategory25dArtwork } from '@koma-b2c/design-tokens/icons/vitrines25d';
import { KomaIcon, type KomaIconName } from './KomaIcon';

export function KomaVitrine25d({ name, size }: { name: KomaIconName; size: number }) {
  const art = komiCategory25dArtwork(name);
  if (!art) return <KomaIcon name={name} size={size} treatment="editorial" />;
  return <img className="local-vitrine-25d" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(art)}`}
    alt="" aria-hidden="true" width={size} height={size} draggable={false} />;
}
