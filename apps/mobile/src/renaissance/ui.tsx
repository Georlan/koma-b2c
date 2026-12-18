import { CLUB_HOME_INVITE_REVISION, shouldShowClubHomeInvite } from '@koma-b2c/domain/prototype-club-home';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type TextInputProps, type TextStyle, type StyleProp, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { usePrototype } from '../PrototypeContext';
import { ClubHomeInvite, ClubMascot, NativeLocationHeader, useClubHomeMotion } from './location-header';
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
  headerAction: { width:44,height:44,borderRadius:22,alignItems:'center',justifyContent:'center' },
  topbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 5, zIndex: 2, minHeight: 56, width: '100%', maxWidth: 690, alignSelf: 'center' },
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
export function Copy({ children, kind = 'body', color, style, live = false, numberOfLines }: {
  children: ReactNode; kind?: Kind; color?: string; style?: StyleProp<TextStyle>; live?: boolean; numberOfLines?: number;
}) {
  const { p, fonts } = useStudio();
  const heading = kind === 'head' || kind === 'title';
  const bold = heading || kind === 'label' || kind === 'kicker';
  return <Text numberOfLines={numberOfLines} accessibilityRole={heading ? 'header' : undefined} accessibilityLiveRegion={live ? 'polite' : undefined}
    style={[{ color: color || (kind === 'meta' ? p.textMuted : kind === 'kicker' ? p.accentText : p.textPrimary),
      fontVariant: ['tabular-nums'], flexShrink: 1, fontWeight: !fonts && bold ? '700' : undefined,
      fontFamily: fonts ? heading ? 'FrauncesBold' : bold ? 'InterBold' : 'Inter' : undefined }, textStyles[kind], style]}>{children}</Text>;
}

