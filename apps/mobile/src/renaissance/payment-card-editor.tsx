import { useEffect, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { RENAISSANCE_FACADE_INKS as ink } from '@koma-b2c/design-tokens/renaissance';
import {
  DEMO_CARD_CODE, DEMO_CARD_NUMBERS, DEMO_PAYMENT_CARDS, demoCardMatch, demoCardPrefix,
  formatDemoCardInput, maskedDemoCard, type DemoPaymentCardId,
} from '@koma-b2c/domain/prototype-payment-methods';
import { Action, Copy, design, Field } from './ui';
import { useStudio } from './context';

type CardFixture = typeof DEMO_PAYMENT_CARDS[number];
type Focus = 'number' | 'holder' | 'expiry' | 'cvv' | null;
type Brand = CardFixture['brand'];
const wordmark = require('../../assets/brand/komi-wordmark-dark.png');
const mono = Platform.OS === 'ios' ? 'Menlo' : 'monospace';
const CARD_RATIO = 85.60 / 53.98;
const flipTiming = { duration: 320 };
const grainLines = Array.from({ length: 22 }, (_, i) => {
  const origin = i * 9 + 130;
  return `M${origin} 215 L${origin + 98} 117`;
}).join(' ');

function CardMaterial({ children }: { children: React.ReactNode }) {
  return <Svg width="100%" height="100%" viewBox="0 0 340 215" preserveAspectRatio="none" accessible={false}>
    <Defs>
      <LinearGradient id="cardMatte" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0" stopColor={ink.palm} stopOpacity=".28"/>
        <Stop offset=".65" stopColor={ink.black} stopOpacity="0"/>
        <Stop offset="1" stopColor={ink.cream} stopOpacity=".055"/>
      </LinearGradient>
      <LinearGradient id="chipMetal" x1="10%" y1="0%" x2="80%" y2="100%">
        <Stop offset="0" stopColor={ink.cream}/>
        <Stop offset=".43" stopColor={ink.corn}/>
        <Stop offset=".7" stopColor={ink.corn}/>
        <Stop offset="1" stopColor={ink.cream}/>
      </LinearGradient>
    </Defs>
    <Rect width="340" height="215" fill={ink.black} rx="15"/>
    <Rect width="340" height="215" fill="url(#cardMatte)" rx="15"/>
    <Path d={grainLines} stroke={ink.cream} strokeWidth=".65" opacity=".055"/>
    <Rect x=".75" y=".75" width="338.5" height="213.5" fill="none" rx="14.25" stroke={ink.cream} strokeOpacity=".17" strokeWidth="1.5"/>
    {children}
  </Svg>;
}

function CardChip() {
  return <>
    <Rect x="24" y="60" width="49" height="36" rx="6" fill={ink.black} stroke={ink.cream} strokeOpacity=".28" strokeWidth=".7"/>
    <Rect x="25" y="61" width="47" height="34" rx="5" fill="url(#chipMetal)"/>
    <Path d="M25 72.5 H36 L40 76 H50 L54 72.5 H72 M25 83.5 H36 L40 80 H50 L54 83.5 H72 M40 61 V70 L43 73 M54 61 V69 L50 73 M40 95 V87 L43 83 M54 95 V88 L50 83"
      stroke={ink.black} strokeOpacity=".7" strokeWidth="1" strokeLinecap="round" fill="none"/>
    <Rect x="41" y="73" width="10" height="9" rx="1.2" stroke={ink.black} strokeOpacity=".65" strokeWidth=".7" fill="none"/>
    {/* Contactless-payment symbol: concentric lateral arcs, not a Wi-Fi icon. */}
    <Path d="M85 74 Q89 78 85 82 M90 70 Q97 78 90 86 M95 66 Q105 78 95 90 M100 62 Q113 78 100 94"
      fill="none" stroke={ink.cream} opacity=".8" strokeWidth="1.8" strokeLinecap="round"/>
  </>;
}

function CardNetwork({ brand }: { brand?: Brand }) {
  // Neutral network text. KÔMI does not represent the issuer of a real card.
  return <SvgText x="316" y="187" fill={ink.cream} fontSize={brand === 'Visa' ? 19 : 12}
    fontWeight="700" fontStyle={brand === 'Visa' ? 'italic' : 'normal'} textAnchor="end"
    opacity={brand ? 1 : .6}>{brand ?? 'CARTÃO'}</SvgText>;
}

function CardFront({ number, holder, month, year, brand, focus }: {
  number: string; holder: string; month: string; year: string; brand?: Brand; focus: Focus;
}) {
  const displayName = holder.trim().toLocaleUpperCase('pt-BR') || 'NOME NO CARTÃO';
  const letters = Array.from(displayName);
  const safeName = letters.length > 19 ? letters.slice(0, 18).join('') + '…' : displayName;
  const tone = (field: Focus) => focus === field ? ink.corn : ink.cream;
  const validity = `${month ? month.padStart(2, '0') : 'MM'}/${year ? year.slice(-2) : 'AA'}`;
  return <>
    <CardMaterial>
      <SvgText x="316" y="30" textAnchor="end" fontSize="8.5" letterSpacing="1.4" fontWeight="600"
        fill={ink.cream} opacity=".72">DEMONSTRAÇÃO</SvgText>
      <CardChip/>
      <SvgText x="24" y="133" fill={tone('number')} fontFamily={mono} fontSize="19" fontWeight="600"
        letterSpacing=".7">{maskedDemoCard(number)}</SvgText>
      {focus === 'number' && <Path d="M24 140 H316" stroke={ink.corn} opacity=".85" strokeWidth="1"/>}
      <SvgText x="24" y="161" fill={ink.cream} opacity=".72" fontSize="8.5" letterSpacing="1">TITULAR</SvgText>
      <SvgText x="24" y="179" fill={tone('holder')} fontSize="11" fontWeight="600" letterSpacing=".35">{safeName}</SvgText>
      {focus === 'holder' && <Path d="M24 185 H158" stroke={ink.corn} strokeWidth="1"/>}
      <SvgText x="175" y="161" fill={ink.cream} opacity=".72" fontSize="8.5" letterSpacing="1">VALIDADE</SvgText>
      <SvgText x="175" y="179" fill={tone('expiry')} fontFamily={mono} fontSize="12" fontWeight="600">{validity}</SvgText>
      {focus === 'expiry' && <Path d="M175 185 H225" stroke={ink.corn} strokeWidth="1"/>}
      <CardNetwork brand={brand}/>
    </CardMaterial>
    <Image source={wordmark} resizeMode="contain" style={styles.wordmarkFront} accessible={false}/>
  </>;
}

function CardBack({ code, brand }: { code: string; brand?: Brand }) {
  return <>
    <CardMaterial>
      <Rect y="31" width="340" height="43" fill={ink.black}/>
      <Rect y="31" width="340" height="43" fill={ink.palm} opacity=".14"/>
      <Path d="M0 32 H340 M0 73 H340" stroke={ink.cream} strokeWidth=".7" opacity=".13"/>
      <SvgText x="24" y="96" fill={ink.cream} opacity=".72" fontSize="8.5" letterSpacing=".8">ASSINATURA</SvgText>
      <SvgText x="315" y="96" textAnchor="end" fill={ink.corn} fontSize="8.5" letterSpacing=".8">CÓDIGO</SvgText>
      <Rect x="24" y="103" width="228" height="33" rx="2" fill={ink.cream}/>
      <Path d="M26 113 H250 M26 123 H250 M26 133 H250" stroke={ink.black} opacity=".1" strokeWidth=".8"/>
      <SvgText x="35" y="124" fill={ink.black} opacity=".7" fontSize="9" fontStyle="italic">Cartão de demonstração</SvgText>
      <Rect x="260" y="103" width="56" height="33" rx="3" fill={ink.cream} stroke={ink.corn} strokeWidth="1.5"/>
      <SvgText x="288" y="124" textAnchor="middle" fill={ink.black} fontSize="14" fontWeight="700"
        letterSpacing="1.5">{'•'.repeat(code.length || 3)}</SvgText>
      <SvgText x="24" y="153" fill={ink.cream} opacity=".72" fontSize="9">Sem valor financeiro. Nenhuma cobrança.</SvgText>
      <CardNetwork brand={brand}/>
    </CardMaterial>
    <Image source={wordmark} resizeMode="contain" style={styles.wordmarkBack} accessible={false}/>
  </>;
}

export function PaymentCardEditor({ available, onSave, onCancel }: {
  available: readonly CardFixture[]; onSave: (id: DemoPaymentCardId) => void; onCancel: () => void;
}) {
  const { p } = useStudio();
  const [number, setNumber] = useState('');
  const [holder, setHolder] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [code, setCode] = useState('');
  const [focus, setFocus] = useState<Focus>(null);
  const [error, setError] = useState('');
  const ids = available.map(card => card.id);
  const now = new Date(), current = now.getFullYear();
  const id = demoCardMatch(number, ids);
  const brand = number ? available.find(card => DEMO_CARD_NUMBERS[card.id].startsWith(number))?.brand : undefined;
  const valid = !!id && holder.trim().length >= 3 && Number(month) >= 1 && Number(month) <= 12
    && year.length === 4 && Number(year) >= current && Number(year) <= current + 10
    && (Number(year) > current || Number(month) >= now.getMonth() + 1) && code === DEMO_CARD_CODE;

  const reduced = useReducedMotion();
  const flip = useSharedValue(0);
  useEffect(() => {
    flip.value = reduced ? (focus === 'cvv' ? 180 : 0) : withTiming(focus === 'cvv' ? 180 : 0, flipTiming);
  }, [focus, reduced, flip]);
  const frontAnim = useAnimatedStyle(() => ({ transform: [{ perspective: 1000 }, { rotateY: `${flip.value}deg` }] }));
  const backAnim = useAnimatedStyle(() => ({ transform: [{ perspective: 1000 }, { rotateY: `${flip.value + 180}deg` }] }));
  const bind = (field: Focus) => ({
    onFocus: () => setFocus(field),
    onBlur: () => setFocus(previous => previous === field ? null : previous),
  });
  function fill(card: CardFixture) {
    setNumber(DEMO_CARD_NUMBERS[card.id]); setHolder('KÔMI TESTE'); setMonth('12');
    setYear(String(current + 1)); setCode(DEMO_CARD_CODE); setError(''); setFocus(null);
  }

  return <View style={styles.editor}>
    <View style={styles.intro}>
      <Copy kind="title" style={styles.title}>Adicionar cartão de teste</Copy>
      <Copy kind="meta">Só para demonstração. Não informe dados reais.</Copy>
    </View>

    <View style={styles.preview}>
      <View style={styles.stage} accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Animated.View style={[styles.face, frontAnim]} testID="demo-card-front">
          <CardFront number={number} holder={holder} month={month} year={year} brand={brand} focus={focus}/>
        </Animated.View>
        <Animated.View style={[styles.face, backAnim]} testID="demo-card-back">
          <CardBack code={code} brand={brand}/>
        </Animated.View>
      </View>
      <Copy kind="meta" style={styles.previewLabel}>{focus === 'cvv' ? 'Verso · código de segurança' : 'Frente do cartão'}</Copy>
    </View>

    <View style={[styles.examples, { borderBottomColor: p.border }]}>
      <Copy kind="meta">Preencha com um exemplo</Copy>
      <View style={styles.exampleRow}>
        {available.map(card => <Action key={card.id} label={card.brand} selected={id === card.id}
          accessibilityLabel={'Preencher exemplo ' + card.brand} onPress={() => fill(card)} icon="payment"
          style={styles.exampleAction}/>)}
      </View>
    </View>

    <View style={styles.form}>
      <Field label="Número de teste" value={formatDemoCardInput(number)} placeholder="0000 0000 0000 0000"
        keyboardType="number-pad" textContentType="none" maxLength={19} {...bind('number')}
        onChangeText={raw => {
          const digits = raw.replace(/\D/g, '');
          if (digits.length <= 16 && demoCardPrefix(digits, ids)) { setNumber(digits); setError(''); }
          else setError('Use apenas um número do exemplo de teste.');
        }}/>
      {!!error && <Copy live color={p.orderClosed}>{error}</Copy>}
      <Field label="Titular fictício" value={holder} placeholder="Nome fictício" maxLength={32}
        autoCapitalize="characters" {...bind('holder')} onChangeText={setHolder}/>
      <View style={styles.detailRow}>
        <View style={styles.detailField}>
          <Field label="Mês" accessibilityLabel="Mês de validade" value={month} placeholder="MM"
            keyboardType="number-pad" maxLength={2} {...bind('expiry')} onChangeText={text => setMonth(text.replace(/\D/g, ''))}/>
        </View>
        <View style={styles.detailField}>
          <Field label="Ano" accessibilityLabel="Ano de validade" value={year} placeholder="AAAA"
            keyboardType="number-pad" maxLength={4} {...bind('expiry')} onChangeText={text => setYear(text.replace(/\D/g, ''))}/>
        </View>
        <View style={styles.detailField}>
          <Field label="Código" accessibilityLabel="Código de teste" value={code} secureTextEntry placeholder="•••"
            keyboardType="number-pad" textContentType="none" maxLength={3} {...bind('cvv')}
            onChangeText={text => { const digits = text.replace(/\D/g, ''); if (DEMO_CARD_CODE.startsWith(digits)) setCode(digits); }}/>
        </View>
      </View>
      <Copy kind="meta">Código fictício: 123.</Copy>
    </View>

    <View style={styles.footer}>
      <Action label="Salvar cartão de teste" primary disabled={!valid} onPress={() => { if (valid && id) onSave(id); }}
        style={styles.save}/>
      <Pressable accessibilityRole="button" accessibilityLabel="Cancelar" onPress={onCancel}
        style={({ pressed }) => [design.touch, { opacity: pressed ? .65 : 1 }]}>
        <Copy kind="label" color={p.textMuted}>Cancelar</Copy>
      </Pressable>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  editor: { gap: 16 },
  intro: { gap: 4 },
  title: { fontSize: 28, lineHeight: 33, letterSpacing: -.65 },
  preview: { gap: 8 },
  stage: { width: '100%', maxWidth: 350, aspectRatio: CARD_RATIO, alignSelf: 'center' },
  face: {
    ...StyleSheet.absoluteFillObject, backfaceVisibility: 'hidden', borderRadius: 15, backgroundColor: ink.black,
    overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: ink.palm,
  },
  wordmarkFront: { position: 'absolute', top: '6%', left: '7%', width: '15%', height: '12%' },
  wordmarkBack: { position: 'absolute', bottom: '6%', left: '7%', width: '12%', height: '10%' },
  previewLabel: { textAlign: 'center' },
  examples: { gap: 6, paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  exampleRow: { flexDirection: 'row', alignItems: 'stretch', gap: 8 },
  exampleAction: { flex: 1, minWidth: 0 },
  form: { gap: 10 },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  detailField: { flex: 1, minWidth: 0 },
  footer: { gap: 2 },
  save: { width: '100%', minHeight: 50 },
});
