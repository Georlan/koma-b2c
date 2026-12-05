import { useRef, useState } from 'react';
import { AccessibilityInfo, findNodeHandle, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { BROWSE_ADDRESS_EXAMPLE, browseChoiceKey, findDemoBrowseAddress } from '@koma-b2c/domain/prototype-browse-location';
import type { NativeLocationControls } from '../useNativeBrowseLocation';
import type { LocalCity } from '../PrototypeContext';
import type { LocalTheme } from './KomaNativeEditorialArt';
import { KomaIcon } from './KomaIcon';

export function NativeCityPicker({ city, theme, onClose, onSelect, location }: {
  location: NativeLocationControls;
  city: LocalCity; theme: LocalTheme; onClose: () => void; onSelect: (value: LocalCity) => void;
}) {
  const p = KOMI_TOKENS[theme], reduced = useReducedMotion(), insets = useSafeAreaInsets();
  const heading = useRef<Text | null>(null);
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const result = findDemoBrowseAddress(searched);
  const find = () => { if (query.trim()) setSearched(query.trim()); };

  return <Modal transparent animationType={reduced ? 'none' : 'slide'} onRequestClose={onClose}
    onShow={() => {
      const target = findNodeHandle(heading.current);
      if (target) AccessibilityInfo.setAccessibilityFocus(target);
    }}>
    <View style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no" onPress={onClose} />
      <View accessibilityViewIsModal style={[styles.panel, { backgroundColor: p.panel }]}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom,16) }]}>
          <View style={styles.head}>
            <View style={styles.copy}>
              <Text ref={heading} accessibilityRole="header" style={[styles.title, { color: p.textPrimary }]}>Localização</Text>
              <Text style={[styles.subtitle, { color: p.textMuted }]}>Encontre restaurantes por perto.</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar seletor de localização" onPress={onClose} style={styles.close}>
              <KomaIcon name="close" size={20} color={p.textPrimary} />
            </Pressable>
          </View>
          <View style={styles.lookup}>
            <Text style={[styles.label, { color: p.textPrimary }]}>Buscar por endereço</Text>
            <View style={styles.searchRow}>
              <TextInput value={query} maxLength={180} accessibilityLabel="Buscar por endereço" placeholder="Rua, número e cidade"
                placeholderTextColor={p.textMuted} returnKeyType="search" onSubmitEditing={find} autoComplete="off"
                onChangeText={text => { setQuery(text); setSearched(''); }} style={[styles.input, { borderColor: p.border, backgroundColor: p.raised, color: p.textPrimary }]} />
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: !query.trim() }} disabled={!query.trim()} onPress={find}
                style={[styles.action, { backgroundColor: query.trim() ? p.actionBg : p.raised }]}>
                <Text style={[styles.label, { color: query.trim() ? p.actionText : p.textMuted }]}>Buscar</Text>
              </Pressable>
            </View>
            <Text style={[styles.note, { color: p.textMuted }]}>A busca aceita endereços de demonstração. Para um ponto real, use o GPS.</Text>
            <Pressable accessibilityRole="button" onPress={() => { setQuery(BROWSE_ADDRESS_EXAMPLE); setSearched(''); }} style={styles.textButton}>
              <Text style={[styles.label, { color: p.accentText }]}>Preencher um exemplo</Text>
            </Pressable>
            {searched && !result && <Text accessibilityLiveRegion="polite" style={[styles.note, { color: p.textMuted }]}>Endereço não encontrado na demonstração. Não usamos o centro da cidade como aproximação.</Text>}
            {result && <Pressable accessibilityRole="button" onPress={() => location.onAddress(result)}
              style={[styles.match, { backgroundColor: p.raised, borderColor: p.border }]}>
              <KomaIcon name="pin" size={17} color={p.accentText} />
              <View style={styles.copy}>
                <Text style={[styles.label, { color: p.textPrimary }]}>{result.label}</Text>
                <Text style={[styles.note, { color: p.textMuted }]}>Endereço fictício · Usar este ponto</Text>
              </View>
            </Pressable>}
          </View>
          <View style={styles.location}>
            <Pressable accessibilityRole="button" accessibilityLabel={location.pending ? 'Buscando posição precisa…' : 'Usar minha localização'}
              accessibilityState={{ busy: location.pending, disabled: location.pending }} disabled={location.pending} onPress={location.locate}
              style={[styles.place, { backgroundColor: p.accentSoft }]}>
              <KomaIcon name="pin" size={20} color={p.accentText} />
              <View style={styles.placeCopy}>
                <Text style={[styles.label, { color: p.textPrimary }]}>{location.pending ? 'Buscando posição precisa…' : 'Usar minha localização'}</Text>
                <Text style={[styles.note, { color: p.textMuted }]}>Encontrar restaurantes a partir do GPS</Text>
              </View>
              <KomaIcon name="arrow" size={16} color={p.accentText} />
            </Pressable>
            {!!location.message && <Text accessibilityLiveRegion="polite" style={[styles.note, { color: p.textMuted }]}>{location.message}</Text>}
          </View>
          <View style={[styles.group, { borderColor: p.border }]}>
            <Text accessibilityRole="header" style={[styles.groupTitle, { color: p.textPrimary }]}>Em uso</Text>
            <View accessible style={[styles.place, { backgroundColor: p.raised }]}>
              <KomaIcon name="pin" size={17} color={p.accentText} />
              <View style={styles.placeCopy}>
                <Text style={[styles.label, { color: p.textPrimary }]}>{location.current?.label ?? city}</Text>
                <Text style={[styles.note, { color: p.textMuted }]}>{location.current?.source === 'demo' ? 'Endereço fictício' : location.current?.source === 'gps' ? 'Ponto do GPS' : 'Região exibida; GPS ainda não confirmado'}</Text>
              </View>
              <KomaIcon name="checked" size={16} color={p.accentText} />
            </View>
            {location.enabled && <Pressable accessibilityRole="button" onPress={location.onManual} style={styles.textButton}>
              <Text style={[styles.label, { color: p.accentText }]}>Desativar GPS</Text>
            </Pressable>}
          </View>
          {location.recent.length > 0 && <View style={[styles.group, { borderColor: p.border }]}>
            <View style={styles.groupHead}>
              <Text accessibilityRole="header" style={[styles.groupTitle, { color: p.textPrimary }]}>Recentes</Text>
              <Pressable accessibilityRole="button" onPress={location.onClearRecent} style={styles.textButton}>
                <Text style={[styles.label, { color: p.accentText }]}>Limpar recentes</Text>
              </Pressable>
            </View>
            {location.recent.map(item => <Pressable key={browseChoiceKey(item)} accessibilityRole="button" onPress={() => location.onAddress(item)} style={styles.place}>
              <KomaIcon name="clock" size={18} color={p.textMuted} />
              <View style={styles.placeCopy}>
                <Text style={[styles.label, { color: p.textPrimary }]}>{item.label}</Text>
                <Text style={[styles.note, { color: p.textMuted }]}>{item.source === 'demo' ? 'Endereço fictício' : 'Ponto GPS recente'}</Text>
              </View>
            </Pressable>)}
          </View>}
          <Text style={[styles.note, styles.footnote, { color: p.textMuted }]}>O endereço para entrega fica na sacola.</Text>
          <Pressable accessibilityRole="button" onPress={() => { location.onManual(); onSelect('Todas as cidades'); }} style={styles.textButton}>
            <Text style={[styles.label, { color: p.accentText }]}>Explorar todo o catálogo</Text>
          </Pressable>
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,.52)' },
  panel: { maxHeight: '88%', borderTopLeftRadius: 20, borderTopRightRadius: 20, overflow: 'hidden' },
  content: { paddingHorizontal: 16, paddingTop: 17 },
  head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
  copy: { flexShrink: 1 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -.8, lineHeight: 28 },
  subtitle: { marginTop: 3, fontSize: 13 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  location: { gap: 5, marginBottom: 10 },
  action: { flexDirection: 'row', gap: 8, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, borderRadius: 9 },
  textButton: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 2 },
  lookup: { gap: 6, marginBottom: 4 },
  place: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 9, borderRadius: 10 },
  placeCopy: { flex: 1 },
  group: { borderTopWidth: 1, paddingTop: 9, marginTop: 6 },
  groupHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  groupTitle: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  footnote: { marginTop: 11 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minHeight: 44, borderWidth: 1, borderRadius: 9, paddingHorizontal: 10, fontSize: 16 },
  label: { fontSize: 14, fontWeight: '700' },
  note: { fontSize: 12, lineHeight: 17 },
  match: { flexDirection: 'row', alignItems: 'center', minHeight: 50, borderWidth: 1, borderRadius: 10, gap: 10, padding: 8 },
});
