import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Tabs } from 'expo-router';
import { RENAISSANCE_HOME_INKS } from '@koma-b2c/design-tokens/renaissance';
import { type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import { ongoing, phaseLabels } from './simulations';
import { usePrototype } from '../PrototypeContext';
import { formatLocalMoney } from '../components/NativeLocalMenu';
import { KomaIcon } from '../components/KomaIcon';
import { Session, useStudio, type Panel } from './context';
import { Copy, design, DockItem, Feedback, RegisterButton } from './ui';
import { CityPicker, Welcome } from './home';
import { Table } from './table';
import { Creator } from './explore';
import { Activity } from './orders';
import { Detail, Restaurant } from './store';
import { DishMorphDialog } from './dish-morph-dialog';
import { ProfilePayments } from './profile-payments';
import { Account, Login, BadgeDetail, Badges, Passport, Privacy, PublicPreview, Register, Saved, Settings, Taste } from './identity';

const destinations = [
  ['index', 'Início', 'home'],
  ['explorar', 'Explorar', 'explore'],
  ['clube', 'Clube', 'club-pass'],
  ['registrar', 'Diário', 'journal'],
  ['perfil', 'Perfil', 'profile'],
] as const;

export function Dock({ state, navigation }: Pick<BottomTabBarProps, 'state' | 'navigation'>) {
  const { p, theme, navigate, panel, explore, guideStudy } = useStudio();
  const inks = RENAISSANCE_HOME_INKS[theme];
  const [reducedMotion, setReducedMotion] = useState(useReducedMotion());
  useEffect(() => {
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    return () => listener.remove();
  }, []);
  const { bag, simulations } = usePrototype();
  const active = simulations.receipts.find(receipt => ongoing(receipt.phase));
  const count = bag?.lines.reduce((sum, line) => sum + line.quantity, 0) ?? 0;
  const total = bag?.lines.reduce((sum, line) => sum + line.quantity * line.unitPriceCents, 0) ?? 0;
  const current = state.routes[state.index]?.name;
  const { width } = useWindowDimensions();
  const availableTabs = destinations.filter(([name]) => guideStudy || name !== 'explorar');
  const slotWidth = Math.min(width, 680) / availableTabs.length;
  return <SafeAreaView edges={{ bottom: 'maximum', left: 'additive', right: 'additive' }}
    style={{ paddingBottom: 6, backgroundColor: inks.paper, borderColor: inks.line, borderTopWidth: 1 }}>
    {!panel && <Feedback />}
    {current !== 'pedidos' && (bag || active) && <Pressable accessibilityRole="button" style={[design.line, design.touch, { backgroundColor: p.actionBg }]}
      onPress={() => { if (active) simulations.select(active.order.order_id); navigate('/pedidos'); }}>
      <KomaIcon name={bag ? 'bag' : 'orders'} color={p.actionText} size={20} />
      <Copy live kind="label" color={p.actionText}>{bag ? 'Ver sacola (' + count + ') · ' + formatLocalMoney(total) : 'Pedido simulado'}
        {active ? ' · ' + phaseLabels[active.phase] : ''}</Copy>
      <KomaIcon name="chevron" color={p.actionText} size={18} />
    </Pressable>}
    <View style={{ flexDirection: 'row', width: '100%', maxWidth: 680, alignSelf: 'center' }}>
      {availableTabs.map(([name, label, icon]) => {
        const route = state.routes.find(tab => tab.name === name);
        return <DockItem key={name} name={icon} label={label} selected={current === name} center={name === 'clube'}
          reducedMotion={reducedMotion} slotWidth={slotWidth}
          onPress={() => {
            if (!route) return;
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (event.defaultPrevented) return;
            if (name === 'explorar') explore('Guia');
            else if (current !== name) navigation.navigate(name);
          }} />;
      })}
    </View>
  </SafeAreaView>;
}

function PanelBody({ screen }: { screen: Panel }) {
  switch (screen.type) {
    case 'activity': return <Activity />;
    case 'mesa': return <Table />;
    case 'city': return <CityPicker />;
    case 'welcome': return <Welcome />;
    case 'store': return <Restaurant store={screen.store} />;
    case 'dish': return <Detail store={screen.store} itemId={screen.itemId} />;
    case 'creator': return <Creator reel={screen.reel} />;
    case 'register': return <Register {...screen} />;
    case 'profile': return <Account />;
    case 'login': return <Login />;
    case 'public': return <PublicPreview />;
    case 'settings': return <Settings />;
    case 'privacy': return <Privacy />;
    case 'payments': return <ProfilePayments />;
    case 'taste': return <Taste />;
    case 'saved': return <Saved />;
    case 'passport': return <Passport />;
    case 'badges': return <Badges />;
    case 'badge': return <BadgeDetail id={screen.id} />;
  }
}

export function Panels() {
  const [offset, measure] = useState(92);
  const { p, back, close, stack, push } = useStudio();
  const reduced = useReducedMotion();
  const morphBack = useRef<(() => void) | undefined>(undefined);
  const registerMorphBack = useCallback((handler: () => void) => {
    morphBack.current = handler;
    return () => { if (morphBack.current === handler) morphBack.current = undefined; };
  }, []);
  const top = stack.at(-1);
  function goBack() {
    if (top?.type === 'dish' && top.origin && morphBack.current) morphBack.current();
    else back();
  }
  if (!stack.length) return null;
  return <Modal testID="renaissance-panels" visible onRequestClose={goBack} animationType={reduced ? 'none' : 'fade'}>
    <SafeAreaView style={{ flex: 1, backgroundColor: p.page }} accessibilityViewIsModal>
      <View style={design.topbar}>
        <Pressable style={design.touch} accessibilityLabel="Voltar" accessibilityRole="button" onPress={goBack}>
          <KomaIcon name="back" color={p.textPrimary} />
        </Pressable>
        <Copy kind="kicker" style={{ flex: 1, textAlign: 'center' }}>KÔMI · Demonstração</Copy>
        {stack.length > 1 ? <Pressable style={design.touch} accessibilityLabel="Fechar tudo" accessibilityRole="button" onPress={close}>
          <KomaIcon name="close" color={p.textPrimary} />
        </Pressable> : <View style={{ width: 44 }} />}
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {stack.map((screen, index) => {
          const covered = index !== stack.length - 1;
          if (screen.type === 'dish' && screen.origin) return <DishMorphDialog
            key={index + '-dish-' + screen.store.id + '-' + screen.itemId}
            screen={{ ...screen, origin: screen.origin }} active={!covered} onDismiss={back} registerBack={registerMorphBack}/>;
          return <Animated.View key={index + '-' + screen.type} entering={reduced ? undefined : FadeIn.duration(150)}
            accessibilityElementsHidden={covered} importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
            pointerEvents={covered ? 'none' : 'auto'} style={[StyleSheet.absoluteFill, { backgroundColor: p.page }]}>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[design.scroll, screen.type === 'store' && { paddingBottom: offset }]}>
              <PanelBody screen={screen} />
            </ScrollView>
            {!covered && screen.type === 'store' && <RegisterButton label="Registrar visita" measure={measure}
              onPress={() => push({ type: 'register', store: screen.store })} />}
          </Animated.View>;
        })}
      </KeyboardAvoidingView>
      <Feedback />
    </SafeAreaView>
  </Modal>;
}

function Navigator() {
  const { p, sessionId, guideStudy } = useStudio();
  return <>
    <Tabs key={sessionId} backBehavior="history" tabBar={props => <Dock {...props} />}
      screenOptions={{ headerShown: false, animation: 'none', sceneStyle: { backgroundColor: p.page } }}>
      <Tabs.Screen name="index" options={{ title: 'Início' }} />
      <Tabs.Screen name="explorar" options={guideStudy ? { title: 'Explorar' } : { title: 'Explorar', href:null }} />
      <Tabs.Screen name="clube" options={{ title: 'Clube' }} />
      <Tabs.Screen name="registrar" options={{ title: 'Diário' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
      <Tabs.Screen name="pedidos" options={{ title: 'Pedidos' }} />
    </Tabs>
    <Panels />
  </>;
}

export function RenaissanceTabs() {
  return <Session><Navigator /></Session>;
}
