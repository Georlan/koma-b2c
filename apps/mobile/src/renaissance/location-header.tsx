import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { AppState, Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { CLUB_HOME_INVITE_LABEL } from '@koma-b2c/domain/prototype-club-home';
import { activeDeliveryAddress, DELIVERY_CITIES } from '@koma-b2c/domain/prototype-home-personal';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { NativeAddressPanel, NativeHomePanel } from '../components/NativeHomePanels';
import { KomaIcon } from '../components/KomaIcon';
import { useNativeBrowseLocation } from '../useNativeBrowseLocation';
import { usePrototype } from '../PrototypeContext';
import { useStudio } from './context';
import { Action, Copy, design, LineLink } from './ui';

export function NativeLocationHeader({ home }: { home?: boolean }) {
  const { p, theme, push } = useStudio();
  const { city, setCity, homePersonal, setHomePersonal } = usePrototype();
  const [dialog, setDialog] = useState<'location' | 'addresses'>();
  const address = activeDeliveryAddress(homePersonal);
  const shown = home ? homePersonal.lastDeliveryAddress ?? (address?.city === city ? address : undefined) : undefined;
  const title = shown ? shown.street + ', ' + shown.number : (home ? homePersonal.lastOrderCity : undefined) ?? city;
  const gps = useNativeBrowseLocation({
    active: dialog === 'location', enabled: false, city, onUse: current => setCity(current.city),
  });
  function close() { gps.cancel(); setDialog(undefined); }

  return <>
    <Pressable style={[design.line, design.touch, { flex: 1, justifyContent: 'flex-start', paddingEnd: 4 }]}
      accessibilityRole="button" accessibilityLabel={(shown ? 'Endereço de entrega: ' : 'Cidade, ') + title}
      accessibilityHint="Alterar localização ou endereço"
      onPress={() => home ? setDialog('location') : push({ type: 'city' })}>
      {home ? <KomaIcon name="pin" size={16} color={p.accentText}/> : <View style={{ borderRadius: 10, width: 34, height: 34, backgroundColor: p.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
        <KomaIcon name="pin" size={18} color={p.accentText}/>
      </View>}
      <View style={{ flexShrink: 1 }}>
        <Copy kind="label" numberOfLines={home ? 2 : undefined} style={{ fontSize: home ? 14 : 16 }}>{title}</Copy>
      </View>
      <KomaIcon name="chevron" size={12} color={p.textMuted}/>
    </Pressable>
    {dialog === 'location' && <NativeHomePanel title="Sua localização" p={KOMI_TOKENS[theme]} onClose={close}>
      <LineLink label={gps.pending ? 'Localizando…' : 'Usar minha localização'} hint="Localize sua cidade para explorar restaurantes." icon="pin" disabled={gps.pending} onPress={gps.locate}/>
      {!!gps.message && <Copy live kind="meta">{gps.message}</Copy>}
      <Action label="Endereços salvos" onPress={() => setDialog('addresses')}/>
      <Copy kind="head">Explorar outra cidade</Copy>
      {DELIVERY_CITIES.map(candidate => <Action key={candidate} label={candidate} selected={candidate === city}
        onPress={() => { setCity(candidate); close(); }}/>)}
    </NativeHomePanel>}
    {dialog === 'addresses' && <NativeAddressPanel personal={homePersonal} city={city}
      p={KOMI_TOKENS[theme]} onUpdate={setHomePersonal} onSelected={selected => setCity(selected.city)}
      onClose={close}/>}
  </>;
}

export function useClubHomeMotion(active: boolean) {
  const reduced = useReducedMotion();
  const hop = useSharedValue(0);
  const sweep = useSharedValue(0);
  const width = useSharedValue(0);
  const imageStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }] }));
  const sheenStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -80 + sweep.value * (width.value + 120) }, { skewX: '-20deg' }],
  }));
  useFocusEffect(useCallback(() => {
    if (!active || reduced) return;
    const animate = () => {
      if (AppState.currentState !== 'active') return;
      hop.value = withSequence(withTiming(-4, { duration: 230 }), withTiming(0, { duration: 180 }),
        withTiming(-2.5, { duration: 150 }), withTiming(0, { duration: 160 }));
      sweep.value = 0;
      sweep.value = withTiming(1, { duration: 860 });
    };
    const intro = setTimeout(animate, 650);
    const repeat = setInterval(animate, 4800);
    return () => {
      clearTimeout(intro);
      clearInterval(repeat);
      cancelAnimation(hop);
      cancelAnimation(sweep);
      hop.value = 0;
      sweep.value = 0;
    };
  }, [active, hop, reduced, sweep]));
  return { imageStyle, sheenStyle, width, reduced };
}

