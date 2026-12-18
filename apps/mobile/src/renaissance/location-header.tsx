import { useEffect, useState } from 'react';
import { AppState, Image, Pressable, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { CLUB_HOME_INVITE_REVISION } from '@koma-b2c/domain/prototype-club-home';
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

export function ClubMascot() {
  const { navigate, p, theme, prefs, commit } = useStudio();
  const reduced = useReducedMotion();
  const hop=useSharedValue(0);
  const spark=useSharedValue(0);
  const [ready,setReady]=useState(false);
  const opened=(prefs.clubCueRevision??0)>=CLUB_HOME_INVITE_REVISION;
  const cue=ready && !opened;
  const sparkStyle=useAnimatedStyle(()=>({transform:[{translateX:-spark.value*4},{translateY:-spark.value*7},{scale:1+spark.value*.22}]}));
  const imageStyle=useAnimatedStyle(()=>({transform:[{translateY:hop.value}]}));
  useEffect(()=>{
    const bounce=()=>{
      if(reduced || AppState.currentState!=='active')return;
      hop.value=withSequence(withTiming(-4,{duration:230}),withTiming(0,{duration:180}),
        withTiming(-2.5,{duration:150}),withTiming(0,{duration:160}));
      if(!opened)spark.value=withSequence(withTiming(0,{duration:220}),withTiming(-1,{duration:80}),withTiming(1,{duration:170}),withTiming(0,{duration:220}));
    };
    const intro=setTimeout(()=>{setReady(true);bounce();},650);
    const repeat=!reduced && !opened ? setInterval(bounce,4800) : undefined;
    return ()=>{clearTimeout(intro);clearInterval(repeat);cancelAnimation(hop);cancelAnimation(spark);};
  },[hop,spark,reduced,opened]);
  function openClub(){
    if(!opened)commit({clubCueRevision:CLUB_HOME_INVITE_REVISION});
    navigate('/clube');
  }
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel="Marmitinha, abrir Clube KÔMI"
      onPress={openClub} style={[design.headerAction,{backgroundColor:p.accentSoft}]}>
      <Animated.View style={[imageStyle,{width:36,height:38,overflow:'visible'}]}>
        <Image source={require('../../../web/public/brand/entry-v2/smoke.png')} accessible={false} resizeMode="stretch"
          style={{position:'absolute',width:44,height:20.075,left:0.1,top:5.1}}/>
        <Image source={require('../../../web/public/brand/entry-v2/face.png')} accessible={false} resizeMode="stretch"
          style={{position:'absolute',width:96,height:43.8,left:-24.3,top:-9.45,tintColor:theme==='light'?p.textPrimary:undefined}}/>
      </Animated.View>
    </Pressable>
    {cue && <Pressable accessibilityRole="button" accessibilityLabel="Conheça o Clube"
      onPress={openClub}
      style={{position:'absolute',top:44,right:13,width:110,paddingHorizontal:8,paddingVertical:3,borderRadius:10,
        alignItems:'center',backgroundColor:p.actionBg}}>
      <View pointerEvents="none" style={{position:'absolute',width:9,height:9,top:-4,right:17,borderRadius:2,
        backgroundColor:p.actionBg,transform:[{rotate:'45deg'}]}}/>
      <Animated.View pointerEvents="none" accessible={false}
        style={[sparkStyle,{position:'absolute',left:-15,top:-6,width:16,height:16,borderRadius:8,
          alignItems:'center',justifyContent:'center',backgroundColor:p.page,borderColor:p.accentText,borderWidth:1}]}>
        <Copy kind="label" color={p.accentText} style={{fontSize:10,lineHeight:12}}>!</Copy>
      </Animated.View>
      <Copy kind="label" color={p.actionText} style={{fontSize:11,lineHeight:14}}>Conheça o Clube</Copy>
    </Pressable>}
  </>;
}
