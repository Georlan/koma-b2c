import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { Linking, StatusBar, StyleSheet, View, useColorScheme } from 'react-native';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import { PrototypeProvider } from '../src/PrototypeContext';
import { getLocalOpeningVariant, isRepeatMobileOpeningLink, type LocalOpeningVariant } from '../src/localOpeningPreviewRoute';

function NavigationWithOpening() {
  const light = useColorScheme() === 'light';
  const palette = KOMI_TOKENS[light ? 'light' : 'dark'];
  const query = useGlobalSearchParams();
  const path = usePathname();
  const requested = getLocalOpeningVariant(path, query);
  const seen = useRef({ preview: false, 'mobile-v2': false });
  const [opening, setOpening] = useState<{ version: LocalOpeningVariant; quick: boolean } | null>(null);
  const [explicitReplay, setExplicitReplay] = useState(0);
  const handledReplay = useRef(0);
  const done = useCallback(() => setOpening(null), []);
  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (seen.current['mobile-v2'] && isRepeatMobileOpeningLink(url)) setExplicitReplay(Date.now());
    });
    return () => subscription.remove();
  }, []);
  useLayoutEffect(() => {
    if (!requested) { done(); return; }
    if (!seen.current[requested]) {
      seen.current[requested] = true;
      setOpening({ version: requested, quick: false });
      return;
    }
    // A tab revisit may restore the old query. Only a fresh, exact QA link asks for a quick replay.
    if (requested === 'mobile-v2' && explicitReplay !== handledReplay.current && Date.now() - explicitReplay < 700) {
      handledReplay.current = explicitReplay;
      setOpening((previous) => previous?.version === 'mobile-v2' ? previous : { version: requested, quick: true });
    }
  }, [requested, explicitReplay, done]);

  const active = opening?.version === requested ? opening : null;
  const activeV2 = active?.version === 'mobile-v2';
  // Modules stay out of the regular launch path. The prototype has no persistent native prefs store.
  const Pixel = active?.version === 'preview'
    ? require('../src/components/LocalOpeningPreview').default as ComponentType<{ onDone: () => void }> : null;
  const Vector = activeV2
    ? require('../src/components/LocalOpeningSignature').default as ComponentType<{ onDone: () => void; quick: boolean }> : null;
  return (
    <View style={[styles.root, { backgroundColor: palette.page }]}>
      <StatusBar barStyle={light ? 'dark-content' : 'light-content'} backgroundColor={palette.page} />
      <View style={styles.root} accessibilityElementsHidden={activeV2}
        importantForAccessibility={activeV2 ? 'no-hide-descendants' : 'auto'}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.page } }} />
      </View>
      {Pixel && <Pixel onDone={done} />}
      {Vector && <Vector onDone={done} quick={active?.quick ?? false} />}
    </View>
  );
}

export default function RootLayout() {
  return <GestureHandlerRootView style={styles.root}><PrototypeProvider><NavigationWithOpening /></PrototypeProvider></GestureHandlerRootView>;
}

const styles = StyleSheet.create({ root: { flex: 1 } });
