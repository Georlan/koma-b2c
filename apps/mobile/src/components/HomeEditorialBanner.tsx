import { useFonts } from 'expo-font';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { KOMA_EDITORIAL_TOKENS as color } from '@koma-b2c/design-tokens';
import { KomaIcon } from './KomaIcon';

export function HomeEditorialBanner({ onExplore }: { onExplore: () => void }) {
  const [fontLoaded] = useFonts({ KomaFachada: require('../../assets/brand/koma-fachada.ttf') });
  const compact = useWindowDimensions().width <= 380;
  return (
    <View style={[styles.banner, compact && styles.bannerNarrow]} testID="home-editorial-banner">
      <View style={[styles.copy, compact && styles.copyNarrow]}>
        <Text style={styles.kicker}>SABORES DA TERRA</Text>
        <Text
          accessibilityRole="header"
          accessibilityLabel="O melhor daqui."
          style={[styles.title, compact && styles.titleNarrow, fontLoaded ? styles.titleFachada : styles.titleFallback]}
        >O MELHOR DAQUI.</Text>
        <Text style={styles.caption}>Descubra os sabores da sua cidade.</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Explorar os sabores da cidade"
          onPress={onExplore} style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
          <Text style={styles.ctaText}>Explorar</Text>
          <KomaIcon name="arrow" size={16} color={color.mint} />
        </Pressable>
      </View>
      <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none">
        <Image accessible={false} source={require('../../../web/public/images/sabores-da-terra.webp')} resizeMode="cover" style={styles.image} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'relative', flexDirection: 'row', minHeight: 165, backgroundColor: color.ink,
    borderRadius: 17, borderBottomRightRadius: 29, overflow: 'hidden',
  },
  bannerNarrow: { minHeight: 142 },
  copy: { flex: 1.2, minWidth: 0, justifyContent: 'center', paddingLeft: 14, paddingTop: 12, paddingBottom: 8 },
  copyNarrow: { paddingTop: 8, paddingBottom: 4 },
  kicker: { color: color.mint, fontSize: 10, letterSpacing: 1.45, fontWeight: '800', marginBottom: 4 },
  title: { color: color.paper, fontSize: 25, lineHeight: 27, letterSpacing: -0.35 },
  titleNarrow: { fontSize: 20, lineHeight: 23 },
  titleFachada: { fontFamily: 'KomaFachada' },
  titleFallback: { fontWeight: '800' },
  caption: { color: color.paper, fontSize: 12, lineHeight: 16, marginTop: 4, paddingRight: 4 },
  cta: { minHeight: 44, minWidth: 44, alignSelf: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 8 },
  ctaText: { color: color.mint, fontSize: 13, fontWeight: '700' },
  pressed: { opacity: 0.8 },
  art: { flex: 1, backgroundColor: color.line, borderLeftColor: color.mint, borderLeftWidth: 2,
    borderTopLeftRadius: 84, borderBottomLeftRadius: 78, overflow: 'hidden' },
  image: { position: 'absolute', width: '100%', height: '100%' },
});