export function Action({ label, onPress, primary, selected, icon, disabled, small, style, accessibilityLabel }: {
  label: string; onPress: () => void; primary?: boolean; selected?: boolean;
  accessibilityLabel?: string; icon?: KomaIconName; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const { p } = useStudio();
  const [focused, setFocused] = useState(false);
  const color = primary ? p.actionText : selected ? p.accentText : p.textPrimary;
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ selected, disabled }}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    onPress={onPress} disabled={disabled} style={({ pressed }) => [design.touch, design.line, design.action, {
      outlineWidth: focused ? 2 : 0, outlineColor: p.accentText,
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

export function StoreRow({ store, compact = true }: { store: PrototypeRestaurant; compact?: boolean }) {
  const { theme, push, savePlace } = useStudio();
  const { city, savedIds } = usePrototype();
  return <NativeHomeRestaurantRow compact={compact} restaurant={store} theme={theme} saved={savedIds.includes(store.id)} showCity={city !== store.city}
    onSave={() => savePlace(store.id)} onOpen={() => push({ type: 'store', store })} />;
}

export function LineLink({ label, hint, icon, onPress, disabled, expanded, accessibilityLabel }: {
  label: string; hint?: string; icon?: KomaIconName; onPress: () => void; disabled?: boolean;
  expanded?: boolean; accessibilityLabel?: string;
}) {
  const { p } = useStudio();
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel || label}
    accessibilityState={{ disabled, expanded }} accessibilityValue={hint ? { text: hint } : undefined} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [design.line, { borderBottomWidth: StyleSheet.hairlineWidth, borderColor: p.border,
      minHeight: 50, paddingVertical: 8, opacity: disabled ? .52 : pressed ? .65 : 1 }]}>
    {icon && <KomaIcon name={icon} color={p.accentText} size={21} treatment="outline" />}
    <Copy kind="label" style={{ flex: 1 }}>{label}</Copy>
    {!!hint && <Copy kind="meta">{hint}</Copy>}
    <KomaIcon name={expanded === undefined ? 'chevron' : expanded ? 'minus' : 'plus'} color={p.textSecondary} size={18} />
  </Pressable>;
}

export function Details({ label, children, icon, hint }: {
  label: string; children: ReactNode; icon?: KomaIconName; hint?: string;
}) {
  const [open, toggle] = useState(false);
  return <View>
    <LineLink label={label} hint={hint} icon={icon} expanded={open} onPress={() => toggle(!open)} />
    {open && <View style={{ gap: 8, paddingVertical: 8 }}>{children}</View>}
  </View>;
}

export function Feedback() {
  const { notice, dismiss, push, p } = useStudio();
  if (!notice) return null;
  const { badge, text } = notice;
  return <View style={[design.line, { backgroundColor: p.accentSoft, minHeight: 44, paddingHorizontal: 12 }]}>
    <KomaIcon name={badge ? 'verified' : 'checked'} color={p.accentText} size={21} />
    <Copy live kind="label" color={p.accentText} style={{ flex: 1 }}>{text}</Copy>
    {badge && <Pressable accessibilityRole="button" accessibilityLabel="Ver insígnia" style={design.touch}
      onPress={() => { dismiss(); push({ type: 'badge', id: badge }); }}>
      <Copy kind="label" color={p.accentText}>Ver</Copy>
    </Pressable>}
    <Pressable accessibilityRole="button" accessibilityLabel="Dispensar aviso" style={design.touch} onPress={dismiss}>
      <KomaIcon name="close" color={p.textSecondary} size={18} />
    </Pressable>
  </View>;
}

export function TopBar({ home, orders, visible = true }: { home?: boolean; orders?: boolean; visible?: boolean }) {
  const { p, navigate, push, identity, unread, prefs, stores, commit, panel } = useStudio();
  const { bag, city, simulations } = usePrototype();
  const activity = home || !!simulations.receipts.length || !!identity.awards.length;
  const invitePending = Boolean(home && shouldShowClubHomeInvite(city, stores, prefs.clubCueRevision));
  const motion = useClubHomeMotion(invitePending && !panel && visible);
  function openClub() {
    if (invitePending) commit({ clubCueRevision: CLUB_HOME_INVITE_REVISION });
    navigate('/clube');
  }
  return <View testID={home ? 'home-topbar' : undefined} style={design.topbar}>
    <NativeLocationHeader home={home}/>
    {activity ? <Pressable accessibilityRole="button" accessibilityLabel="Avisos"
      accessibilityValue={{ text: unread ? unread + (unread === 1 ? ' novo' : ' novos') : 'Em dia' }}
      onPress={() => push({ type: 'activity' })} style={[design.headerAction,{backgroundColor:p.accentSoft}]}>
      <KomaIcon name="notifications" color={p.textPrimary} />
      {!!unread && <View style={{ position: 'absolute', top: 0, right: 0, minWidth: 19, minHeight: 19,
        alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: p.actionBg }}>
        <Copy kind="label" color={p.actionText} style={{ fontSize: 11, lineHeight: 15 }}>{unread}</Copy>
      </View>}
    </Pressable> : !orders && !bag && <Pressable accessibilityRole="button" accessibilityLabel="Pedidos" onPress={() => navigate('/pedidos')} style={design.touch}>
      <KomaIcon name="orders" color={p.textPrimary} />
    </Pressable>}
    {invitePending && <ClubHomeInvite motion={motion} onPress={openClub}/>}
    {home && <ClubMascot motion={motion} onPress={openClub}/>}
  </View>;
}

export function Page({ children, hideTopBar, scroll = true, register, orders }: {
  children: ReactNode; hideTopBar?: boolean; scroll?: boolean; register?: boolean; orders?: boolean;
}) {
  const { p, push } = useStudio();
  const [offset, measure] = useState(92);
  return <SafeAreaView edges={['left', 'top', 'right']} style={{ flex: 1, backgroundColor: p.page }}>
    {!hideTopBar && <TopBar orders={orders} />}
    {scroll ? <ScrollView keyboardShouldPersistTaps="handled"
      contentContainerStyle={[design.scroll, register && { paddingBottom: offset }]}>{children}</ScrollView> : children}
    {register && <RegisterButton onPress={() => push({ type: 'register' })} measure={measure} />}
  </SafeAreaView>;
}

export function RegisterButton({ onPress, measure, label = 'Registrar experiência' }: {
  onPress: () => void; measure: (height: number) => void; label?: string;
}) {
  const { p } = useStudio();
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  if (typing) return null;
  return <View pointerEvents="box-none" style={{ position: 'absolute', bottom: 14, alignSelf: 'center',
      maxWidth: 690, width: '100%', paddingHorizontal: 16, alignItems: 'flex-end' }}>
      <Pressable accessibilityRole="button" accessibilityLabel={label}
        onPress={onPress} onLayout={e => measure(e.nativeEvent.layout.height + 34)}
        style={({ pressed }) => [design.touch, design.line, { borderRadius: 28, borderBottomRightRadius: 8,
          backgroundColor: p.actionBg, elevation: 5, minHeight: 54, paddingHorizontal: 18, paddingVertical: 9,
          opacity: pressed ? .8 : 1, borderColor: p.page, borderWidth: 2 }]}>
        <KomaIcon name="plus" size={22} color={p.actionText} />
        <Copy kind="label" color={p.actionText}>Registrar</Copy>
      </Pressable>
    </View>;
}

export function Mark({ icon, label, selected, onPress }: {
  icon: KomaIconName; label: string; selected: boolean; onPress: () => void;
}) {
  const { p } = useStudio();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress}
    style={({ pressed }) => [design.touch, { borderRadius: 22, backgroundColor: selected ? p.actionBg : p.raised, opacity: pressed ? .65 : 1 }]}>
    <KomaIcon name={icon} size={21} color={selected ? p.actionText : p.textPrimary} />
  </Pressable>;
}

export function DockItem({ name, label, selected, onPress, center }: {
  name: KomaIconName; label: string; selected: boolean; center: boolean; onPress: () => void;
}) {
  const { p } = useStudio();
  const [focused, setFocused] = useState(false);
  const filled = center && selected;
  return <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected }}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPress={onPress}
    style={({ pressed }) => [design.touch, { flex: 1, paddingVertical: 3, gap: 1, opacity: pressed ? .68 : 1,
      outlineColor: p.accentText, outlineWidth: focused ? 2 : 0, outlineOffset: -2 }]}>
    <View style={{ width: 42, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16,
      backgroundColor: filled ? p.actionBg : selected ? p.accentSoft : center ? p.raised : undefined,
      borderColor: center && !selected ? p.border : undefined, borderWidth: center && !selected ? 1 : 0 }}>
      <KomaIcon name={name} treatment="outline" size={center ? 23 : 22}
        color={filled ? p.actionText : selected ? p.accentText : center ? p.textPrimary : p.textMuted} />
    </View>
    <Copy kind="label" style={{ fontSize: 11, lineHeight: 15, textAlign: 'center' }} color={selected ? p.accentText : p.textMuted}>{label}</Copy>
    <View pointerEvents="none" style={{ height: 2, borderRadius: 2, width: 16, backgroundColor: selected ? p.accentText : undefined }} />
  </Pressable>;
}
