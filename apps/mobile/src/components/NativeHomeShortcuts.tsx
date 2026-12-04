import { AccessibilityInfo, findNodeHandle, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { SlideInLeft, useReducedMotion } from 'react-native-reanimated';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';
import { KomaIcon } from './KomaIcon';
import type { LocalTheme } from './KomaNativeEditorialArt';

export function NativeHomeShortcuts({ theme, onClose, onSaved }: {
  theme: LocalTheme; onClose: () => void; onSaved: () => void;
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
        <Animated.View entering={reduced ? undefined : SlideInLeft.duration(170)}
          style={[styles.drawer, { backgroundColor: p.panel }]} accessibilityViewIsModal>
          <SafeAreaView style={styles.safe} edges={['left', 'top', 'bottom']}>
            <View style={[styles.heading, { borderColor: p.border }]}>
              <View>
                <Text style={[styles.kicker, { color: p.accentText }]}>KÔMA LOCAL</Text>
                <Text accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>Seus atalhos</Text>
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
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-start' },
  drawer: { width: '85%', maxWidth: 310, flex: 1 },
  safe: { flex: 1, paddingHorizontal: 18, paddingTop: 13 },
  heading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingBottom: 10 },
  kicker: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 22, fontWeight: '800', marginTop: 3 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 59, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
  copy: { flex: 1, minWidth: 0 },
  linkLabel: { fontSize: 14, fontWeight: '700' },
  hint: { fontSize: 11, marginTop: 3 },
});