type ClubMotion = ReturnType<typeof useClubHomeMotion>;

// The Home and the no-coverage state use the same official two-layer character art.
export function MarmitinhaArt({ scale = 1, testID }: { scale?: number; testID?: string }) {
  const { p, theme } = useStudio();
  return <View testID={testID} pointerEvents="none" accessible={false} accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants" style={{ width: 36 * scale, height: 38 * scale, overflow: 'hidden' }}>
    <Image source={require('../../../web/public/brand/entry-v2/smoke.png')} accessible={false} resizeMode="stretch"
      style={{ position: 'absolute', width: 44 * scale, height: 20.075 * scale, left: .1 * scale, top: 5.1 * scale }}/>
    <Image source={require('../../../web/public/brand/entry-v2/face.png')} accessible={false} resizeMode="stretch"
      style={{ position: 'absolute', width: 96 * scale, height: 43.8 * scale, left: -24.3 * scale, top: -9.45 * scale,
        tintColor: theme === 'light' ? p.textPrimary : undefined }}/>
  </View>;
}

export function ClubMascot({ motion, onPress }: { motion: ClubMotion; onPress: () => void }) {
  const { p } = useStudio();
  const [focused, setFocused] = useState(false);
  return <Pressable accessibilityRole="button" accessibilityLabel="Marmitinha, abrir Clube KÔMI"
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    onPress={onPress} style={({ pressed }) => [design.headerAction, {
      backgroundColor: p.accentSoft, opacity: pressed ? .78 : 1,
      outlineColor: p.accentText, outlineWidth: focused ? 2 : 0, outlineOffset: 1,
    }]}>
    <Animated.View pointerEvents="none" style={motion.imageStyle}>
      <MarmitinhaArt />
    </Animated.View>
  </Pressable>;
}

export function ClubHomeInvite({ motion, onPress }: { motion: ClubMotion; onPress: () => void }) {
  const { p } = useStudio();
  const [focused, setFocused] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const compact = Math.min(width, 690) < 420 + Math.max(0, fontScale - 1) * 144;
  return <Pressable accessibilityRole="button" accessibilityLabel={CLUB_HOME_INVITE_LABEL}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPress={onPress}
    onLayout={event => { motion.width.value = event.nativeEvent.layout.width; }}
    style={({ pressed }) => [design.touch, { maxWidth: '42%', borderRadius: 24, opacity: pressed ? .8 : 1,
      outlineColor: p.accentText, outlineWidth: focused ? 2 : 0, outlineOffset: -1 }]}>
    <View pointerEvents="none" style={[clubStyles.invite, { backgroundColor: p.actionBg }]}>
      <View style={[clubStyles.tail, { backgroundColor: p.actionBg }]}/>
      {!motion.reduced && !focused && <View style={clubStyles.sheenClip}>
        <Animated.View style={[clubStyles.sheen, { backgroundColor: p.actionText }, motion.sheenStyle]}/>
      </View>}
      <Copy kind="label" color={p.actionText} numberOfLines={1} style={clubStyles.inviteCopy}>
        {compact ? 'Clube' : CLUB_HOME_INVITE_LABEL}
      </Copy>
    </View>
  </Pressable>;
}

const clubStyles = StyleSheet.create({
  invite: { maxWidth: '100%', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 18 },
  inviteCopy: { fontSize: 13, textAlign: 'center' },
  tail: { position: 'absolute', top: '50%', marginTop: -4, right: -2, width: 8, height: 8, borderRadius: 1.5, transform: [{ rotate: '45deg' }] },
  sheenClip: { ...StyleSheet.absoluteFillObject, borderRadius: 24, overflow: 'hidden' },
  sheen: { width: 50, height: '100%', opacity: .12 },
});
