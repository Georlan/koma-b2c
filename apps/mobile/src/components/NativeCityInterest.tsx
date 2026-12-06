import { useRef, useState } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { registerCityInterest } from '@koma-b2c/api-client';
import Animated, { FadeIn, FadeInUp, ReduceMotion, useReducedMotion } from 'react-native-reanimated';
import { KOMI_EDITORIAL_TOKENS, KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import type { LocalTheme } from './KomaNativeEditorialArt';

const face = require('../../../web/public/brand/entry-v2/face.png');
const steam = require('../../../web/public/brand/entry-v2/smoke.png');
const faceArrival = FadeInUp.duration(390).withInitialValues({ opacity: 1, transform: [{ translateY: 6 }] }).reduceMotion(ReduceMotion.System);
const steamArrival = FadeIn.duration(280).delay(140).reduceMotion(ReduceMotion.System);
export function NativeCityEmpty({ city, theme, onInterest }: { city: string; theme: LocalTheme; onInterest: () => void }) {
  const p = KOMI_TOKENS[theme];
  const reduced = useReducedMotion();
  return <View style={[styles.empty, { borderColor: p.border }]}>
    <View key={city} testID="komi-city-postmark" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.postmark}>
      <Animated.View style={styles.art} entering={reduced ? undefined : faceArrival}>
        <Image source={face} accessible={false} style={styles.image} />
      </Animated.View>
      <Animated.View style={styles.art} entering={reduced ? undefined : steamArrival}>
        <Image source={steam} accessible={false} style={styles.image} />
      </Animated.View>
    </View>
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>Ainda não chegamos a {city}</Text>
      <Text style={{ color: p.textSecondary, marginTop: 4 }}>Diz pra gente onde você quer ver o KÔMI.</Text>
      <Pressable accessibilityRole="button" onPress={onInterest} style={styles.touch}>
        <Text style={{ color: p.accentText, fontWeight: '700' }}>Quero o KÔMI na minha cidade</Text>
      </Pressable>
    </View>
  </View>;
}
export function NativeCityInterest({ city, theme, onClose }: { city: string; theme: LocalTheme; onClose: () => void }) {
  const p = KOMI_TOKENS[theme];
  const [name, setName] = useState(''), [contact, setContact] = useState('');
  const [consent, setConsent] = useState(false), [status, setStatus] = useState(''), [done, setDone] = useState(false);
  const busy = useRef(false);
  const [sending, setSending] = useState(false);
  async function submit() {
    if (busy.current || done) return;
    busy.current = true;
    setSending(true);
    setStatus('');
    try {
      const base = process.env.EXPO_PUBLIC_B2C_API_URL || (Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://127.0.0.1:8000');
      const duplicate = await registerCityInterest(base, city, name, contact, consent, __DEV__);
      setDone(true);
      setStatus(duplicate ? 'Este contato já consta na lista de interesse.' : __DEV__ ? 'Interesse registrado somente na demonstração.' : 'Seu interesse foi registrado.');
    } catch {
      setStatus('Não foi possível confirmar o registro. Confira os dados ou tente de novo.');
    } finally {
      busy.current = false;
      setSending(false);
    }
  }
  return <Modal visible transparent onRequestClose={onClose} animationType="none">
    <SafeAreaView accessibilityViewIsModal style={[styles.overlay, { backgroundColor: p.panel }]}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, gap: 12 }}>
        <Pressable accessibilityRole="button" style={styles.touch} onPress={onClose}><Text style={{ color: p.accentText }}>Fechar</Text></Pressable>
        <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>Quero o KÔMI aqui</Text>
        <Text style={{ color: p.textSecondary }}>{city}{__DEV__ ? ' · Demonstração, use dados fictícios' : ''}</Text>
        {!done && <>
          <TextInput accessibilityLabel="Seu nome" placeholder="Seu nome" placeholderTextColor={p.textMuted} autoComplete="name"
            maxLength={160} value={name} onChangeText={setName} style={[styles.input, { borderColor: p.border, color: p.textPrimary }]} />
          <TextInput accessibilityLabel="E-mail ou WhatsApp" placeholder="E-mail ou WhatsApp" placeholderTextColor={p.textMuted}
            maxLength={120} value={contact} onChangeText={setContact} style={[styles.input, { borderColor: p.border, color: p.textPrimary }]} />
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: consent }} onPress={() => setConsent(!consent)} style={[styles.touch, styles.checkbox]}>
            <View style={{ width: 18, height: 18, borderWidth: 1, borderRadius: 4, borderColor: p.accentText, backgroundColor: consent ? p.actionBg : 'transparent' }} />
            <Text style={{ flex: 1, color: p.textPrimary }}>Concordo em registrar meu interesse e receber novidades do KÔMI.</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: !consent || sending }} disabled={!consent || sending} onPress={submit}
            style={[styles.touch, styles.input, { borderColor: p.border, backgroundColor: p.actionBg, opacity: !consent || sending ? .6 : 1 }]}>
            <Text style={{ color: p.actionText, fontWeight: '700' }}>{sending ? 'Enviando…' : 'Registrar interesse'}</Text>
          </Pressable>
        </>}
        {!!status && <Text accessibilityLiveRegion="polite" style={{ color: p.textPrimary }}>{status}</Text>}
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}

const styles = StyleSheet.create({
  empty: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth },
  postmark: { width: 76, height: 76, overflow: 'hidden', backgroundColor: KOMI_EDITORIAL_TOKENS.ink, borderTopLeftRadius: 14, borderTopRightRadius: 3, borderBottomRightRadius: 14, borderBottomLeftRadius: 3 },
  art: { position: 'absolute', width: 128, height: 59, left: -20, top: 8 },
  image: { width: 128, height: 59 },
  title: { fontSize: 20, lineHeight: 23, fontWeight: '700' },
  touch: { minHeight: 44, justifyContent: 'center' },
  overlay: { flex: 1 },
  input: { minHeight: 44, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1 },
  checkbox: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
