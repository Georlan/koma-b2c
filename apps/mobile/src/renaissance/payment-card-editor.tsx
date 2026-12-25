import { useEffect, useRef, useState, type RefObject } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, TextInput, useWindowDimensions, View, type TextInputProps } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { RENAISSANCE_FACADE_INKS as ink } from '@koma-b2c/design-tokens/renaissance';
import {
  DEMO_CARD_CODE, DEMO_CARD_NUMBERS, DEMO_PAYMENT_CARDS, demoCardMatch, demoCardPrefix,
  formatDemoCardInput, maskedDemoCard, type DemoPaymentCardId,
} from '@koma-b2c/domain/prototype-payment-methods';
import { Action, Copy, design } from './ui';
import { KomaIcon } from '../components/KomaIcon';
import { useStudio } from './context';

type CardFixture = typeof DEMO_PAYMENT_CARDS[number];
type Focus = 'number' | 'holder' | 'expiry' | 'cvv' | null;
type Brand = CardFixture['brand'];
const mono = Platform.OS === 'ios' ? 'Menlo' : 'monospace';
const CARD_RATIO = 85.60 / 53.98;
const flipTiming = { duration: 320 };
const grainLines = Array.from({ length: 22 }, (_, i) => {
  const origin = i * 10;
  return `M0 ${origin} H340`;
}).join(' ');

