import { DEMO_PAYMENT_CARDS } from '@koma-b2c/domain/prototype-payment-methods';
import { useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { deliveryLocationMismatch } from '@koma-b2c/domain/prototype-browse-location';
import { Pressable, View } from 'react-native';
import { activeDeliveryAddress, deliveryAddressLine } from '@koma-b2c/domain/prototype-home-personal';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { BADGES } from '@koma-b2c/domain/identity-engine';
import { formatVisitDate } from '@koma-b2c/domain/prototype-journal';
import { type SimulationState } from '@koma-b2c/api-client';
import { NativeAddressPanel, NativeHomePanel } from '../components/NativeHomePanels';
import { formatLocalMoney } from '../components/NativeLocalMenu';
import { fulfillmentOptions, usePrototype } from '../PrototypeContext';
import { catalog, useStudio } from './context';
import { Action, Copy, design, Details, LineLink, Page } from './ui';
import { Impressao } from './impressao';
import { KomaIcon } from '../components/KomaIcon';
import { ongoing, phaseLabels } from './simulations';

function Cart() {
  const { p, theme, prefs } = useStudio();
  const { bag, city, homePersonal, setHomePersonal, modality, setModality, quantity, removeLine, checkout, busy, error } = usePrototype();
  const [addressOpen, toggle] = useState(false);
  const [method,setMethod]=useState('Pix de teste');
  const paymentOptions=['Pix de teste','Cartão de teste',...DEMO_PAYMENT_CARDS.filter(card=>prefs.demoPaymentCards.includes(card.id)).map(card=>card.label)];
  const [checking,setChecking]=useState(false);
  const [askAddress,setAskAddress]=useState<ReturnType<typeof deliveryLocationMismatch>>(null);
  const sequence=useRef(0);
  const checkLock=useRef(false);
  useEffect(()=>()=>{ sequence.current++; },[]);
  if (!bag) return null;
  const total = bag.lines.reduce((sum, entry) => sum + entry.quantity * entry.unitPriceCents, 0);
  const address = activeDeliveryAddress(homePersonal);
  const needsAddress = modality === 'delivery' && address?.city !== bag.restaurant.city;
  async function finalize() {
    if (busy || checkLock.current) return;
    if (modality !== 'delivery' || !address) { await checkout(); return; }
    checkLock.current=true;
    setChecking(true);
    const id=++sequence.current;
    let far:ReturnType<typeof deliveryLocationMismatch>=null;
    let timer:ReturnType<typeof setTimeout>|undefined;
    try {
      const permission=await Location.getForegroundPermissionsAsync();
      if (id!==sequence.current) return;
      if (permission.granted) {
        const position=await Promise.race([
          Location.getCurrentPositionAsync({accuracy:Location.Accuracy.High}),
          new Promise<null>(resolve=>{timer=setTimeout(()=>resolve(null),2500);}),
        ]);
        if (position) far=deliveryLocationMismatch(position.coords,address);
      }
    } catch { /* No usable fix: leave the selected address unchanged. */ }
    finally { clearTimeout(timer); }
    if (id!==sequence.current) return;
    checkLock.current=false;
    setChecking(false);
    if (far) setAskAddress(far);
    else await checkout();
  }
  return <>
    <View style={{ gap: 4 }}>
      <Copy kind="title">Sua sacola</Copy>
      <View style={{ borderColor:p.border,borderWidth:1,borderRadius:8,padding:12,gap:3 }}>
        <Copy kind="kicker">Pedido para</Copy>
        <Copy kind="label">{bag.restaurant.name} · {bag.restaurant.city}</Copy>
      </View>
      {city !== 'Todas as cidades' && city !== bag.restaurant.city &&
        <Copy kind="meta">A troca de cidade manteve sua sacola em {bag.restaurant.city}.</Copy>}
    </View>
    {bag.lines.map(line => {
      const size = line.item.sizes?.find(item => item.id === line.configuration.sizeId)?.label;
      const addons = line.item.addons?.filter(item => line.configuration.addonIds?.includes(item.id)).map(item => item.label) ?? [];
      const details = [size, ...addons].filter(Boolean).join(' · ');
      return <View key={line.id} style={[design.group, { borderTopWidth: 1, borderColor: p.border, paddingTop: 12 }]}>
        <View style={design.line}>
          <Copy kind="label" style={{ flex: 1 }}>{line.quantity}× {line.item.name}</Copy>
          <Copy kind="label">{formatLocalMoney(line.quantity * line.unitPriceCents)}</Copy>
        </View>
        {!!details && <Copy kind="meta">{details}</Copy>}
        <View style={design.line}>
          <View style={[design.line, { borderColor: p.border, borderWidth: 1, borderRadius: 22 }]}>
            {([-1, 1] as const).map(step => <Pressable key={step} accessibilityRole="button"
              accessibilityLabel={(step < 0 ? 'Diminuir ' : 'Aumentar ') + line.item.name}
              disabled={busy || checking || (step < 0 && line.quantity === 1)} style={design.touch} onPress={() => quantity(line.id, step)}>
              <KomaIcon name={step < 0 ? 'minus' : 'plus'} size={18}
                color={busy || (step < 0 && line.quantity === 1) ? p.textMuted : p.accentText} />
            </Pressable>)}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={'Remover ' + line.item.name}
            disabled={busy || checking} onPress={() => removeLine(line.id, true)} style={design.touch}>
            <Copy kind="meta">Remover</Copy>
          </Pressable>
        </View>
      </View>;
    })}
    <Copy kind="head">Como receber?</Copy>
    <View style={design.wrap}>
      {bag.restaurant.modalities.map(option => <Action key={option} label={option === 'Delivery' ? 'Entrega' : option} disabled={busy || checking}
        selected={modality === fulfillmentOptions[option]} onPress={() => setModality(fulfillmentOptions[option])} />)}
    </View>
    {modality === 'delivery' && <>
      <Copy kind="meta">Use um endereço fictício em {bag.restaurant.city}.</Copy>
      {address && <Copy>{deliveryAddressLine(address)}</Copy>}
      {address && needsAddress && <Copy live>Este endereço fica em outra cidade.</Copy>}
      <LineLink icon="pin" label={address ? 'Trocar endereço' : 'Selecionar endereço'} disabled={busy || checking} onPress={() => toggle(true)} />
    </>}
    <Copy kind="meta">Taxa de serviço de teste · {formatLocalMoney(0)}</Copy>
    {modality === 'delivery' && <Copy kind="meta">Frete não cotado. A entrega depende do endereço e da cotação da casa; não há cobrança nesta simulação.</Copy>}
    <Copy kind="head" live>Total dos itens · {formatLocalMoney(total)}</Copy>
    <Copy kind="head">Forma de pagamento simulada</Copy>
    <View style={design.wrap}>{paymentOptions.map(option=><Action key={option} label={option} selected={(paymentOptions.includes(method)?method:paymentOptions[0])===option} disabled={busy || checking} onPress={()=>setMethod(option)}/>)}</View>
    <Copy kind="meta">Seleção visual de teste. Simulação local, sem pagamento.</Copy>
    {!!error && <Copy live color={p.orderClosed}>{error}</Copy>}
    <Action label={checking ? 'Conferindo localização…' : busy ? 'Validando sacola…' : 'Finalizar pedido (simulado)'}
      primary disabled={busy || checking || needsAddress} onPress={() => void finalize()} />
    {askAddress && <NativeHomePanel p={KOMI_TOKENS[theme]} title="Entregar em outro endereço?" onClose={()=>setAskAddress(null)}>
      <Copy>{askAddress==='city' ? 'Você parece estar em outra cidade.' : 'Você parece estar longe deste endereço.'} Onde quer receber?</Copy>
      <Action label="Trocar endereço" primary onPress={()=>{setAskAddress(null);toggle(true);}}/>
      <Action label="Manter endereço" onPress={()=>{setAskAddress(null);void checkout();}}/>
    </NativeHomePanel>}
    {addressOpen && <NativeAddressPanel p={KOMI_TOKENS[theme]} personal={homePersonal}
      city={bag.restaurant.city} onUpdate={setHomePersonal} onClose={() => toggle(false)} />}
  </>;
}

const progression: Partial<Record<SimulationState, string>> = {
  pending: 'Simular aceite', accepted: 'Simular preparo concluído', out: 'Simular entrega concluída',
};
function Steps({ phase, delivery }: { phase: SimulationState; delivery: boolean }) {
  const { p } = useStudio();
  if (phase === 'cancelled') return null;
  const steps = ['pending', 'accepted', 'ready', ...(delivery ? ['out'] : []), 'complete'];
  const position = steps.indexOf(phase);
  return <View accessible accessibilityLabel={'Etapa ' + (position + 1) + ' de ' + steps.length}
    style={{ flexDirection: 'row', gap: 5 }}>
    {steps.map((value, index) => <View key={value} style={{ flex: 1, height: 5,
      backgroundColor: index <= position ? p.actionBg : p.border, borderRadius: 2 }} />)}
  </View>;
}

function History() {
  const { p, push } = useStudio();
  const { simulations, bag, reorder } = usePrototype();
  const { receipts, warnings, moving, request, selected, select } = simulations;
  const current = receipts.find(item => item.order.order_id === selected) ?? receipts[0];
  return <>
    <Copy kind="head">Pedidos desta sessão</Copy>
    <Copy kind="meta">Simulação sem pagamento, quitação ou envio ao restaurante.</Copy>
    {[current, ...receipts.filter(entry => entry !== current)].map(receipt => {
      const { order, phase } = receipt;
      const id = order.order_id;
      const warning = warnings[id];
      const store = catalog.find(item => item.id === order.restaurant_id);
      const delivery = order.fulfillment_modality === 'delivery';
      const action = phase === 'ready'
        ? delivery ? 'Simular saída para entrega' : 'Simular retirada ou consumo'
        : progression[phase];
      const refresh = <LineLink label="Atualizar andamento" icon="reset" disabled={moving} onPress={() => void request(receipt, 'refresh')} />;
      if (current !== receipt) return <LineLink key={id} label={store?.name ?? 'Pedido simulado'}
        accessibilityLabel={'Ver detalhes de ' + (store?.name || id.slice(0, 8)) + ' · ' + phaseLabels[phase]}
        hint={phaseLabels[phase]} icon="orders" disabled={moving} onPress={() => select(id)} />;
      return <View key={id} style={{ gap: 12, padding: 16, backgroundColor: p.panel, borderTopWidth: 3, borderColor: p.textPrimary }}>
        <Copy kind="kicker">#{id.slice(0, 8).toUpperCase()} · {store?.city}</Copy>
        <Copy kind="head" live>{phaseLabels[phase]}</Copy>
        <Steps phase={phase} delivery={delivery} />
        <View style={design.line}>
          <Copy kind="label" style={{ flex: 1 }}>{store?.name}</Copy>
          <Copy kind="label">{formatLocalMoney(order.total_cents)}</Copy>
        </View>
        {order.lines.map((line, index) => <Copy kind="meta" key={index}>{line.quantity}× {store?.menu.find(item => item.id === line.item_id)?.name}</Copy>)}
        {ongoing(phase) && <>
          {warning ? <><Copy live>{warning}</Copy>{refresh}</> :
            !!action && <Action primary disabled={moving} label={action} onPress={() => void request(receipt, 'advance')} />}
          <Details label="Opções do pedido">
            {!warning && refresh}
            {phase === 'pending' && <LineLink disabled={moving || !!warning} label="Cancelar simulação"
              onPress={() => void request(receipt, 'cancel')} />}
            {store && <LineLink label="Ver cardápio" onPress={() => push({ type: 'store', store })} />}
          </Details>
        </>}
        {!ongoing(phase) && store && <>
          {phase === 'complete' && <LineLink label="Registrar no Diário" icon="journal"
            onPress={() => push({ type: 'register', store, itemId: order.lines.length === 1 ? order.lines[0].item_id : undefined })} />}
          {!bag && <Action label="Repetir na sacola" accessibilityLabel="Repetir na sacola com preços atuais"
            icon="bag" onPress={() => reorder(store, order)} />}
          <LineLink label="Ver cardápio" onPress={() => push({ type: 'store', store })} />
        </>}
      </View>;
    })}
  </>;
}

export function Orders() {
  const { explore,navigate,guideStudy } = useStudio();
  const { p } = useStudio();
  const { bag, removedName, undoRemoval, busy, simulations: { receipts, archive } } = usePrototype();
  return <Page orders>
    {removedName && <View style={[design.line, {paddingHorizontal:12,borderWidth:1,borderColor:p.border,borderRadius:8}]}>
      <Copy live style={{flex:1}}>Item removido: {removedName}.</Copy>
      <Action label="Desfazer" disabled={busy} onPress={()=>{undoRemoval();}}/>
    </View>}
    {bag && <Cart />}
    {!bag && !receipts.length && !archive.length && <View style={{ alignItems: 'center', gap: 16, paddingVertical: 28 }}>
      <Copy kind="title">Pedidos</Copy>
      <Impressao size={172} />
      <Copy>Sacola vazia.</Copy>
      <Action label="Explorar restaurantes" primary onPress={() => guideStudy?explore('Guia'):navigate('/')} />
    </View>}
    {!!receipts.length && <History key={receipts[0].order.order_id} />}
    {!!archive.length && <View style={design.group}>
      <Copy kind="head">Simulações anteriores</Copy>
      <Copy kind="meta">Último estado salvo neste perfil. Sem atualização ou pagamento.</Copy>
      {archive.map(({ restaurantId, cents, date, phase }, index) => <View key={index} style={design.line}>
        <View style={{ flex: 1 }}>
          <Copy kind="label">{catalog.find(item => item.id === restaurantId)?.name}</Copy>
          <Copy kind="meta">{formatVisitDate(date)} · {phaseLabels[phase]}</Copy>
        </View>
        <Copy kind="label">{formatLocalMoney(cents)}</Copy>
      </View>)}
    </View>}
  </Page>;
}

export function Activity() {
  const { identity, push, navigate } = useStudio();
  const { simulations: { receipts, select } } = usePrototype();
  return <>
    <Copy kind="title">Avisos</Copy>
    <View>
      <Copy kind="kicker">Pedidos desta sessão</Copy>
      {receipts.slice(0, 3).map(({ order, phase }) => <LineLink key={order.order_id} icon="orders"
        label={phaseLabels[phase] + ' · ' + (catalog.find(store => store.id === order.restaurant_id)?.name ?? 'Demonstração')}
        hint={'#' + order.order_id.slice(-4).toUpperCase()}
        onPress={() => { select(order.order_id); navigate('/pedidos'); }} />)}
      <LineLink label="Pedidos" onPress={() => navigate('/pedidos')} />
    </View>
    {!!identity.awards.length && <View>
      <Copy kind="kicker">Conquistas do Diário</Copy>
      {identity.awards.slice(-3).reverse().map(award => <LineLink key={award.id} icon="verified"
        label={BADGES.find(badge => badge.id === award.id)!.name} hint={formatVisitDate(award.date)}
        onPress={() => push({ type: 'badge', id: award.id })} />)}
      {identity.awards.length > 3 && <LineLink label="Todas as insígnias" onPress={() => push({ type: 'badges' })} />}
    </View>}
  </>;
}
