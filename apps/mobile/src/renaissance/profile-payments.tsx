import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DEMO_PAYMENT_CARDS, readDemoPaymentCards, type DemoPaymentCardId } from '@koma-b2c/domain/prototype-payment-methods';
import { RENAISSANCE_FACADE_INKS as ink } from '@koma-b2c/design-tokens/renaissance';
import { KomaIcon } from '../components/KomaIcon';
import { useStudio } from './context';
import { Action, Copy, design } from './ui';
import { PaymentCardEditor } from './payment-card-editor';

function RemoveCard({ brand, onPress }: { brand: string; onPress: () => void }) {
  const { p } = useStudio();
  const [focused, setFocused] = useState(false);
  return <Pressable accessibilityRole="button" accessibilityLabel={'Remover ' + brand + ' de teste'}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPress={onPress}
    style={({ pressed }) => [design.touch, styles.remove, {
      opacity: pressed ? .7 : 1, outlineWidth: focused ? 2 : 0, outlineColor: p.accentText,
    }]}>
    <Copy kind="label" color={p.textMuted} style={styles.removeLabel}>Remover</Copy>
  </Pressable>;
}

export function ProfilePayments() {
  const { prefs, commit, p } = useStudio();
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<DemoPaymentCardId>();
  const cards = DEMO_PAYMENT_CARDS.filter(card => prefs.demoPaymentCards.includes(card.id));
  const available = DEMO_PAYMENT_CARDS.filter(card => !prefs.demoPaymentCards.includes(card.id));
  if (adding) return <PaymentCardEditor available={available} onCancel={() => setAdding(false)} onSave={id => {
    if (commit({ demoPaymentCards: readDemoPaymentCards([...prefs.demoPaymentCards, id]) }, undefined, 'Cartão de teste adicionado.')) setAdding(false);
  }}/>;

  return <View style={styles.page}>
    <View style={styles.heading}>
      <Copy kind="kicker">Minha conta</Copy>
      <Copy kind="title" style={styles.title}>Formas de pagamento</Copy>
      <Copy kind="meta">Gerencie o que aparece ao finalizar seu pedido de teste.</Copy>
    </View>

    <View style={styles.section}>
      <Copy kind="head" style={styles.sectionTitle}>Cartões salvos</Copy>
      <View style={[styles.group, { borderColor: p.border, backgroundColor: p.panel }]}>
        {!cards.length && <View style={styles.row}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.mini, {
            backgroundColor: p.raised, borderColor: p.border, borderStyle: 'dashed',
          }]}>
            <KomaIcon name="payment" color={p.textMuted} size={23}/>
          </View>
          <View style={styles.copy}>
            <Copy kind="label">Nenhum cartão de teste salvo</Copy>
            <Copy kind="meta">Adicione uma opção fictícia para experimentar o checkout.</Copy>
          </View>
        </View>}
        {cards.map((card, index) => <View key={card.id} style={index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.border }}>
          <View style={styles.row}>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.miniCard}>
              <Text allowFontScaling={false} style={[styles.miniText, card.brand === 'Visa' ? styles.visa : styles.network]}>{card.brand}</Text>
            </View>
            <View style={styles.copy}>
              <Copy kind="label">{card.label}</Copy>
              <Copy kind="meta" style={styles.detail}>Somente simulação</Copy>
            </View>
            <RemoveCard brand={card.brand} onPress={() => setRemoving(card.id)}/>
          </View>
          {removing === card.id && <View style={[styles.confirm, { borderTopColor: p.border, backgroundColor: p.raised }]}>
            <Copy kind="label">Remover cartão de teste?</Copy>
            <Copy kind="meta">A opção será retirada deste perfil de teste.</Copy>
            <View style={design.wrap}>
              <Action label="Remover cartão de teste" primary onPress={() => {
                if (commit({ demoPaymentCards: prefs.demoPaymentCards.filter(id => id !== card.id) }, undefined, 'Cartão de teste removido.')) setRemoving(undefined);
              }}/><Action label="Cancelar" onPress={() => setRemoving(undefined)}/>
            </View>
          </View>}
        </View>)}
      </View>
      <Action label="Adicionar cartão de teste" icon="plus" primary disabled={!available.length}
        style={styles.add} onPress={() => { setRemoving(undefined); setAdding(true); }}/>
      {!available.length && <Copy kind="meta">Todos os exemplos estão salvos.</Copy>}
    </View>

    <View style={styles.section}>
      <Copy kind="head" style={styles.sectionTitle}>Outras formas</Copy>
      <View style={[styles.group, { backgroundColor: p.panel, borderColor: p.border }]}>
        <View style={styles.row}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.mini, {
            backgroundColor: p.raised, borderColor: p.border,
          }]}>
            <Copy kind="label" color={p.textPrimary}>Pix</Copy>
          </View>
          <View style={styles.copy}>
            <Copy kind="label">Pix de teste</Copy>
            <Copy kind="meta">Escolha no checkout. Nenhuma chave precisa ser cadastrada.</Copy>
          </View>
        </View>
      </View>
    </View>

    <View style={[styles.notice, { borderTopColor: p.border }]}>
      <View style={styles.copy}>
        <Copy kind="label" color={p.textSecondary}>Cartão real ainda indisponível</Copy>
        <Copy kind="meta">O cadastro seguro depende do provedor de pagamentos. Não informe dados reais nesta prévia.</Copy>
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  page: { gap: 22 },
  heading: { gap: 5 },
  title: { fontSize: 29, lineHeight: 35, letterSpacing: -.9 },
  section: { gap: 9 },
  sectionTitle: { fontSize: 20, lineHeight: 25, letterSpacing: -.4 },
  group: { borderWidth: 1, borderRadius: 10, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  mini: { width: 56, height: 36, borderRadius: 5, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  miniCard: { width: 56, height: 36, borderRadius: 5, backgroundColor: ink.black, alignItems: 'center', justifyContent: 'center' },
  miniText: { color: ink.cream, fontWeight: '700' },
  network: { fontSize: 8.5, lineHeight: 13, letterSpacing: -.3 },
  visa: { fontSize: 13, lineHeight: 17, letterSpacing: -.7, fontStyle: 'italic' },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  detail: { fontSize: 12, lineHeight: 16 },
  remove: { paddingHorizontal: 3, borderRadius: 5 },
  removeLabel: { fontSize: 12, lineHeight: 16 },
  confirm: { borderTopWidth: StyleSheet.hairlineWidth, padding: 12, gap: 7 },
  add: { width: '100%', minHeight: 48 },
  notice: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 14, gap: 4 },
});
