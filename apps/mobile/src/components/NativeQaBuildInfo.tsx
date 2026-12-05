import { Text, View } from 'react-native';
import { journeyStyles as styles, type JourneyPalette } from './NativeJourney';

function getQaBuildIdentity() {
  if (process.env.EXPO_PUBLIC_KOMI_QA_BUILD !== '1') return null;
  const version = process.env.EXPO_PUBLIC_KOMI_QA_VERSION;
  const versionCode = process.env.EXPO_PUBLIC_KOMI_QA_VERSION_CODE;
  const commit = process.env.EXPO_PUBLIC_KOMI_QA_COMMIT;
  const builtAt = process.env.EXPO_PUBLIC_KOMI_QA_BUILT_AT;
  if (!version || !/^\d+\.\d+\.\d+-qa\.\d+$/.test(version)
    || !versionCode || !/^[1-9]\d{0,8}$/.test(versionCode)
    || !commit || !/^[0-9a-f]{40}$/.test(commit)
    || !builtAt || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(builtAt)
    || !Number.isFinite(Date.parse(builtAt))) return null;

  return { version, versionCode, commit, builtAt };
}

export function NativeQaBuildInfo({ palette }: { palette: JourneyPalette }) {
  const info = getQaBuildIdentity();
  if (!info) return null;
  const [date, clock] = info.builtAt.split('T');
  const metadataStyle = [styles.muted, { color: palette.textSecondary, fontVariant: ['tabular-nums'] as ['tabular-nums'] }];
  return (
    <View style={[styles.card, { backgroundColor: palette.raised, borderColor: palette.border }]} testID="qa-build-info">
      <Text accessibilityRole="header" style={[styles.sectionTitle, { color: palette.textPrimary }]}>Identificação do build QA</Text>
      <Text selectable style={metadataStyle}>Versão {info.version} · build {info.versionCode}</Text>
      <Text selectable style={metadataStyle}>Commit {info.commit}</Text>
      <Text selectable style={metadataStyle}>Compilado em {date} às {clock?.replace('Z', '')} UTC</Text>
    </View>
  );
}
