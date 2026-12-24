import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  AccessibilityInfo, findNodeHandle, Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, Text,
  useWindowDimensions, View,
} from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaIcon, type KomaIconName } from '../components/KomaIcon';
import { NativeAddressPanel } from '../components/NativeHomePanels';
import { usePrototype } from '../PrototypeContext';
import { useStudio } from './context';
import { Stamp } from './badge-art';

type Anchor = { x: number; y: number; width: number; height: number };
type Shortcut = { label: string; icon: KomaIconName; action: () => void };
const OPEN_MS = 260, CLOSE_MS = 145;
const menuWidth = 244;

function focusTarget(ref: RefObject<View | null>) {
  ref.current?.focus?.();
  const tag = findNodeHandle(ref.current);
  if (tag != null) void AccessibilityInfo.isScreenReaderEnabled().then(enabled => {
    if (enabled && findNodeHandle(ref.current) === tag) AccessibilityInfo.setAccessibilityFocus(tag);
  });
}

function AccountCircle() {
  const { p, prefs, identity, fonts } = useStudio();
  return <View accessible={false} importantForAccessibility="no-hide-descendants"
    style={[styles.circle, { backgroundColor: p.accentSoft, borderColor: p.border }]}>
    {identity.avatar ? <Stamp id={identity.avatar} size={34} decorative/> : prefs.name.trim() ?
      <Text allowFontScaling={false} style={{ fontSize: 18, color: p.accentText, fontFamily: fonts ? 'FrauncesBold' : undefined,
        fontWeight: fonts ? undefined : '700' }}>{Array.from(prefs.name.trim())[0]?.toLocaleUpperCase('pt-BR')}</Text> :
      <KomaIcon name="profile" size={22} color={p.textPrimary}/>}
  </View>;
}

function MenuRow({ shortcut, index, progress, disabled, onSelect, firstRef }: {
  shortcut: Shortcut; index: number; progress: SharedValue<number>; disabled: boolean;
  onSelect: (action: () => void) => void; firstRef?: RefObject<View | null>;
}) {
  const { p, fonts } = useStudio();
  const [focused, setFocused] = useState(false);
  const animation = useAnimatedStyle(() => {
    const start = .10 + index * .075;
    const fraction = Math.max(0, Math.min(1, (progress.value - start) / .36));
    return { opacity: fraction, transform: [{ translateY: -9 * (1 - fraction) }] };
  });
  return <Animated.View style={animation}>
    <Pressable ref={firstRef} accessibilityRole="button" accessibilityLabel={shortcut.label}
      accessibilityState={{ disabled }} disabled={disabled}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      onPress={() => onSelect(shortcut.action)}
      style={({ pressed }) => [styles.item, {
        backgroundColor: pressed || focused ? p.accentSoft : p.panel, borderColor: p.border,
        outlineWidth: focused ? 2 : 0, outlineColor: p.accentText, outlineOffset: -2,
      }]}>
      <KomaIcon name={shortcut.icon} color={p.textPrimary} size={21} treatment="outline"/>
      <Text style={[styles.itemText, { color: p.textPrimary, fontFamily: fonts ? 'InterBold' : undefined }]}>{shortcut.label}</Text>
      <KomaIcon name="arrow" color={p.textMuted} size={15}/>
    </Pressable>
  </Animated.View>;
}

