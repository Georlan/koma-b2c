import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Linking, StatusBar, StyleSheet, View, useColorScheme } from 'react-native';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import { useSharedValue } from 'react-native-reanimated';
import { NativeEntryV2HandoffContext, type NativeEntryV2Handoff } from '../src/nativeEntryV2Handoff';
import { PrototypeProvider } from '../src/PrototypeContext';
import { canApplyWarmEntryV2, getLocalOpeningVariant, isExplicitEntryV2Link, isRepeatMobileOpeningLink, type LocalOpeningVariant } from '../src/localOpeningPreviewRoute';

function NavigationWithOpening() {
  const light = useColorScheme() === 'light';
  const palette = KOMI_TOKENS[light ? 'light' : 'dark'];
  const query = useGlobalSearchParams();
  const path = usePathname();
  const v2Gate = process.env.EXPO_PUBLIC_KOMI_ENTRY_V2_QA === '1';
  const [v2Link, setV2Link] = useState<number | null>(null);
  const v2Sequence = useRef(0);
  const v2Handled = useRef(0);
  const requested = getLocalOpeningVariant(path, query, process.env.EXPO_PUBLIC_KOMI_ENTRY_V1_QA === '1', v2Gate)
    ?? (v2Gate && v2Link != null && canApplyWarmEntryV2(path, query) ? 'v2' : null);
  const seen = useRef({ preview: false, 'mobile-v2': false, v1: false, v2: false });
  const [opening, setOpening] = useState<{ version: LocalOpeningVariant; quick: boolean } | null>(null);
  const [explicitReplay, setExplicitReplay] = useState(0);
  const handledReplay = useRef(0);
  const [v1Visible, setV1Visible] = useState(false);
  const [v2Visible, setV2Visible] = useState(false);
  const brand = useRef<View>(null);
  const headerOpacity = useSharedValue(1);
  const handoff = useMemo(() => ({ brand, headerOpacity }), [headerOpacity]);
  const done = useCallback(() => {
    headerOpacity.value = 1;
    setV1Visible(false);
    setV2Visible(false);
    setOpening(null);
  }, [headerOpacity]);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (v2Gate) setV2Link(isExplicitEntryV2Link(url) ? ++v2Sequence.current : null);
      if (seen.current['mobile-v2'] && isRepeatMobileOpeningLink(url)) setExplicitReplay(Date.now());
    });
    return () => subscription.remove();
  }, [v2Gate]);
  useLayoutEffect(() => {
    if (!requested) { done(); return; }
    if (requested === 'v2' && v2Link != null && v2Handled.current !== v2Link) {
      v2Handled.current = v2Link;
      seen.current.v2 = true;
      setOpening(previous => previous?.version === 'v2' ? previous : { version: 'v2', quick: false });
      return;
    }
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
  }, [requested, explicitReplay, v2Link, done]);

  const active = opening?.version === requested ? opening : null;
  const activeV2 = active?.version === 'mobile-v2';
  // Modules stay out of the regular launch path. The prototype has no persistent native prefs store.
  const Pixel = active?.version === 'preview'
    ? require('../src/components/LocalOpeningPreview').default as ComponentType<{ onDone: () => void }> : null;
  const Vector = activeV2
    ? require('../src/components/LocalOpeningSignature').default as ComponentType<{ onDone: () => void; quick: boolean }> : null;
  const EntryV1 = process.env.EXPO_PUBLIC_KOMI_ENTRY_V1_QA === '1' && active?.version === 'v1'
    ? require('../src/components/LocalEntryV1').default as ComponentType<{
        onDone: () => void; onShow: () => void;
      }> : null;
  const EntryV2 = process.env.EXPO_PUBLIC_KOMI_ENTRY_V2_QA === '1' && active?.version === 'v2'
    ? require('../src/components/LocalEntryV2').default as ComponentType<{
        onDone: () => void; onShow: () => void; handoff: NativeEntryV2Handoff;
      }> : null;
  const showV1 = useCallback(() => setV1Visible(true), []);
  const showV2 = useCallback(() => setV2Visible(true), []);
  const qaCoverVisible = Boolean(EntryV1 && v1Visible) || Boolean(EntryV2 && v2Visible);
  const coverVisible = activeV2 || qaCoverVisible;
  return (
    <View style={[styles.root, { backgroundColor: palette.page }]}>
      <StatusBar barStyle={light && !qaCoverVisible ? 'dark-content' : 'light-content'} backgroundColor={palette.page} />
      <View style={styles.root} accessibilityElementsHidden={coverVisible}
        importantForAccessibility={coverVisible ? 'no-hide-descendants' : 'auto'}>
        <NativeEntryV2HandoffContext.Provider value={EntryV2 ? handoff : null}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.page } }} />
        </NativeEntryV2HandoffContext.Provider>
      </View>
      {Pixel && <Pixel onDone={done} />}
      {Vector && <Vector onDone={done} quick={active?.quick ?? false} />}
      {EntryV1 && <EntryV1 onDone={done} onShow={showV1} />}
      {EntryV2 && <EntryV2 onDone={done} onShow={showV2} handoff={handoff} />}
    </View>
  );
}

export default function RootLayout() {
  return <GestureHandlerRootView style={styles.root}><PrototypeProvider><NavigationWithOpening /></PrototypeProvider></GestureHandlerRootView>;
}

const styles = StyleSheet.create({ root: { flex: 1 } });
