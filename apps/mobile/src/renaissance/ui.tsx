import { CLUB_HOME_INVITE_REVISION, shouldShowClubHomeInvite } from '@koma-b2c/domain/prototype-club-home';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View,
  type TextInputProps, type TextStyle, type StyleProp, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { RENAISSANCE, RENAISSANCE_HOME_INKS } from '@koma-b2c/design-tokens/renaissance';
import { usePrototype } from '../PrototypeContext';
import { ClubHomeInvite, ClubMascot, NativeLocationHeader, useClubHomeMotion } from './location-header';
import { KomaIcon, type KomaIconName } from '../components/KomaIcon';
import { NativeHomeRestaurantRow } from '../components/NativeHomeRestaurantRow';
import { NativeKomiSymbol, useConfirmedSymbolFeedback } from '../components/NativeKomiSymbol';
import { formatLocalMoney } from '../components/NativeLocalMenu';
import { HomeAccentIcon, HomeDockMark, HomeDockTicket, HomeFacade } from './home-art';
import { useStudio } from './context';
import { HomeAccountMenu } from './home-account-menu';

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

export function StoreRow({ store, compact = true, homeVisual }: {
  store: PrototypeRestaurant; compact?: boolean; homeVisual?: 'editorial' | 'venue';
}) {
  const { theme, push, savePlace } = useStudio();
  const { city, savedIds } = usePrototype();
  const saved = savedIds.includes(store.id);
  const onOpen = () => push({ type: 'store', store });
  const onSave = () => savePlace(store.id);
  if (homeVisual) return <HomeVenueRow store={store} editorial={homeVisual === 'editorial'} saved={saved}
    onSave={onSave} onOpen={onOpen}/>;
  return <NativeHomeRestaurantRow compact={compact} restaurant={store} theme={theme} saved={saved} showCity={city !== store.city}
    onSave={onSave} onOpen={onOpen} />;
}

export function HomeVenueRow({ store, editorial, saved, onOpen, onSave }: {
  store: PrototypeRestaurant; editorial: boolean; saved: boolean; onOpen: () => void; onSave: () => boolean;
}) {
  const { theme } = useStudio();
  const inks = RENAISSANCE_HOME_INKS[theme];
  const { width } = useWindowDimensions();
  const [focus, setFocus] = useState<'open' | 'save'>();
  const { trigger, signal } = useConfirmedSymbolFeedback(() => {
    const confirmed = onSave();
    return confirmed && !saved;
  });
  const row = getHomeRestaurantRow(store);
  const name = row.availability === 'pedidos' ? 'Aceita pedidos' : row.availability === 'guia' && !store.isPartner
    ? 'Só no Guia' : row.stateLabel;
  const statusInk = row.availability === 'pedidos' ? inks.positive
    : row.availability === 'guia' && editorial ? inks.ink : row.availability === 'guia' ? inks.muted : inks.negative;
  const delivery = row.availability !== 'pedidos' ? row.availability === 'fechada' ? row.stateDetail : null
    : row.delivery ? [row.estimate, row.feeCents === 0 ? 'Entrega grátis'
      : row.feeCents === null ? 'Entrega' : 'Entrega ' + formatLocalMoney(row.feeCents)].filter(Boolean).join(' · ')
      : row.pickup ? row.dineIn ? 'Retirada' : 'Só retirada' : row.dineIn ? 'Salão' : null;
  const rating = row.hasRating && store.verifiedRating !== null ? store.verifiedRating.toFixed(1).replace('.', ',') : null;
  const detail = [name, store.category, store.neighborhood, rating ? `Nota ${rating} de 5` : null,
    delivery, row.availability === 'guia' ? row.stateDetail : null].filter(Boolean).join('. ');
  const widthArt = editorial ? Math.min(115, Math.max(84, width * .26)) : Math.min(68, Math.max(52, width * .16));
  function ring(which: 'open' | 'save') {
    return focus === which && { outlineWidth: 2, outlineColor: inks.accent, outlineOffset: -2 };
  }
  return <View testID={editorial ? 'home-editorial-card' : 'home-marketplace-row'}
    style={[venueStyles.row, { borderColor: inks.line }, editorial && [venueStyles.editorial, { backgroundColor: inks.editorial }]]}>
    <Pressable accessibilityRole="button"
      accessibilityLabel={`${row.status === 'guia' ? 'Ver detalhes' : 'Ver cardápio'} de ${store.name}. ${detail}`}
      onFocus={() => setFocus('open')} onBlur={() => setFocus(undefined)} onPress={onOpen}
      style={({ pressed }) => [venueStyles.open, ring('open'), pressed && { opacity: .72 }]}>
      <HomeFacade id={store.id} width={widthArt} editorial={editorial}/>
      <View style={venueStyles.copy}>
        <View style={venueStyles.meta}>
          <Copy kind={editorial ? 'head' : 'label'} color={inks.ink}
            style={editorial ? venueStyles.editorialName : { fontSize: 16, lineHeight: 19 }}>{store.name}</Copy>
          {rating && <View style={venueStyles.rating}>
            <HomeAccentIcon name="star" size={12} color={inks.accent}/>
            <Copy kind="label" color={inks.ink} style={venueStyles.small}>{rating}</Copy>
          </View>}
        </View>
        <Copy kind="meta" color={inks.muted} style={venueStyles.small}>{store.category} · {store.neighborhood}</Copy>
        <View style={venueStyles.meta}>
          <View style={[venueStyles.status, row.availability === 'guia'
            ? { backgroundColor: inks.tint, borderColor: inks.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 7, paddingVertical: 1 }
            : undefined]}>
            <View style={[venueStyles.dot, { backgroundColor: statusInk }]}/>
            <Copy kind="label" color={statusInk} style={venueStyles.small}>{name}</Copy>
          </View>
          {delivery && <Copy kind="meta" color={inks.muted} style={venueStyles.small}>{delivery}</Copy>}
        </View>
      </View>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={`${saved ? 'Remover' : 'Salvar'} ${store.name} em Quero Provar`}
      accessibilityState={{ selected: saved }} onPress={trigger} onFocus={() => setFocus('save')} onBlur={() => setFocus(undefined)}
      style={({ pressed }) => [design.touch, venueStyles.bookmark, ring('save'), pressed && { backgroundColor: inks.tint }]}>
      <NativeKomiSymbol name={saved ? 'guardar' : 'desmarcar'} signal={signal} color={saved ? inks.accent : inks.ink} detail={inks.tint} size={21}/>
    </Pressable>
  </View>;
}

const venueStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 10 },
  editorial: { paddingVertical: 0, paddingLeft: 4, paddingRight: 3, borderRadius: 14, borderWidth: 1 },
  open: { flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1, minWidth: 0, minHeight: 44, borderRadius: 8 },
  copy: { flex: 1, minWidth: 0, gap: 2, paddingVertical: 3 },
  meta: { flexDirection: 'row', alignItems: 'center', columnGap: 6, rowGap: 2, flexWrap: 'wrap' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1, maxWidth: '100%' },
  dot: { width: 5, height: 5, borderRadius: 3 },
  small: { fontSize: 12, lineHeight: 15 },
  editorialName: { fontSize: 21, lineHeight: 22, letterSpacing: -.6 },
  bookmark: { flexShrink: 0, borderRadius: 22 },
});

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
  const { width, fontScale } = useWindowDimensions();
  const activity = home || !!simulations.receipts.length || !!identity.awards.length;
  const invitePending = Boolean(home && shouldShowClubHomeInvite(city, stores, prefs.clubCueRevision));
  const motion = useClubHomeMotion(invitePending && !panel && visible);
  const compactInvite = Math.min(width, 690) < 420 + Math.max(0, fontScale - 1) * 144;
  const actionsWidth = 98 + (invitePending ? (compactInvite ? 64 : 154) * fontScale : 0);
  const identityWidth = 52 + 104 * fontScale;
  const stackedHome = !!home && Math.min(width, 690) - 26 < actionsWidth + identityWidth + 5;
  function openClub() {
    if (invitePending) commit({ clubCueRevision: CLUB_HOME_INVITE_REVISION });
    navigate('/clube');
  }
  return <View testID={home ? 'home-topbar' : undefined} style={[design.topbar, home && { flexWrap: 'wrap', paddingVertical: 3 }]}>
    {home ? <View style={[design.line, { flex: 1, minWidth: 0 }, stackedHome && { flexBasis: '100%', flexGrow: 1 }]}>
      <HomeAccountMenu/>
      <NativeLocationHeader home/>
    </View> : <NativeLocationHeader/>}
    <View style={[design.line, { gap: 5, flexShrink: 0 }, stackedHome && { width: '100%', justifyContent: 'flex-end' }]}>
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
    </View>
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

