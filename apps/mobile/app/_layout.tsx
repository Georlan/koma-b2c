import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Linking, StatusBar, StyleSheet, View, useColorScheme } from 'react-native';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import { useSharedValue } from 'react-native-reanimated';
import { NativeEntryV2HandoffContext, type NativeEntryV2Handoff } from '../src/nativeEntryV2Handoff';
import { PrototypeProvider } from '../src/PrototypeContext';
import { canApplyWarmEntryV2, consumeNativeEntryV2Link, getLocalOpeningVariant, isRepeatMobileOpeningLink,
  NATIVE_ENTRY_WARM_TTL_MS, readNativeEntryV2Link, rememberNativeEntryV2Link, takeNativeEntryInitialLink,
  isPlainNativeLaunch, type LocalOpeningVariant, type NativeEntryV2Intent, type NativeEntryV2Variant } from '../src/localOpeningPreviewRoute';

function NavigationWithOpening() {
  const light = useColorScheme() === 'light';
  const palette = KOMI_TOKENS[light ? 'light' : 'dark'];
  const query = useGlobalSearchParams();
  const path = usePathname();
  const v2Gate = process.env.EXPO_PUBLIC_KOMI_ENTRY_V2_QA === '1';
  const defaultEnabled = process.env.EXPO_PUBLIC_KOMI_ENTRY_DEFAULT !== '0';
  const [coldLaunch] = useState(() => {
    if (!v2Gate && !defaultEnabled) return { normal: false, qa: null };
    try {
      const url = (require('expo-linking') as typeof import('expo-linking')).getLinkingURL();
      return {
        normal: defaultEnabled && isPlainNativeLaunch(url),
        qa: v2Gate ? takeNativeEntryInitialLink(() => url) : null,
      };
    } catch {
      // A launch that cannot be classified must not obstruct an external destination.
      return { normal: false, qa: null };
    }
  });
  const coldEntry = coldLaunch.qa;
  const [v2Link, setV2Link] = useState<NativeEntryV2Intent | null>(() => v2Gate ? readNativeEntryV2Link() : null);
  const v2Handled = useRef(0);
  const verifiedWarm = v2Gate && v2Link &&
    (v2Handled.current === v2Link.id || Date.now() - v2Link.receivedAt <= NATIVE_ENTRY_WARM_TTL_MS) &&
    canApplyWarmEntryV2(path, query, v2Link.variant);
  const routeEntry = getLocalOpeningVariant(path, query, process.env.EXPO_PUBLIC_KOMI_ENTRY_V1_QA === '1', v2Gate);
  const verifiedCold = coldEntry && path === '/' && (Object.keys(query).length === 0 || routeEntry === coldEntry);
  const [normalLaunch] = useState(() => coldLaunch.normal && path === '/' && Object.keys(query).length === 0);
  const normalRoute = normalLaunch && path === '/' && Object.keys(query).length === 0;
  const requested = routeEntry ?? (verifiedWarm ? v2Link.variant : null) ?? (verifiedCold ? coldEntry : null) ?? (normalRoute ? 'v2.1' : null);
  const seen = useRef({ preview: false, 'mobile-v2': false, v1: false, v2: false, 'v2.1': false });
  const [opening, setOpening] = useState<{ version: LocalOpeningVariant; quick: boolean } | null>(
    () => normalRoute ? { version: 'v2.1', quick: false } : verifiedCold && requested === coldEntry ? { version: coldEntry, quick: false } : null,
  );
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
      if (v2Gate) setV2Link(rememberNativeEntryV2Link(url));
      if (seen.current['mobile-v2'] && isRepeatMobileOpeningLink(url)) setExplicitReplay(Date.now());
    });
    return () => subscription.remove();
  }, [v2Gate]);
  useLayoutEffect(() => {
    if (!requested) { done(); return; }
    if (v2Link && requested === v2Link.variant && v2Handled.current !== v2Link.id) {
      v2Handled.current = v2Link.id;
      consumeNativeEntryV2Link(v2Link.id);
      seen.current[requested] = true;
      setOpening(previous => previous?.version === requested ? previous : { version: requested, quick: false });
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
  // Only the selected version is ever mounted; regular entry uses the approved V2.1.
  const Pixel = active?.version === 'preview'
    ? require('../src/components/LocalOpeningPreview').default as ComponentType<{ onDone: () => void }> : null;
  const Vector = activeV2
    ? require('../src/components/LocalOpeningSignature').default as ComponentType<{ onDone: () => void; quick: boolean }> : null;
  const EntryV1 = process.env.EXPO_PUBLIC_KOMI_ENTRY_V1_QA === '1' && active?.version === 'v1'
    ? require('../src/components/LocalEntryV1').default as ComponentType<{
        onDone: () => void; onShow: () => void;
      }> : null;
  const entryVariant = active?.version === 'v2' || active?.version === 'v2.1' ? active.version : null;
  const EntryV2 = (v2Gate || defaultEnabled) && entryVariant
    ? require('../src/components/LocalEntryV2').default as ComponentType<{
        onDone: () => void; onShow: () => void; handoff: NativeEntryV2Handoff; variant: NativeEntryV2Variant;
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
        {/* Register the real Home brand at mount, not after the overlay has started decoding. */}
        <NativeEntryV2HandoffContext.Provider value={v2Gate || defaultEnabled ? handoff : null}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.page } }} />
        </NativeEntryV2HandoffContext.Provider>
      </View>
      {Pixel && <Pixel onDone={done} />}
      {Vector && <Vector onDone={done} quick={active?.quick ?? false} />}
      {EntryV1 && <EntryV1 onDone={done} onShow={showV1} />}
      {EntryV2 && entryVariant && <EntryV2 key={entryVariant} variant={entryVariant} onDone={done} onShow={showV2} handoff={handoff} />}
    </View>
  );
}

export default function RootLayout() {
  return <GestureHandlerRootView style={styles.root}><PrototypeProvider><NavigationWithOpening /></PrototypeProvider></GestureHandlerRootView>;
}

const styles = StyleSheet.create({ root: { flex: 1 } });