function CardMaterial({ children }: { children: React.ReactNode }) {
  return <Svg width="100%" height="100%" viewBox="0 0 340 215" preserveAspectRatio="none" accessible={false}>
    <Defs>
      <LinearGradient id="cardMatte" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0" stopColor={ink.cream} stopOpacity=".09"/>
        <Stop offset=".65" stopColor={ink.black} stopOpacity="0"/>
        <Stop offset="1" stopColor={ink.corn} stopOpacity=".045"/>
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
    <Path d={grainLines} stroke={ink.cream} strokeWidth=".65" opacity=".025"/>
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

function CardWordmark({ small = false }: { small?: boolean }) {
  const { fonts } = useStudio();
  return <SvgText x="24" y={small ? 29 : 33} fontFamily={fonts ? 'FrauncesBold' : 'serif'}
    fontWeight="700" fontStyle="italic" fontSize={small ? 17 : 24} letterSpacing="-.8"
    fill={ink.cream}>KÔMI</SvgText>;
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
  const safeName = letters.length > 16 ? letters.slice(0, 15).join('') + '…' : displayName;
  const validity = `${month ? month.padStart(2, '0') : 'MM'}/${year ? year.slice(-2) : 'AA'}`;
  return <>
    <CardMaterial>
      <CardWordmark/>
      <SvgText x="316" y="30" textAnchor="end" fontSize="8.5" letterSpacing="1" fontWeight="600"
        fill={ink.cream} opacity=".83">TESTE · SEM VALOR</SvgText>
      <CardChip/>
      {focus === 'number' && <Rect x="20" y="112" width="300" height="29" rx="2" fill={ink.cream} opacity=".07"/>}
      <SvgText x="24" y="133" fill={ink.cream} fontFamily={mono} fontSize="19" fontWeight="600"
        letterSpacing=".7">{maskedDemoCard(number)}</SvgText>
      {focus === 'number' && <Path d="M24 140 H316" stroke={ink.corn} opacity=".85" strokeWidth="1"/>}
      <SvgText x="24" y="161" fill={ink.cream} opacity=".72" fontSize="8.5" letterSpacing="1">TITULAR</SvgText>
      <SvgText x="24" y="179" fill={ink.cream} fontSize={letters.length > 13 ? 10 : 11} fontWeight="600" letterSpacing=".35">{safeName}</SvgText>
      {focus === 'holder' && <Path d="M24 185 H158" stroke={ink.corn} strokeWidth="1"/>}
      <SvgText x="175" y="161" fill={ink.cream} opacity=".72" fontSize="8.5" letterSpacing="1">VALIDADE</SvgText>
      <SvgText x="175" y="179" fill={ink.cream} fontFamily={mono} fontSize="12" fontWeight="600">{validity}</SvgText>
      {focus === 'expiry' && <Path d="M175 185 H225" stroke={ink.corn} strokeWidth="1"/>}
      <CardNetwork brand={brand}/>
    </CardMaterial>
  </>;
}

function CardBack({ code, brand }: { code: string; brand?: Brand }) {
  return <CardMaterial>
    <CardWordmark small/>
    <SvgText x="316" y="29" textAnchor="end" fontSize="8.5" letterSpacing="1" fontWeight="600"
      fill={ink.cream} opacity=".83">TESTE · SEM VALOR</SvgText>
    <Rect y="49" width="340" height="45" fill={KOMI_TOKENS.dark.canvas}/>
    <Path d="M0 50 H340 M0 93 H340" stroke={ink.cream} strokeWidth=".7" opacity=".13"/>
    <SvgText x="24" y="117" fill={ink.cream} opacity=".83" fontSize="8.5" letterSpacing=".8">ASSINATURA</SvgText>
    <SvgText x="260" y="117" fill={ink.cream} fontSize="8.5" letterSpacing=".8">CÓDIGO</SvgText>
    <Rect x="24" y="124" width="228" height="31" rx="2" fill={ink.cream}/>
    {Array.from({ length: 39 }, (_, i) => 26 + i * 5.7).map(x => <Path key={x}
      d={`M${x} 153 L${Math.min(x + 28, 250)} ${Math.max(126, 153 - (250 - x))}`}
      stroke={ink.black} opacity=".12" strokeWidth="1"/>)}
    <Rect x="260" y="124" width="56" height="31" rx="3" fill={ink.cream} stroke={ink.corn} strokeWidth="1.5"/>
    <SvgText x="288" y="145" textAnchor="middle" fill={ink.black} fontSize="14" fontWeight="700"
      letterSpacing="1.5">{'•'.repeat(code.length || 3)}</SvgText>
    <SvgText x="24" y="187" fill={ink.cream} opacity=".8" fontSize="9">Não é um cartão de pagamento.</SvgText>
    <CardNetwork brand={brand}/>
  </CardMaterial>;
}

// The editor owns its input-focus styling, without changing global fields elsewhere.
function PaymentField({ label, inputRef, invalid = false, ...props }: TextInputProps & {
  label: string; inputRef?: RefObject<TextInput | null>; invalid?: boolean;
}) {
  const { p, fonts } = useStudio();
  const [active, setActive] = useState(false);
  return <View style={styles.field}>
    <Copy kind="label" style={styles.fieldLabel}>{label}</Copy>
    <TextInput {...props} ref={inputRef} accessibilityLabel={props.accessibilityLabel ?? label}
      autoComplete="off" autoCorrect={false} textContentType="none" placeholderTextColor={p.textMuted}
      onFocus={event => { setActive(true); props.onFocus?.(event); }}
      onBlur={event => { setActive(false); props.onBlur?.(event); }}
      style={[design.field, styles.input, {
        backgroundColor: p.input, color: p.textPrimary, fontFamily: fonts ? 'Inter' : undefined,
        borderColor: invalid ? p.orderClosed : active ? p.accentText : p.border,
        outlineColor: invalid ? p.orderClosed : p.accentText, outlineWidth: active ? 2 : 0, outlineOffset: 1,
      }]}/>
  </View>;
}

function Preset({ card, selected, stacked, onPress }: { card: CardFixture; selected: boolean; stacked: boolean; onPress: () => void }) {
  const { p } = useStudio();
  const [focused, setFocused] = useState(false);
  return <Pressable accessibilityRole="button" accessibilityLabel={'Preencher exemplo ' + card.brand}
    accessibilityHint={`Cartão fictício terminado em ${card.last4}`}
    accessibilityState={{ selected }} onPress={onPress} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    style={({ pressed }) => [styles.exampleAction, stacked && styles.exampleStacked, {
      borderColor: selected ? p.accentText : p.border, backgroundColor: selected ? p.accentSoft : p.panel,
      outlineWidth: focused ? 2 : 0, outlineColor: p.accentText, opacity: pressed ? .78 : 1,
    }]}>
    <KomaIcon name="payment" size={20} color={p.textSecondary}/>
    <View style={styles.exampleCopy}>
      <Copy kind="label" style={styles.exampleBrand}>{card.brand}</Copy>
      <Copy kind="meta" style={styles.exampleLast4}>•••• {card.last4}</Copy>
    </View>
    {selected && <KomaIcon name="checked" size={16} color={p.accentText}/>}
  </Pressable>;
}

export function PaymentCardEditor({ available, onSave, onCancel }: {
  available: readonly CardFixture[]; onSave: (id: DemoPaymentCardId) => void; onCancel: () => void;
}) {
  const { p } = useStudio();
  const { width, fontScale } = useWindowDimensions();
  const compactDetails = width >= 320 && fontScale <= 1.25;
  const [number, setNumber] = useState('');
  const [holder, setHolder] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [code, setCode] = useState('');
  const [focus, setFocus] = useState<Focus>(null);
  const [error, setError] = useState('');
  const [codeError, setCodeError] = useState(false);
  const holderRef = useRef<TextInput>(null), monthRef = useRef<TextInput>(null);
  const yearRef = useRef<TextInput>(null), codeRef = useRef<TextInput>(null);
  const [cancelFocused, setCancelFocused] = useState(false);
  const ids = available.map(card => card.id);
  const now = new Date(), current = now.getFullYear();
  const id = demoCardMatch(number, ids);
  const brand = number ? available.find(card => DEMO_CARD_NUMBERS[card.id].startsWith(number))?.brand : undefined;
  const monthValid = Number(month) >= 1 && Number(month) <= 12;
  const yearValid = year.length === 4 && Number(year) >= current && Number(year) <= current + 10;
  const expiryValid = monthValid && yearValid && (Number(year) > current || Number(month) >= now.getMonth() + 1);
  const invalidMonth = month.length === 2 && !monthValid;
  const invalidYear = year.length === 4 && !yearValid;
  const expired = monthValid && yearValid && !expiryValid;
  const valid = !!id && !error && !codeError && holder.trim().length >= 3 && expiryValid && code === DEMO_CARD_CODE;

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
    setYear(String(current + 1)); setCode(DEMO_CARD_CODE); setError(''); setCodeError(false); setFocus(null); Keyboard.dismiss();
  }

  const codeField = <PaymentField label="Código" accessibilityLabel="Código de teste" inputRef={codeRef}
    invalid={codeError} value={code} secureTextEntry placeholder="•••" keyboardType="number-pad" maxLength={3}
    returnKeyType="done" onSubmitEditing={() => Keyboard.dismiss()} {...bind('cvv')}
    onChangeText={text => {
      const digits = text.replace(/\D/g, '');
      if (DEMO_CARD_CODE.startsWith(digits)) { setCode(digits); setCodeError(false); }
      else setCodeError(true);
    }}/>;

  return <View style={styles.editor}>
    <View style={styles.intro}>
      <Copy kind="title" style={styles.title}>Adicionar cartão de teste</Copy>
      <Copy kind="meta">Somente dados fictícios. Nenhuma cobrança.</Copy>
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
      <View style={styles.previewStatus}>
        <View style={styles.previewIndex} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={[styles.indexMark, { backgroundColor: focus !== 'cvv' ? p.accentText : p.border }]}/>
          <View style={[styles.indexMark, { backgroundColor: focus === 'cvv' ? p.accentText : p.border }]}/>
        </View>
        <Copy kind="meta" style={styles.previewLabel}>{focus === 'cvv' ? 'Verso · código de segurança' : 'Frente do cartão'}</Copy>
      </View>
    </View>

    <View style={styles.examples}>
      <Copy kind="meta" style={styles.exampleHint}>Selecione um exemplo</Copy>
      <View testID="payment-presets" style={[styles.exampleRow, !compactDetails && styles.exampleColumn]}>
        {available.map(card => <Preset key={card.id} card={card} stacked={!compactDetails} selected={id === card.id && !error} onPress={() => fill(card)}/>)}
      </View>
    </View>

    <View style={styles.form}>
      <PaymentField label="Número de teste" invalid={!!error} returnKeyType="next" onSubmitEditing={() => holderRef.current?.focus()} value={formatDemoCardInput(number)} placeholder="0000 0000 0000 0000"
        keyboardType="number-pad" textContentType="none" maxLength={19} {...bind('number')}
        onChangeText={raw => {
          const digits = raw.replace(/\D/g, '');
          if (digits.length <= 16 && demoCardPrefix(digits, ids)) { setNumber(digits); setError(''); }
          else setError('Use apenas um número do exemplo de teste.');
        }}/>
      {!!error && <Copy live color={p.orderClosed}>{error}</Copy>}
      <PaymentField label="Titular fictício" inputRef={holderRef} returnKeyType="next" onSubmitEditing={() => monthRef.current?.focus()} value={holder} placeholder="Nome fictício" maxLength={32}
        autoCapitalize="characters" {...bind('holder')} onChangeText={setHolder}/>
      <View testID="payment-expiry-row" style={styles.detailRow}>
        <View style={styles.detailField}>
          <PaymentField label="Mês" accessibilityLabel="Mês de validade" inputRef={monthRef} invalid={invalidMonth || expired}
            returnKeyType="next" onSubmitEditing={() => yearRef.current?.focus()} value={month} placeholder="MM"
            keyboardType="number-pad" maxLength={2} {...bind('expiry')} onChangeText={text => setMonth(text.replace(/\D/g, ''))}/>
        </View>
        <View style={styles.detailField}>
          <PaymentField label="Ano" accessibilityLabel="Ano de validade" inputRef={yearRef} invalid={invalidYear || expired}
            returnKeyType="next" onSubmitEditing={() => codeRef.current?.focus()} value={year} placeholder="AAAA"
            keyboardType="number-pad" maxLength={4} {...bind('expiry')} onChangeText={text => setYear(text.replace(/\D/g, ''))}/>
        </View>
        {compactDetails && <View style={styles.detailField}>{codeField}</View>}
      </View>
      {(invalidMonth || invalidYear || expired) && <Copy kind="meta" live color={p.orderClosed}>
        {invalidMonth ? 'Informe um mês de 01 a 12.' : invalidYear ? 'Informe um ano dentro dos próximos dez anos.' : 'Escolha uma validade futura.'}
      </Copy>}
      {!compactDetails && codeField}
      <Copy kind="meta" style={styles.fieldHelp} live={codeError} color={codeError ? p.orderClosed : undefined}>{codeError ? 'Código de teste inválido. Use 123.' : 'Use 123, código fictício.'}</Copy>
    </View>

    <View style={styles.footer}>
      <Action label="Salvar cartão de teste" primary disabled={!valid} onPress={() => { if (valid && id) { Keyboard.dismiss(); onSave(id); } }}
        style={styles.save}/>
      <Pressable accessibilityRole="button" accessibilityLabel="Cancelar" onPress={() => { Keyboard.dismiss(); onCancel(); }}
        onFocus={() => setCancelFocused(true)} onBlur={() => setCancelFocused(false)}
        style={({ pressed }) => [design.touch, { opacity: pressed ? .65 : 1, outlineColor: p.accentText, outlineWidth: cancelFocused ? 2 : 0 }]}>
        <Copy kind="label" color={p.textMuted}>Cancelar</Copy>
      </Pressable>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  editor: { gap: 12 },
  intro: { gap: 5 },
  title: { fontSize: 26, lineHeight: 31, letterSpacing: -.75 },
  preview: { gap: 7 },
  stage: { width: '100%', maxWidth: 330, aspectRatio: CARD_RATIO, alignSelf: 'center' },
  face: {
    ...StyleSheet.absoluteFillObject, backfaceVisibility: 'hidden', borderRadius: 13, backgroundColor: ink.black,
    overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: ink.black,
  },
  previewStatus: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 7 },
  previewIndex: { flexDirection: 'row', gap: 4 },
  indexMark: { width: 12, height: 3, borderRadius: 2 },
  previewLabel: { fontSize: 12, lineHeight: 16, textAlign: 'center' },
  examples: { gap: 6 },
  exampleHint: { fontSize: 12, lineHeight: 16 },
  exampleRow: { flexDirection: 'row', alignItems: 'stretch', gap: 7 },
  exampleColumn: { flexDirection: 'column' },
  exampleStacked: { flex: 0, width: '100%' },
  exampleAction: { flex: 1, minWidth: 0, minHeight: 49, borderWidth: 1, borderRadius: 8,
    justifyContent: 'flex-start', alignItems: 'center', flexDirection: 'row', gap: 6, paddingVertical: 6, paddingHorizontal: 7 },
  exampleCopy: { flex: 1, minWidth: 0, gap: 1 },
  exampleBrand: { fontSize: 13, lineHeight: 17 },
  exampleLast4: { fontSize: 11, lineHeight: 15 },
  form: { gap: 9 },
  field: { gap: 4 },
  fieldLabel: { fontSize: 13, lineHeight: 17 },
  input: { minHeight: 45, paddingVertical: 9, paddingHorizontal: 11, borderRadius: 8, fontVariant: ['tabular-nums'] },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  detailField: { flex: 1, minWidth: 0 },
  fieldHelp: { fontSize: 12, lineHeight: 16 },
  footer: { gap: 2 },
  save: { width: '100%', minHeight: 50 },
});
