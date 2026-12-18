import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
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
      <View style={{ borderRadius: 10, width: 34, height: 34, backgroundColor: p.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
        <KomaIcon name="pin" size={18} color={p.accentText}/>
      </View>
      <View style={{ flexShrink: 1 }}>
        <Copy kind="label" style={{ fontSize: 16 }}>{title}</Copy>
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

let seenClubCue = false;

export function ClubMascot() {
  const { navigate, p, theme } = useStudio();
  const reduced = useReducedMotion();
  const beat=useSharedValue(1);
  const [cue,setCue]=useState(false);
  const imageStyle=useAnimatedStyle(()=>({transform:[{scale:beat.value}]}));
  useEffect(()=>{
    if(seenClubCue)return;
    const intro=setTimeout(()=>{
      seenClubCue=true;
      setCue(true);
      if(!reduced)beat.value=withSequence(withTiming(1.08,{duration:180}),withTiming(.98,{duration:200}),
        withTiming(1.04,{duration:120}),withTiming(1,{duration:160}));
    },800);
    const hide=setTimeout(()=>setCue(false),5000);
    return ()=>{clearTimeout(intro);clearTimeout(hide);cancelAnimation(beat);};
  },[beat,reduced]);
  return <Pressable accessibilityRole="button" accessibilityLabel="Marmitinha, abrir Clube KÔMI"
    onPress={()=>navigate('/clube')} style={design.touch}>
    <Animated.View style={[imageStyle,{width:36,height:38,overflow:'visible'}]}>
      <Image source={require('../../../web/public/brand/entry-v2/smoke.png')} accessible={false} resizeMode="stretch"
        style={{position:'absolute',width:44,height:20.075,left:3.5,top:6}}/>
      <Image source={require('../../../web/public/brand/entry-v2/face.png')} accessible={false} resizeMode="stretch"
        style={{position:'absolute',width:96,height:43.8,left:-24.3,top:-8,tintColor:theme==='light'?p.textPrimary:undefined}}/>
    </Animated.View>
    {cue && <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={{position:'absolute',top:44,right:0,width:110,paddingHorizontal:8,paddingVertical:5,borderRadius:10,
        alignItems:'center',backgroundColor:p.actionBg}}>
      <View style={{position:'absolute',width:9,height:9,top:-4,right:17,borderRadius:2,
        backgroundColor:p.actionBg,transform:[{rotate:'45deg'}]}}/>
      <Copy kind="label" color={p.actionText} style={{fontSize:11,lineHeight:14}}>Conheça o Clube</Copy>
    </View>}
  </Pressable>;
}
