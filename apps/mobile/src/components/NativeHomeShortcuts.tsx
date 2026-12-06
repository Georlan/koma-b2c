import { AccessibilityInfo, findNodeHandle, Modal, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { SlideInRight, useReducedMotion } from 'react-native-reanimated';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaIcon } from './KomaIcon';
import type { LocalTheme } from './KomaNativeEditorialArt';

export function NativeHomeShortcuts({ theme, onClose, onSaved, onPreferences, autoRotate, onRotationChange }: {
  autoRotate: boolean; onRotationChange: (enabled: boolean) => void;
  theme: LocalTheme; onClose: () => void; onSaved: () => void; onPreferences: () => void;
}) {
  const p = KOMA_TOKENS[theme];
  const reduced = useReducedMotion();
  const closeRef = useRef<View>(null);
  return (
    <Modal transparent animationType="none" onRequestClose={onClose} onShow={() => {
      const node = findNodeHandle(closeRef.current);
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }}>
      <View style={styles.backdrop}>
        <Pressable style={[StyleSheet.absoluteFillObject, { backgroundColor: p.canvas, opacity: .6 }]}
          accessibilityRole="button" accessibilityLabel="Fechar menu ao tocar fora" onPress={onClose} />
        <Animated.View entering={reduced ? undefined : SlideInRight.duration(170)}
          style={[styles.drawer, { backgroundColor: p.panel }]} accessibilityViewIsModal>
          <SafeAreaView style={styles.safe} edges={['left', 'top', 'bottom']}>
            <View style={[styles.heading, { borderColor: p.border }]}>
              <View style={styles.profile}>
                <View style={[styles.avatar, { backgroundColor: p.accentSoft }]}><KomaIcon name="profile" size={19} color={p.accentText} /></View>
                <View>
                  <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>Seus atalhos</Text>
                  <Text style={[styles.hint, { color: p.textMuted }]}>Modo visitante</Text>
                </View>
              </View>
              <Pressable ref={closeRef} accessibilityRole="button" accessibilityLabel="Fechar atalhos" onPress={onClose} style={styles.close}>
                <KomaIcon name="close" size={21} color={p.textPrimary} />
              </Pressable>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Quero Provar, restaurantes salvos" onPress={onSaved}
              style={[styles.link, { borderColor: p.border }]}>
              <KomaIcon name="bookmark" size={21} color={p.accentText} />
              <View style={styles.copy}>
                <Text style={[styles.linkLabel, { color: p.textPrimary }]}>Quero Provar</Text>
                <Text style={[styles.hint, { color: p.textMuted }]}>Restaurantes salvos</Text>
              </View>
              <KomaIcon name="arrow" size={16} color={p.accentText} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onPreferences} style={[styles.link, { borderColor: p.border }]}>
              <KomaIcon name="search" size={21} color={p.accentText} />
              <Text style={[styles.copy, styles.linkLabel, { color: p.textPrimary }]}>Preferências gastronômicas</Text>
              <KomaIcon name="arrow" size={16} color={p.accentText} />
            </Pressable>
            <View style={[styles.link, { borderColor: p.border }]}>
              <View style={styles.copy}>
                <Text style={[styles.linkLabel, { color: p.textPrimary }]}>Rotação automática dos banners</Text>
                <Text style={[styles.hint, { color: p.textMuted }]}>Deslizar continua disponível</Text>
              </View>
              <Switch accessibilityLabel="Rotação automática dos banners" value={autoRotate} onValueChange={onRotationChange} />
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'flex-end' },
  drawer: { width: '85%', maxWidth: 310, flex: 1 },
  safe: { flex: 1, paddingHorizontal: 18, paddingTop: 13 },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 10 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '800' },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 49, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
  copy: { flex: 1, minWidth: 0 },
  linkLabel: { fontSize: 14, fontWeight: '700' },
  hint: { fontSize: 11, marginTop: 2 },
});
