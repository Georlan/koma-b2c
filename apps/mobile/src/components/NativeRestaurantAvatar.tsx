import { Image, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaIcon } from './KomaIcon';
import { KomaVitrine25d } from './KomaVitrine25d';
import type { LocalTheme } from './KomaNativeEditorialArt';

export function NativeRestaurantAvatar({ theme, category, closed, thumbnailUrl, size = 48, pressed = false }: {
  theme: LocalTheme; category: string; closed: boolean; thumbnailUrl?: string | null; size?: number; pressed?: boolean;
}) {
  const p = KOMI_TOKENS[theme];
  return (
    <View accessible={false} style={[styles.avatar, {
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: closed || category === 'Marmitaria' ? p.raised : p.accentSoft,
    }, pressed && styles.pressed]}>
      <View style={[styles.content, closed && styles.closed]}>
        {thumbnailUrl?.startsWith('https://') ? <Image source={{ uri: thumbnailUrl }} style={styles.image} accessible={false} />
          : closed ? <KomaIcon name="restaurant" size={Math.round(size * 28 / 48)} color={p.textMuted} />
          : <KomaVitrine25d name="restaurant" size={Math.round(size * 34 / 48)} palette="komi" />}
      </View>
      {closed && <Svg width={size} height={size} viewBox="0 0 48 48" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
        <Path d="M12 36L36 12" stroke={p.raised} strokeWidth={5} strokeLinecap="round" />
        <Path d="M12 36L36 12" stroke={p.textMuted} strokeWidth={3} strokeLinecap="round" />
      </Svg>}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  content: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: '100%' },
  pressed: { transform: [{ scale: .96 }] },
  closed: { opacity: .28 },
});
