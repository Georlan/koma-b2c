import { useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DELIVERY_CITIES, EMPTY_DELIVERY_DRAFT, deliveryAddressLine, readDeliveryAddress, removeDeliveryAddress, saveDeliveryAddress,
  type DeliveryAddress, type DeliveryDraft, type HomeNotice, type HomePersonal } from '@koma-b2c/domain/prototype-home-personal';
import type { ClubBenefitCardData } from '@koma-b2c/domain/prototype-club-home';
import { KomaIcon } from './KomaIcon';
import { JourneyAction, journeyStyles as styles, type JourneyPalette } from './NativeJourney';
import { formatLocalMoney } from './NativeLocalMenu';

export function NativeHomePanel({ title, p, onClose, children }: { title: string; p: JourneyPalette; onClose: () => void; children: ReactNode }) {
  return <Modal onRequestClose={onClose} animationType="none">
    <SafeAreaView accessibilityViewIsModal style={{ flex: 1, backgroundColor: p.page }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={[styles.row, { borderColor: p.border }]}>
          <Text accessibilityRole="header" style={[styles.sectionTitle, { color: p.textPrimary }]}>{title}</Text>
          <Pressable accessibilityLabel="Fechar" accessibilityRole="button" onPress={onClose} style={panel.close}>
            <KomaIcon name="close" size={22} color={p.textPrimary} />
          </Pressable>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}

export function NativeAddressPanel({ personal, city, p, onUpdate, onClose, onSelected }: {
  personal: HomePersonal; city: string; p: JourneyPalette; onUpdate: Dispatch<SetStateAction<HomePersonal>>; onClose: () => void; onSelected?: (address: DeliveryAddress) => void;
}) {
  const [draft, setDraft] = useState<DeliveryDraft | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [removal, setRemoval] = useState<string | null>(null);
  const [error, setError] = useState('');
  const defaultCity = DELIVERY_CITIES.find(option => option === city) ?? DELIVERY_CITIES[0];
  const fields = [{ id: 'label', label: 'Apelido', max: 32 }, { id: 'street', label: 'Rua', max: 100 },
    { id: 'number', label: 'Número', max: 16 }, { id: 'complement', label: 'Complemento (opcional)', max: 100 }] as const;

  return <NativeHomePanel title="Endereço de entrega" p={p} onClose={onClose}>
    <Text style={[styles.muted, { color: p.textMuted }]}>Salvo neste dispositivo para a simulação de entrega.</Text>
    {draft ? <>
      <Text style={[styles.label, { color: p.textPrimary }]}>Cidade do endereço</Text>
      <View style={styles.wrap}>{DELIVERY_CITIES.map(option => <JourneyAction key={option} label={option} palette={p}
        selected={draft.city === option} onPress={() => setDraft({ ...draft, city: option })} />)}</View>
      {fields.map(({ id, label, max }) => <View key={id} style={{ gap: 4 }}>
        <Text style={[styles.label, { color: p.textPrimary }]}>{label}</Text>
        <TextInput accessibilityLabel={label} value={draft[id]} onChangeText={value => setDraft({ ...draft, [id]: value })}
          maxLength={max} style={[styles.input, { color: p.textPrimary, backgroundColor: p.input, borderColor: p.border }]} />
      </View>)}
      {error && <Text accessibilityRole="alert" style={{ color: p.textPrimary }}>{error}</Text>}
      <View style={styles.wrap}><JourneyAction label="Salvar endereço" primary palette={p} onPress={() => {
        const address = readDeliveryAddress({ ...draft, id: editing ?? String(Date.now()) });
        if (!address) { setError('Preencha o apelido, a rua e o número.'); return; }
        onUpdate(previous => saveDeliveryAddress(previous, address));
        setDraft(null); setError('');
        if (onSelected) { onSelected(address); onClose(); }
      }} /><JourneyAction label="Cancelar" palette={p} onPress={() => { setDraft(null); setError(''); }} /></View>
    </> : <>
      {personal.addresses.length === 0 && <Text style={{ color: p.textMuted }}>Nenhum endereço salvo.</Text>}
      {personal.addresses.map(address => <View key={address.id} style={[styles.card, { borderColor: p.border, backgroundColor: p.panel }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Selecionar ${address.label}`} accessibilityState={{ selected: personal.activeAddressId === address.id }}
          style={[panel.row, { backgroundColor: personal.activeAddressId === address.id ? p.accentSoft : p.raised }]} onPress={() => {
            onUpdate(previous => ({ ...previous, activeAddressId: address.id })); onSelected?.(address); onClose();
          }}>
          <Text style={[styles.label, { color: p.textPrimary }]}>{address.label}</Text>
          <Text style={[styles.muted, { color: p.textMuted }]}>{deliveryAddressLine(address)}</Text>
        </Pressable>
        <View style={styles.wrap}>{removal === address.id ? <>
          <JourneyAction label="Confirmar remoção" palette={p} onPress={() => {
            onUpdate(previous => removeDeliveryAddress(previous, address.id)); setRemoval(null);
          }} /><JourneyAction label="Cancelar" palette={p} onPress={() => setRemoval(null)} />
        </> : <>
          <JourneyAction label={`Editar ${address.label}`} palette={p} onPress={() => { setEditing(address.id); setDraft(address); }} />
          <JourneyAction label={`Remover ${address.label}`} palette={p} onPress={() => setRemoval(address.id)} />
        </>}</View>
      </View>)}
      <JourneyAction label="Novo endereço" primary palette={p} onPress={() => { setEditing(null); setDraft({ ...EMPTY_DELIVERY_DRAFT, city: defaultCity }); }} />
    </>}
  </NativeHomePanel>;
}

export function NativeNoticePanel({ p, enabled, notices, onToggle, onOpen, onClose }: {
  p: JourneyPalette; enabled: boolean; notices: HomeNotice[]; onToggle: (value: boolean) => void;
  onOpen: (notice: HomeNotice) => void; onClose: () => void;
}) {
  return <NativeHomePanel title="Avisos" p={p} onClose={onClose}>
    <View style={[styles.row, { borderColor: p.border }]}>
      <Text style={[styles.label, { color: p.textPrimary }]}>Avisos de ofertas</Text>
      <Switch accessibilityLabel="Avisos de ofertas" value={enabled} onValueChange={onToggle} trackColor={{ true: p.actionBg, false: p.border }} />
    </View>
    {notices.length === 0 && <Text style={{ color: p.textMuted }}>Nenhum aviso por aqui.</Text>}
    {notices.map(notice => <Pressable key={notice.id} accessibilityRole="button" onPress={() => onOpen(notice)}
      style={[panel.row, { backgroundColor: p.raised }]}>
      <Text style={[styles.label, { color: p.textPrimary }]}>{notice.title}</Text>
      <Text style={[styles.muted, { color: p.textMuted }]}>{notice.detail}</Text>
      {notice.unread && <Text style={[styles.label, { color: p.accentText }]}>Novo</Text>}
    </Pressable>)}
  </NativeHomePanel>;
}

export function NativeOfferPanel({ p, offer, onDish, onClose }: {
  p: JourneyPalette; offer: ClubBenefitCardData; onDish: () => void; onClose: () => void;
}) {
  return <NativeHomePanel title="Condições da oferta" p={p} onClose={onClose}>
    <Text style={[styles.label, { color: p.accentText }]}>Demonstração · Clube KÔMI</Text>
    <Text style={[styles.sectionTitle, { color: p.textPrimary }]}>{offer.dish}</Text>
    <Text style={[styles.muted, { color: p.textMuted }]}>{offer.restaurant} · {offer.city}</Text>
    <View style={styles.wrap}>
      <Text style={{ color: p.textMuted, textDecorationLine: 'line-through', fontVariant: ['tabular-nums'] }}>{formatLocalMoney(offer.price.normalCents)}</Text>
      <Text style={[styles.label, { color: p.accentText, fontVariant: ['tabular-nums'] }]}>{formatLocalMoney(offer.price.memberCents)}</Text>
    </View>
    <Text style={[styles.muted, { color: p.textMuted }]}>Exemplo para membro ativo. {offer.conditions}</Text>
    <Text style={[styles.muted, { color: p.textMuted }]}>A simulação do pedido usa o preço do cardápio.</Text>
    <JourneyAction label="Ver prato" palette={p} primary onPress={onDish} />
  </NativeHomePanel>;
}

const panel = StyleSheet.create({
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  row: { padding: 10, minHeight: 44, gap: 4, borderRadius: 9 },
});