/** Accessible, screen-positioned account overlay. It never expands the scrolling Home layout. */
export function HomeAccountMenu() {
  const { p, prefs, fonts, theme, push, navigate } = useStudio();
  const { city, homePersonal, setHomePersonal } = usePrototype();
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [dismissPending, setDismissPending] = useState(false);
  const [ready, setReady] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [closeFocused, setCloseFocused] = useState(false);
  const [anchor, setAnchor] = useState<Anchor>({ x: 13, y: 5, width: 44, height: 44 });
  const trigger = useRef<View>(null), firstItem = useRef<View>(null);
  const active = useRef(false), closingNow = useRef(false), pending = useRef<(() => void) | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const progress = useSharedValue(0);
  const backdropStyle = useAnimatedStyle(() => ({ opacity: .16 * progress.value }));
  const modalStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scaleX: .18 + progress.value * .82 }, { scaleY: .12 + progress.value * .88 }],
  }));

  useEffect(() => {
    if (!open || closing) return;
    if (reduced) { progress.value = 1; setReady(true); return; }
    progress.value = withTiming(1, { duration: OPEN_MS });
    const timer = setTimeout(() => setReady(true), OPEN_MS);
    return () => clearTimeout(timer);
  }, [open, closing, progress, reduced]);

  useEffect(() => { if (open && ready && !closing) focusTarget(firstItem); }, [open, ready, closing]);

  useEffect(() => () => {
    clearTimeout(openTimer.current);
    clearTimeout(closeTimer.current);
    clearTimeout(dismissTimer.current);
    pending.current = null;
    cancelAnimation(progress);
  }, [progress]);

  const items: Shortcut[] = [
    { label: 'Meu perfil', icon: 'profile', action: () => navigate('/perfil') },
    { label: 'Editar dados', icon: 'profile', action: () => push({ type: 'profile' }) },
    { label: 'Meus pedidos', icon: 'orders', action: () => navigate('/pedidos') },
    { label: 'Formas de pagamento', icon: 'payment', action: () => push({ type: 'payments' }) },
    { label: 'Meus endereços', icon: 'pin', action: () => setAddressOpen(true) },
    { label: 'Configurações', icon: 'theme', action: () => push({ type: 'settings' }) },
  ];

  function show() {
    if (active.current || closingNow.current) return;
    active.current = true;
    Keyboard.dismiss();
    setReady(false);
    progress.value = 0;
    const fallback: Anchor = { x: Math.max(13, (width - 690) / 2 + 13), y: 5, width: 44, height: 44 };
    let shown = false;
    const reveal = (rect: Anchor) => {
      if (!active.current || shown) return;
      shown = true;
      clearTimeout(openTimer.current);
      setAnchor(rect);
      setReady(reduced);
      setOpen(true);
    };
    openTimer.current = setTimeout(() => reveal(fallback), 45);
    trigger.current?.measureInWindow((x, y, w, h) => {
      reveal(w > 0 && h > 0 ? { x, y, width: w, height: h } : fallback);
    });
  }

  function finishDismissal() {
    clearTimeout(dismissTimer.current);
    if (!closingNow.current) return;
    const action = pending.current;
    pending.current = null;
    closingNow.current = false;
    setDismissPending(false);
    if (action) action();
    else focusTarget(trigger);
  }

  function hide() {
    active.current = false;
    setOpen(false);
    setClosing(false);
    // iOS reports the end of native modal presentation; Android may not.
    // The bounded fallback also handles test hosts without native dismissal events.
    dismissTimer.current = setTimeout(finishDismissal, Platform.OS === 'ios' ? 100 : 0);
  }

  function close(action?: () => void) {
    if (!active.current || closingNow.current) return;
    closingNow.current = true;
    pending.current = action ?? null;
    setClosing(true);
    setReady(false);
    setDismissPending(true);
    clearTimeout(openTimer.current);
    if (reduced) { progress.value = 0; hide(); }
    else {
      progress.value = withTiming(0, { duration: CLOSE_MS });
      closeTimer.current = setTimeout(hide, CLOSE_MS);
    }
  }

  const panelWidth = Math.min(menuWidth, width - 24);
  const left = Math.max(12, Math.min(anchor.x, width - panelWidth - 12));
  const top = Math.max(0, anchor.y);
  const maxHeight = Math.max(118, height - top - 18);
  return <>
    <Pressable ref={trigger} testID="home-account-avatar" accessibilityRole="button" accessibilityLabel="Menu da conta"
      accessibilityHint="Abrir perfil, pedidos, pagamentos, endereços e configurações"
      accessibilityState={{ expanded: open, disabled: dismissPending }} disabled={dismissPending} onPress={show} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [styles.trigger, { opacity: pressed ? .78 : 1,
        outlineWidth: focused ? 2 : 0, outlineColor: p.accentText, outlineOffset: 1 }]}>
      <AccountCircle/>
    </Pressable>
    <Modal transparent visible={open} animationType="none" presentationStyle="overFullScreen"
      testID="home-account-modal" onRequestClose={() => close()} onDismiss={finishDismissal}
      onShow={() => { if (ready) focusTarget(firstItem); }}>
      {open && <View style={styles.modal} accessibilityViewIsModal onAccessibilityEscape={() => close()}>
        <Animated.View style={[StyleSheet.absoluteFill, backdropStyle]}>
          <Pressable testID="home-account-backdrop" accessible={false} importantForAccessibility="no"
            style={[StyleSheet.absoluteFill, { backgroundColor: KOMI_TOKENS.dark.canvas }]} onPress={() => close()}/>
        </Animated.View>
        <Animated.View testID="home-account-menu" pointerEvents={closing ? 'none' : 'auto'}
          accessibilityElementsHidden={closing} importantForAccessibility={closing ? 'no-hide-descendants' : 'auto'}
          style={[styles.menu, { left, top, maxHeight, width: panelWidth, backgroundColor: p.panel, borderColor: p.border }, modalStyle]}>
          <View style={[styles.menuHeading, { borderColor: p.border }]}>
            <View style={styles.headingText}>
              <Text accessibilityRole="header" style={[styles.name, { color: p.textPrimary, fontFamily: fonts ? 'FrauncesBold' : undefined }]}>Minha conta</Text>
              <Text style={[styles.caption, { color: p.textMuted, fontFamily: fonts ? 'Inter' : undefined }]}
                numberOfLines={2}>{prefs.name.trim() || 'Visitante'}</Text>
            </View>
          </View>
          <ScrollView style={styles.menuScroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {items.map((shortcut, index) => <MenuRow key={shortcut.label} shortcut={shortcut} progress={progress}
              index={index} disabled={closing || !ready} onSelect={close} firstRef={!index ? firstItem : undefined}/>)}
          </ScrollView>
        </Animated.View>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar menu da conta" onPress={() => close()}
          disabled={closing} onFocus={() => setCloseFocused(true)} onBlur={() => setCloseFocused(false)}
          style={({ pressed }) => [styles.close, { left, top, backgroundColor: p.accentSoft, opacity: pressed ? .78 : 1,
            outlineWidth: closeFocused ? 2 : 0, outlineColor: p.accentText }]}>
          <KomaIcon name="close" color={p.textPrimary} size={21}/>
        </Pressable>
      </View>}
    </Modal>
    {addressOpen && <NativeAddressPanel p={KOMI_TOKENS[theme]} personal={homePersonal} city={city}
      onUpdate={setHomePersonal} onClose={() => setAddressOpen(false)}/>}
  </>;
}

const styles = StyleSheet.create({
  trigger: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  modal: { flex: 1 },
  menu: { position: 'absolute', borderRadius: 13, borderWidth: 1, overflow: 'hidden', transformOrigin: 'top left' },
  menuHeading: { paddingLeft: 51, paddingVertical: 8, paddingRight: 12, justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth, minHeight: 56 },
  headingText: { flex: 1, minWidth: 0, gap: 2 },
  caption: { fontSize: 12, lineHeight: 16 },
  name: { fontSize: 18, lineHeight: 22, fontWeight: '600', letterSpacing: -.3 },
  close: { position: 'absolute', minWidth: 44, minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  menuScroll: { flexGrow: 0, flexShrink: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth, minHeight: 49 },
  itemText: { flex: 1, fontSize: 14, fontWeight: '600', lineHeight: 19 },
});