export function DockItem({ name, label, selected, onPress, center, reducedMotion = false }: {
  name: KomaIconName; label: string; selected: boolean; onPress: () => void; center: boolean; reducedMotion?: boolean;
}) {
  const { theme } = useStudio();
  const inks = RENAISSANCE_HOME_INKS[theme];
  const [focused, setFocused] = useState(false);
  const iconInk = center ? selected ? RENAISSANCE.black : inks.ink : selected ? inks.accent : inks.muted;
  const registered = useRef<boolean | null>(null);
  const focusPose = useSharedValue(1);
  const activeMark = useSharedValue(1);
  const ticketTurn = useSharedValue(selected ? 12 : -9);
  const iconMotion = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(focusPose.value, [0, .6, 1], [3, -3, 0]) },
      { scale: interpolate(focusPose.value, [0, .6, 1], [.9, 1.07, 1]) },
    ],
  }));
  const markMotion = useAnimatedStyle(() => ({ transform: [{ scaleX: activeMark.value }] }));
  const ticketMotion = useAnimatedStyle(() => ({ transform: [{ rotate: `${ticketTurn.value}deg` }] }));

  useEffect(() => {
    const previous = registered.current;
    registered.current = selected;
    const selectionChanged = previous !== selected;
    cancelAnimation(focusPose);
    cancelAnimation(activeMark);
    cancelAnimation(ticketTurn);

    if (reducedMotion || !selected) {
      focusPose.value = 1;
      activeMark.value = 1;
    }
    if (reducedMotion) {
      ticketTurn.value = selected ? 12 : -9;
      return;
    }
    if (!selectionChanged) return;
    const easing = Easing.bezier(.16, .72, .3, 1);
    if (center && previous !== null) {
      ticketTurn.value = withTiming(selected ? 12 : -9, { duration: 320, easing });
    }
    if (!selected) return;
    // Same key poses and timings as the Renaissance browser dock. Only the
    // marked/illustrated view moves: the label, tab and touch region stay put.
    focusPose.value = 0;
    focusPose.value = withSequence(withTiming(.6, { duration: 168, easing }), withTiming(1, { duration: 112, easing }));
    if (!center) {
      activeMark.value = .3;
      activeMark.value = withTiming(1, { duration: 220, easing });
    }
  }, [center, selected, reducedMotion, focusPose, activeMark, ticketTurn]);
  useEffect(() => () => {
    registered.current = null;
    cancelAnimation(focusPose);
    cancelAnimation(activeMark);
    cancelAnimation(ticketTurn);
  }, [focusPose, activeMark, ticketTurn]);

  return <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected }}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPress={onPress}
    style={({ pressed }) => [design.touch, dockStyles.tab, { opacity: pressed ? .7 : 1,
      outlineColor: inks.accent, outlineWidth: focused ? 2 : 0, outlineOffset: -2 }]}>
    {!center && selected && <Animated.View pointerEvents="none" style={[dockStyles.mark, markMotion]}
      importantForAccessibility="no-hide-descendants">
      <HomeDockMark color={inks.accent}/>
    </Animated.View>}
    <View pointerEvents="none" style={dockStyles.icon}>
      {center ? <View style={dockStyles.ticket}>
        <Animated.View style={[StyleSheet.absoluteFillObject, ticketMotion]}>
          <HomeDockTicket color={selected ? RENAISSANCE.brand : inks.tint}/>
        </Animated.View>
        <Animated.View style={iconMotion}>
          <View style={dockStyles.ticketStamp}><KomaIcon name={name} size={29} color={iconInk}/></View>
        </Animated.View>
      </View> : <Animated.View style={iconMotion}>
        {name === 'explore' ? <HomeAccentIcon name="compass" color={iconInk}/>
          : name === 'journal' ? <HomeAccentIcon name="book" color={iconInk}/>
          : <KomaIcon name={name} color={iconInk} size={22}/>}
      </Animated.View>}
    </View>
    <Copy kind={selected ? 'label' : 'meta'} style={dockStyles.label} color={selected ? inks.accent : inks.muted}>{label}</Copy>
  </Pressable>;
}

const dockStyles = StyleSheet.create({
  tab: { flex: 1, minHeight: 64, paddingTop: 9, paddingBottom: 4, gap: 3 },
  icon: { width: 44, height: 24, justifyContent: 'center', alignItems: 'center' },
  mark: { position: 'absolute', top: 4 },
  ticket: { position: 'absolute', top: -20, width: 54, height: 51, alignItems: 'center', justifyContent: 'center' },
  ticketStamp: { transform: [{ rotate: '-10deg' }] },
  label: { fontSize: 11, lineHeight: 15, textAlign: 'center' },
});
