import { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { RENAISSANCE_FACADE_INKS as ink } from '@koma-b2c/design-tokens/renaissance';
import { DEMO_CARD_CODE,DEMO_CARD_NUMBERS,DEMO_PAYMENT_CARDS,demoCardMatch,demoCardPrefix,formatDemoCardInput,maskedDemoCard,type DemoPaymentCardId } from '@koma-b2c/domain/prototype-payment-methods';
import { Action, Copy, design, Field } from './ui';
import { useStudio } from './context';

type CardFixture=typeof DEMO_PAYMENT_CARDS[number];
type Focus='number'|'holder'|'expiry'|'cvv'|null;
export function PaymentCardEditor({available,onSave,onCancel}:{available:readonly CardFixture[];onSave:(id:DemoPaymentCardId)=>void;onCancel:()=>void}) {
  const {p}=useStudio();
  const [number,setNumber]=useState(''),[holder,setHolder]=useState(''),[month,setMonth]=useState(''),[year,setYear]=useState(''),[code,setCode]=useState('');
  const [focus,setFocus]=useState<Focus>(null),[error,setError]=useState('');
  const ids=available.map(card=>card.id);
  const now=new Date(),current=now.getFullYear();
  const id=demoCardMatch(number,ids);
  const brand=number?available.find(card=>DEMO_CARD_NUMBERS[card.id].startsWith(number))?.brand:undefined;
  const valid=!!id&&holder.trim().length>=3&&Number(month)>=1&&Number(month)<=12&&year.length===4&&Number(year)>=current&&Number(year)<=current+10&&(Number(year)>current||Number(month)>=now.getMonth()+1)&&code===DEMO_CARD_CODE;
  const reduced=useReducedMotion();
  const flip=useSharedValue(0);
  useEffect(()=>{flip.value=reduced?(focus==='cvv'?180:0):withTiming(focus==='cvv'?180:0,{duration:420});},[focus,reduced,flip]);
  const frontAnim=useAnimatedStyle(()=>({transform:[{perspective:1000},{rotateY:`${flip.value}deg`}]}));
  const backAnim=useAnimatedStyle(()=>({transform:[{perspective:1000},{rotateY:`${flip.value+180}deg`}]}));
  const bind=(field:Focus)=>({onFocus:()=>setFocus(field),onBlur:()=>setFocus(previous=>previous===field?null:previous)});
  const highlight=(field:Focus)=>({borderColor:focus===field?ink.corn:'transparent',borderWidth:1,borderRadius:4,padding:3});
  function fill(card:CardFixture){setNumber(DEMO_CARD_NUMBERS[card.id]);setHolder('KÔMI TESTE');setMonth('12');setYear(String(current+1));setCode(DEMO_CARD_CODE);setError('');setFocus(null);}
  return <View style={design.group}>
    <Copy kind="title">Adicionar cartão de teste</Copy>
    <Copy kind="kicker">Ambiente de teste</Copy><Copy kind="meta">Use apenas exemplos fictícios. Não informe dados reais.</Copy>
    <View style={styles.stage} accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Animated.View style={[styles.face,frontAnim]} testID="demo-card-front">
        <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 340 215" preserveAspectRatio="none"><Circle cx="292" cy="148" r="108" stroke={ink.orange} strokeWidth="1.2" opacity=".32" fill="none"/><Circle cx="292" cy="148" r="89" stroke={ink.orange} strokeWidth="1.2" opacity=".32" fill="none"/><Circle cx="292" cy="148" r="70" stroke={ink.orange} strokeWidth="1.2" opacity=".32" fill="none"/><Path d="M0 178 340 48M0 195 340 65" stroke={ink.orange} opacity=".32" fill="none"/></Svg>
        <View style={[design.line,{justifyContent:'space-between'}]}><Copy kind="head" color={ink.corn}>KÔMI</Copy><Copy kind="label" color={ink.cream}>{brand??'Cartão'}</Copy></View>
        <View style={{width:33,height:23,borderRadius:5,backgroundColor:ink.corn}}/>
        <View style={highlight('number')}><Copy color={ink.cream} kind="label" style={{fontSize:16,letterSpacing:.7}}>{maskedDemoCard(number)}</Copy></View>
        <View style={[design.line,{alignItems:'flex-end',justifyContent:'space-between'}]}><View style={[highlight('holder'),{flex:1}]}><Copy kind="kicker" color={ink.cream}>Titular</Copy><Copy kind="label" color={ink.cream} numberOfLines={1}>{holder.trim()||'NOME NO CARTÃO'}</Copy></View><View style={highlight('expiry')}><Copy kind="kicker" color={ink.cream}>Validade</Copy><Copy kind="label" color={ink.cream}>{month||'MM'}/{year?year.slice(-2):'AA'}</Copy></View></View>
      </Animated.View>
      <Animated.View style={[styles.face,backAnim]} testID="demo-card-back"><View style={{height:35,backgroundColor:'#080807',marginHorizontal:-15}}/><Copy kind="head" color={ink.corn}>KÔMI</Copy><View><Copy kind="kicker" color={ink.cream} style={{textAlign:'right'}}>Código</Copy><View style={{padding:7,borderRadius:6,backgroundColor:ink.cream,borderWidth:2,borderColor:ink.corn}}><Copy color={ink.black} style={{textAlign:'right'}}>{code.length?'•'.repeat(code.length):'•••'}</Copy></View></View></Animated.View>
    </View>
    <Copy kind="meta" style={{textAlign:'center'}}>{focus==='cvv'?'Verso · código de segurança':'Frente do cartão'}</Copy>
    <View style={design.wrap}>{available.map(card=><Action key={card.id} label={card.brand} accessibilityLabel={'Preencher exemplo '+card.brand} onPress={()=>fill(card)} icon="payment"/>)}</View>
    <Field label="Número de teste" value={formatDemoCardInput(number)} keyboardType="number-pad" textContentType="none" maxLength={19} {...bind('number')} onChangeText={raw=>{const digits=raw.replace(/\D/g,'');if(digits.length<=16&&demoCardPrefix(digits,ids)){setNumber(digits);setError('');}else setError('Use apenas um número do exemplo de teste.');}}/>
    {!!error&&<Copy live color={p.orderClosed}>{error}</Copy>}
    <Field label="Titular fictício" value={holder} maxLength={32} autoCapitalize="characters" {...bind('holder')} onChangeText={setHolder}/>
    <View style={design.line}><View style={{flex:1}}><Field label="Mês de validade" value={month} keyboardType="number-pad" maxLength={2} {...bind('expiry')} onChangeText={text=>setMonth(text.replace(/\D/g,''))}/></View><View style={{flex:1}}><Field label="Ano de validade" value={year} keyboardType="number-pad" maxLength={4} {...bind('expiry')} onChangeText={text=>setYear(text.replace(/\D/g,''))}/></View></View>
    <Field label="Código de teste" value={code} secureTextEntry keyboardType="number-pad" textContentType="none" maxLength={3} {...bind('cvv')} onChangeText={text=>{const digits=text.replace(/\D/g,'');if(DEMO_CARD_CODE.startsWith(digits))setCode(digits);}}/>
    <Copy kind="meta">Use 123, código fictício.</Copy>
    <Action label="Salvar cartão de teste" primary disabled={!valid} onPress={()=>{if(valid&&id)onSave(id);}}/>
    <Action label="Cancelar" onPress={onCancel}/>
  </View>;
}
const styles=StyleSheet.create({stage:{width:'100%',maxWidth:350,aspectRatio:1.586,alignSelf:'center'},face:{...StyleSheet.absoluteFillObject,padding:15,backgroundColor:ink.black,borderRadius:13,borderWidth:1,borderColor:ink.palm,overflow:'hidden',backfaceVisibility:'hidden',justifyContent:'space-between'}});
