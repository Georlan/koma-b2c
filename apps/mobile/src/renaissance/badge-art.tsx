import { Image } from 'react-native';
import { BADGES, type BadgeId } from '@koma-b2c/domain/identity-engine';

const badges: Record<BadgeId, number> = {
  page: require('../../assets/renaissance/page.png'), words: require('../../assets/renaissance/words.png'),
  spice: require('../../assets/renaissance/spice.png'), corn: require('../../assets/renaissance/corn.png'),
  fruit: require('../../assets/renaissance/fruit.png'), sail: require('../../assets/renaissance/sail.png'),
};

// Same approved artwork for account, diary and Home avatar.
export function Stamp({ id, size = 72, locked, decorative = false }: {
  id: string; size?: number; locked?: boolean; decorative?: boolean;
}) {
  const badge = BADGES.find(item => item.id === id);
  return badge ? <Image source={badges[badge.id]} accessibilityLabel={decorative ? undefined : badge.name}
    accessible={!decorative} resizeMode="contain" style={{ width: size, height: size, opacity: locked ? .36 : 1 }} /> : null;
}
