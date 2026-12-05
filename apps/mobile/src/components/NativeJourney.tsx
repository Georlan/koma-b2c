import { Pressable, StyleSheet, Text, View } from 'react-native';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';

export type JourneyPalette = typeof KOMI_TOKENS.light | typeof KOMI_TOKENS.dark;

export function JourneyHeading({ title, description, palette }: { title: string; description?: string; palette: JourneyPalette }) {
  return <View style={[journeyStyles.heading, { borderColor: palette.border }]}>
    <Text accessibilityRole="header" style={[journeyStyles.title, { color: palette.textPrimary }]}>{title}</Text>
    {description && <Text style={[journeyStyles.muted, { color: palette.textMuted }]}>{description}</Text>}
  </View>;
}

export function JourneyAction({ label, palette, onPress, selected, primary = false, disabled = false }: {
  label: string;
  palette: JourneyPalette;
  onPress: () => void;
  selected?: boolean;
  primary?: boolean;
  disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress}
    style={[journeyStyles.action, { backgroundColor: primary ? palette.actionBg : selected ? palette.accentSoft : palette.raised,
      borderColor: selected ? palette.actionBg : palette.border, opacity: disabled ? .55 : 1 }]}>
    <Text style={[journeyStyles.label, { color: primary ? palette.actionText : selected ? palette.accentText : palette.textPrimary }]}>{label}</Text>
  </Pressable>;
}

export const journeyStyles = StyleSheet.create({
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', padding: 16, gap: 16, paddingBottom: 30 },
  heading: { borderBottomWidth: 1, paddingBottom: 13, gap: 5 },
  title: { fontSize: 30, letterSpacing: -.8, fontWeight: '800' },
  sectionTitle: { fontSize: 20, letterSpacing: -.35, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '700' },
  muted: { fontSize: 13, lineHeight: 18 },
  section: { gap: 8 },
  wrap: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  action: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 10, borderWidth: 1, borderRadius: 10 },
  input: { minHeight: 44, paddingHorizontal: 10, borderWidth: 1, borderRadius: 10, fontSize: 15 },
  row: { minHeight: 49, paddingVertical: 4, gap: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1 },
  card: { gap: 10, padding: 12, borderRadius: 13, borderWidth: 1 },
});
