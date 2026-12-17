import { type ReactNode } from 'react';
import {
  Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type TextInputProps, type TextStyle, type StyleProp, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated';
import { RENAISSANCE } from '@koma-b2c/design-tokens/renaissance';
import { KOMI_EDITORIAL_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { ongoing } from './simulations';
import { usePrototype } from '../PrototypeContext';
import { useNativeEntryV2Handoff } from '../nativeEntryV2Handoff';
import { KomaIcon, type KomaIconName } from '../components/KomaIcon';
import { NativeHomeRestaurantRow } from '../components/NativeHomeRestaurantRow';
import { useStudio } from './context';

export const design = StyleSheet.create({
  scroll: { width: '100%', maxWidth: 690, alignSelf: 'center', paddingTop: 8, paddingHorizontal: 16, paddingBottom: 36, gap: 16 },
  group: { gap: 10 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
  touch: { minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  action: { paddingVertical: 9, paddingHorizontal: 13, borderRadius: 12, maxWidth: '100%', flexShrink: 1 },
  strip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  field: { minHeight: 48, borderRadius: 10, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12, fontSize: 16 },
  block: { borderRadius: 18, padding: 18, overflow: 'hidden', gap: 12 },
  topbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 5, minHeight: 56, width: '100%', maxWidth: 690, alignSelf: 'center' },
  thumb: { width: 70, height: 86, borderRadius: 12 },
});

type Kind = 'title' | 'head' | 'label' | 'kicker' | 'meta' | 'body';
const textStyles = StyleSheet.create({
  title: { fontSize: 33, lineHeight: 38, letterSpacing: -1.1 },
  head: { fontSize: 23, lineHeight: 28, letterSpacing: -.6 },
  label: { fontSize: 14, lineHeight: 19, letterSpacing: -.2 },
  kicker: { fontSize: 11, lineHeight: 15, letterSpacing: 1.15, textTransform: 'uppercase' },
  meta: { fontSize: 13, lineHeight: 18 },
  body: { fontSize: 15, lineHeight: 22 },
});
export function Copy({ children, kind = 'body', color, style, live = false }: {
  children: ReactNode; kind?: Kind; color?: string; style?: StyleProp<TextStyle>; live?: boolean;
}) {
  const { p, fonts } = useStudio();
  const heading = kind === 'head' || kind === 'title';
  const bold = heading || kind === 'label' || kind === 'kicker';
  return <Text accessibilityRole={heading ? 'header' : undefined} accessibilityLiveRegion={live ? 'polite' : undefined}
    style={[{ color: color || (kind === 'meta' ? p.textMuted : kind === 'kicker' ? p.accentText : p.textPrimary),
      fontVariant: ['tabular-nums'], flexShrink: 1, fontWeight: !fonts && bold ? '700' : undefined,
      fontFamily: fonts ? heading ? 'FrauncesBold' : bold ? 'InterBold' : 'Inter' : undefined }, textStyles[kind], style]}>{children}</Text>;
}

export function Action({ label, onPress, primary, selected, icon, disabled, small, style, accessibilityLabel }: {
  label: string; onPress: () => void; primary?: boolean; selected?: boolean;
  accessibilityLabel?: string; icon?: KomaIconName; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const { p } = useStudio();
  const color = primary ? p.actionText : selected ? p.accentText : p.textPrimary;
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ selected, disabled }}
    onPress={onPress} disabled={disabled} style={({ pressed }) => [design.touch, design.line, design.action, {
      backgroundColor: primary ? p.actionBg : selected ? p.accentSoft : p.raised,
      borderWidth: selected ? 1 : 0, borderColor: p.accentText, opacity: disabled ? .52 : pressed ? .72 : 1,
    }, small && { paddingHorizontal: 8 }, style]}>
    {icon && <KomaIcon name={icon} size={19} color={color} />}
    <Copy kind="label" color={color} style={{ textAlign: 'center' }}>{label}</Copy>
  </Pressable>;
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const { p, fonts } = useStudio();
  return <View style={{ gap: 5 }}>
    <Copy kind="label">{label}</Copy>
    <TextInput accessibilityLabel={label} autoComplete="off" placeholderTextColor={p.textMuted} {...props}
      style={[design.field, { backgroundColor: p.input, borderColor: p.textMuted, color: p.textPrimary, fontFamily: fonts ? 'Inter' : undefined },
        props.multiline && { minHeight: 84, textAlignVertical: 'top' }]} />
  </View>;
}

export function Rail({ children }: { children: ReactNode }) {
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
    contentContainerStyle={design.strip} style={{ flexGrow: 0 }}>{children}</ScrollView>;
}

export function StoreRow({ store }: { store: PrototypeRestaurant }) {
  const { theme, push } = useStudio();
  const { savedIds, toggleSaved } = usePrototype();
  return <NativeHomeRestaurantRow restaurant={store} theme={theme} saved={savedIds.includes(store.id)} showCity
    onSave={() => toggleSaved(store.id)} onOpen={() => push({ type: 'store', store })} />;
}

export function TopBar({ home }: { home?: boolean }) {
  const { p, theme, navigate, push } = useStudio();
  const { city, bag, simulations } = usePrototype();
  const active = simulations.receipts.some(receipt => ongoing(receipt.phase));
  const handoff = useNativeEntryV2Handoff()?.headerOpacity;
  const brand = useNativeEntryV2Handoff()?.brand;
  const arrival = useAnimatedStyle(() => ({ opacity: handoff?.value ?? 1 }), [handoff]);
  return <View style={design.topbar}>
    {home && <Animated.View ref={brand} collapsable={false} accessible accessibilityLabel="KÔMI" style={arrival}>
      <Image source={theme === 'dark' ? require('../../assets/brand/komi-wordmark-dark.png') : require('../../assets/brand/komi-wordmark-light.png')}
        resizeMode="contain" accessible={false} style={{ width: 72, height: 33 }} />
    </Animated.View>}
    <Pressable style={[design.touch, { flex: 1, alignItems: 'flex-start', paddingHorizontal: 5 }]}
      accessibilityRole="button" accessibilityLabel={'Cidade, ' + city} onPress={() => push({ type: 'city' })}>
      <Copy kind="kicker">Demonstração</Copy>
      <View style={design.line}><KomaIcon name="pin" size={15} color={p.accentText} /><Copy kind="label">{city}</Copy></View>
    </Pressable>
    {!bag && !active && <Pressable accessibilityRole="button" accessibilityLabel="Pedidos" onPress={() => navigate('/pedidos')} style={design.touch}>
      <KomaIcon name="orders" color={p.textPrimary} />
    </Pressable>}
  </View>;
}

export function Page({ children, home, scroll = true }: { children: ReactNode; home?: boolean; scroll?: boolean }) {
  const { p } = useStudio();
  return <SafeAreaView edges={['left', 'top', 'right']} style={{ flex: 1, backgroundColor: p.page }}>
    <TopBar home={home} />
    {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={design.scroll}>{children}</ScrollView> : children}
  </SafeAreaView>;
}

export function DockItem({ name, label, selected, onPress, center }: {
  name: KomaIconName; label: string; selected: boolean; center: boolean; onPress: () => void;
}) {
  const { p } = useStudio();
  const reduced = useReducedMotion();
  const indicator = useAnimatedStyle(() => ({
    transform: [{ translateY: reduced ? 0 : withTiming(selected ? -2 : 0, { duration: 130 }) }],
  }));
  return <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected }}
    style={({ pressed }) => [design.touch, { flex: 1, paddingVertical: 5, opacity: pressed ? .68 : 1 }]} onPress={onPress}>
    <Animated.View style={[design.touch, { borderRadius: 22, backgroundColor: center ? RENAISSANCE.brand : undefined }, indicator]}>
      <KomaIcon name={name} treatment="outline" size={center ? 26 : 23}
        color={center ? KOMI_EDITORIAL_TOKENS.ink : selected ? p.accentText : p.textMuted} />
    </Animated.View>
    <Copy kind="label" style={{ fontSize: 11, lineHeight: 15, textAlign: 'center' }} color={selected ? p.accentText : p.textMuted}>{label}</Copy>
    <View style={{ height: 3, marginTop: 2, borderRadius: 2, width: 18, backgroundColor: selected ? p.actionBg : undefined }} />
  </Pressable>;
}
