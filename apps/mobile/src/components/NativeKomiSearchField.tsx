import { useRef, type RefObject } from 'react';
import { Keyboard, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaIcon } from './KomaIcon';

export function NativeKomiSearchField({ theme, variant = 'home', value, onChange, label, placeholder, inputRef, onFocusChange, mapAction, homeSurface }: {
  theme: 'light' | 'dark';
  variant?: 'home' | 'guide' | 'menu';
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  inputRef?: RefObject<TextInput | null>; onFocusChange?: (focused: boolean) => void;
  mapAction?: () => void; homeSurface?: { background: string; muted: string; ink: string; line: string };
}) {
  const fallbackInput = useRef<TextInput>(null);
  const input = inputRef ?? fallbackInput;
  const palette = KOMI_TOKENS[theme];
  return <View style={[styles.search, variant === 'home' && styles.home, {
    backgroundColor: variant === 'menu' ? undefined : palette.raised, borderColor: palette.border,
  }, homeSurface && { backgroundColor: homeSurface.background, borderWidth: 0, borderRadius: 22, paddingLeft: 13, paddingRight: 3, gap: 6 }]}>
    <KomaIcon name="search" size={18} color={homeSurface?.muted ?? palette.textMuted} />
    <TextInput ref={input} accessibilityLabel={label} placeholder={placeholder} placeholderTextColor={homeSurface?.muted ?? palette.textMuted}
      onFocus={onFocusChange ? () => onFocusChange(true) : undefined}
      onBlur={onFocusChange ? () => onFocusChange(false) : undefined}
      value={value} onChangeText={onChange} returnKeyType="search" onSubmitEditing={Keyboard.dismiss}
      clearButtonMode="never" underlineColorAndroid="transparent" selectionColor={palette.accentText} cursorColor={palette.accentText}
      style={[styles.input, variant === 'home' && styles.homeInput, homeSurface && styles.renaissanceInput, { color: homeSurface?.ink ?? palette.textPrimary }]} />
    {value.length > 0 ? <Pressable accessibilityRole="button"
      accessibilityLabel={variant === 'menu' ? 'Limpar busca no cardápio' : variant === 'home' ? 'Limpar busca de restaurantes' : 'Limpar busca'}
      style={({ pressed }) => [styles.clear, homeSurface && styles.renaissanceAction, pressed && { backgroundColor: palette.accentSoft }]}
      onPress={() => { onChange(''); input.current?.focus(); }}>
      {({ pressed }) => <KomaIcon name="close" size={18} color={pressed ? palette.accentText : palette.textSecondary} />}
    </Pressable> : mapAction && <Pressable accessibilityRole="button" accessibilityLabel="Abrir mapa"
      style={({ pressed }) => [styles.clear, styles.renaissanceAction, pressed && { backgroundColor: palette.accentSoft }]}
      onPress={mapAction}>
      {homeSurface && <View pointerEvents="none" style={[styles.rule, { backgroundColor: homeSurface.line }]}/>}
      <KomaIcon name="explore" size={20} color={homeSurface?.ink ?? palette.textPrimary} />
    </Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  search: { minHeight: 44, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 10, gap: 8 },
  home: { minHeight: 44, borderRadius: 11, gap: 9 },
  input: { flex: 1, minHeight: 44, minWidth: 0 },
  homeInput: { fontSize: 15 },
  renaissanceInput: { fontSize: 14, paddingVertical: 0, paddingHorizontal: 3 },
  renaissanceAction: { marginRight: 0 },
  rule: { width: 1, height: 18, position: 'absolute', left: 0 },
  clear: { width: 44, height: 44, flexShrink: 0, alignItems: 'center', justifyContent: 'center', marginRight: -7, borderRadius: 22 },
});
