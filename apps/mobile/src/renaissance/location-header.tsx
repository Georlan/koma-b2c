import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { activeDeliveryAddress, DELIVERY_CITIES } from '@koma-b2c/domain/prototype-home-personal';
import { LOCATION_MESSAGES } from '@koma-b2c/domain/prototype-browse-location';
import { RENAISSANCE } from '@koma-b2c/design-tokens/renaissance';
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
  const shown = address?.city === city ? address : undefined;
  const gps = useNativeBrowseLocation({
    active: !!home, enabled: !!homePersonal.browseByLocation, city, monitor: true,
    onUse: current => {
      setCity(current.city);
      setHomePersonal(previous => ({ ...previous, browseByLocation: true }));
    },
  });
  const suggestion = gps.suggestion;
  const warning = suggestion ? (suggestion.city === city ? 'Você mudou de local' : 'GPS: ' + suggestion.city)
    : homePersonal.browseByLocation && gps.message === LOCATION_MESSAGES.outside ? 'Fora da área da prévia' : undefined;
  function close() { gps.cancel(); setDialog(undefined); }

  return <>
    <Pressable style={[design.line, design.touch, { flex: 1, justifyContent: 'flex-start', paddingEnd: 4 }]}
      accessibilityRole="button" accessibilityLabel={'Cidade, ' + city}
      accessibilityHint={warning ?? (shown ? 'Endereço: ' + shown.label : 'Alterar localização ou endereço')}
      onPress={() => home ? setDialog('location') : push({ type: 'city' })}>
      <View style={{ borderRadius: 10, width: 34, height: 34, backgroundColor: p.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
        <KomaIcon name="pin" size={18} color={p.accentText}/>
      </View>
      <View style={{ flexShrink: 1 }}>
        <Copy kind="meta">{shown ? 'Entregar em · ' + city : 'Sua localização'}</Copy>
        <Copy kind="label" style={{ fontSize: 16 }}>{shown?.label ?? city}</Copy>
        {!!warning && <Copy kind="label" live color={p.accentText}>{warning}</Copy>}
      </View>
      <KomaIcon name="chevron" size={12} color={p.textMuted}/>
    </Pressable>
    {dialog === 'location' && <NativeHomePanel title="Sua localização" p={KOMI_TOKENS[theme]} onClose={close}>
      {!!suggestion && <View style={design.group}>
        <Copy kind="label" live>{suggestion.city === city ? 'Você mudou de local' : 'Você parece estar em ' + suggestion.city}</Copy>
        <Copy kind="meta">A vitrine muda só se você confirmar. Sacola e endereço de entrega são mantidos.</Copy>
        <Action label="Usar localização detectada" primary onPress={gps.accept}/>
      </View>}
      <LineLink label={gps.pending ? 'Localizando…' : 'Usar minha localização'} hint="Confere sua cidade enquanto você usa o app." icon="pin" disabled={gps.pending} onPress={gps.locate}/>
      {!!gps.message && <Copy live kind="meta">{gps.message}</Copy>}
      {homePersonal.browseByLocation && <Action label="Desativar atualização por GPS" onPress={() => {
        gps.clear();
        setHomePersonal(previous => ({ ...previous, browseByLocation: undefined }));
      }}/>}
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

export function ClubMascot() {
  const { navigate } = useStudio();
  const reduced = useReducedMotion();
  const bounce = useSharedValue(0);
  const imageStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bounce.value }] }));
  useEffect(() => {
    if (reduced) return;
    const intro = setTimeout(() => {
      bounce.value = withSequence(withTiming(-5, { duration: 180 }), withTiming(0, { duration: 220 }),
        withTiming(-2, { duration: 140 }), withTiming(0, { duration: 160 }));
    }, 500);
    return () => { clearTimeout(intro); cancelAnimation(bounce); };
  }, [bounce, reduced]);
  return <Pressable accessibilityRole="button" accessibilityLabel="Marmitinha, abrir Clube KÔMI"
    onPress={() => navigate('/clube')} style={design.touch}>
    <Animated.View style={[imageStyle, { width: 36, height: 38, borderRadius: 13, overflow: 'hidden', backgroundColor: RENAISSANCE.black }]}>
      {[require('../../../web/public/brand/entry-v2/smoke.png'), require('../../../web/public/brand/entry-v2/face.png')].map((source,index) =>
        <Image key={index} source={source} accessible={false}
          resizeMode="stretch" style={{ position: 'absolute', width: 80, height: 36.5, left: -17, top: 1 }}/>)}
    </Animated.View>
  </Pressable>;
}
