import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, useColorScheme } from 'react-native';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { usePrototype } from '../../src/PrototypeContext';

export default function RegistrarScreen() {
  const p = KOMA_TOKENS[useColorScheme() === 'light' ? 'light' : 'dark'];
  const [note, setNote] = useState('');
  const { diaryLogs, addDiaryLog } = usePrototype();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: p.page }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <Text style={{ color: p.textPrimary, fontSize: 20, fontWeight: '700' }}>Diário Gastronômico</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Ex.: Cantina do Sertão — Baião de Dois"
        placeholderTextColor={p.textMuted}
        style={{ minHeight: 44, backgroundColor: p.input, color: p.textPrimary, borderColor: p.border, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12 }}
      />
      <Pressable
        onPress={() => { addDiaryLog(note); setNote(''); }}
        style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: p.actionBg }}
      >
        <Text style={{ color: p.actionText, fontWeight: '700' }}>Salvar Experiência</Text>
      </Pressable>
      {diaryLogs.map((log, i) => (
        <View key={i} style={{ backgroundColor: p.card, borderColor: p.border, borderWidth: 1, borderRadius: 12, padding: 12 }}>
          <Text style={{ color: p.textSecondary, fontSize: 13 }}>{log}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
