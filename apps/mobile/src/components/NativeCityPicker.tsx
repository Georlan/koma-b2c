import { useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Modal, Pressable, StyleSheet, Text, View, type View as NativeView } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import type { NativeLocationControls } from '../useNativeBrowseLocation';
import { LOCAL_CITIES, type LocalCity } from '../PrototypeContext';
import type { LocalTheme } from './KomaNativeEditorialArt';
import { KomaIcon } from './KomaIcon';

export function NativeCityPicker({ city, theme, onClose, onSelect, location }: {
  location?: NativeLocationControls;
  city: LocalCity; theme: LocalTheme; onClose: () => void; onSelect: (value: LocalCity) => void;
}) {
  const p = KOMI_TOKENS[theme], reduced = useReducedMotion(), insets = useSafeAreaInsets();
  const active = useRef<NativeView | null>(null);
  return <Modal transparent animationType={reduced ? 'none' : 'slide'} onRequestClose={onClose}
    onShow={() => {
      const target = findNodeHandle(active.current);
      if (target) AccessibilityInfo.setAccessibilityFocus(target);
    }}>
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no" onPress={onClose} />
      <View accessibilityViewIsModal style={[styles.panel, { backgroundColor: p.panel, paddingBottom: Math.max(insets.bottom,16) }]}>
        <View style={styles.head}>
          <View style={styles.copy}>
            <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>Escolha sua cidade</Text>
            <Text style={[styles.subtitle, { color: p.textMuted }]}>{location ? "Use sua localização ou escolha uma cidade para explorar." : "Veja os restaurantes de cada região."}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar seletor de cidade" onPress={onClose} style={styles.close}>
            <KomaIcon name="close" size={20} color={p.textPrimary} />
          </Pressable>
        </View>
        {location && <View style={styles.location}>
          <Pressable accessibilityRole="button" accessibilityState={{ busy: location.pending, disabled: location.pending }}
            disabled={location.pending} onPress={location.locate} style={[styles.gps, { backgroundColor: p.actionBg }]}>
            <KomaIcon name="pin" size={17} color={p.actionText} />
            <Text style={[styles.label, { color: p.actionText }]}>{location.pending ? 'Localizando…' : 'Usar minha localização'}</Text>
          </Pressable>
          {location.enabled && <Pressable accessibilityRole="button" onPress={location.onManual} style={styles.manual}>
            <Text style={{ color: p.accentText, fontWeight: '700' }}>Não usar localização</Text>
          </Pressable>}
          {!!location.message && <Text accessibilityLiveRegion="polite" style={{ color: p.textMuted }}>{location.message}</Text>}
        </View>}
        <View accessibilityRole="radiogroup" accessibilityLabel="Cidades disponíveis" style={styles.list}>
          {LOCAL_CITIES.map(option => {
            const current = option === city, all = option === 'Todas as cidades';
            return <Pressable key={option} ref={current ? active : undefined}
              accessibilityRole="radio" accessibilityState={{ checked: current }}
              onPress={() => { location?.onManual(); if (current) onClose(); else onSelect(option); }}
              style={[styles.row, all && styles.all, { backgroundColor: current ? p.accentSoft : 'transparent',
                borderColor: current ? p.actionBg : 'transparent' }]}>
              <View style={[styles.icon, { backgroundColor: p.raised }]}>
                <KomaIcon name={all ? 'explore' : 'pin'} size={18} color={current ? p.accentText : p.textPrimary} />
              </View>
              <Text style={[styles.label, { color: current ? p.accentText : p.textPrimary }]}>{option}</Text>
              {current && <KomaIcon name="checked" size={18} color={p.accentText} />}
            </Pressable>;
          })}
        </View>
      </View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,.52)' },
  panel: { paddingHorizontal: 16, paddingTop: 17, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
  copy: { flexShrink: 1 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -.8, lineHeight: 28 },
  subtitle: { marginTop: 3, fontSize: 13 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  list: { gap: 4 },
  location: { gap: 5, marginBottom: 10 },
  gps: { flexDirection: 'row', gap: 8, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  manual: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 3 },
  row: { minHeight: 52, borderWidth: 1, borderRadius: 11, alignItems: 'center', flexDirection: 'row', paddingHorizontal: 9, columnGap: 10 },
  icon: { width: 32, height: 32, borderRadius: 9, justifyContent: 'center', alignItems: 'center' },
  label: { flex: 1, fontSize: 14, fontWeight: '700' },
  all: { marginTop: 7 },
});
