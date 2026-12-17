import { useState } from 'react';
import { View } from 'react-native';
import { activeDeliveryAddress, deliveryAddressLine } from '@koma-b2c/domain/prototype-home-personal';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { type SimulationState } from '@koma-b2c/api-client';
import { NativeAddressPanel } from '../components/NativeHomePanels';
import { formatLocalMoney } from '../components/NativeLocalMenu';
import { fulfillmentOptions, usePrototype } from '../PrototypeContext';
import { catalog, useStudio } from './context';
import { Action, Copy, design, Page } from './ui';
import { ongoing, phaseLabels } from './simulations';

function Cart() {
  const { p, theme } = useStudio();
  const { bag, city, homePersonal, setHomePersonal, modality, setModality, quantity, removeLine, checkout, busy, error } = usePrototype();
  const [addressOpen, toggle] = useState(false);
  if (!bag) return null;
  const total = bag.lines.reduce((sum, entry) => sum + entry.quantity * entry.unitPriceCents, 0);
  const address = activeDeliveryAddress(homePersonal);
  const needsAddress = modality === 'delivery' && address?.city !== bag.restaurant.city;
  return <>
    <Copy kind="title">Sua sacola</Copy>
    <Copy kind="label">{bag.restaurant.name} · {bag.restaurant.city}</Copy>
    {bag.lines.map(line => {
      const size = line.item.sizes?.find(item => item.id === line.configuration.sizeId)?.label;
      const addons = line.item.addons?.filter(item => line.configuration.addonIds?.includes(item.id)).map(item => item.label) ?? [];
      const details = [size, ...addons].filter(Boolean).join(' · ');
      return <View key={line.id} style={[design.group, { borderTopWidth: 1, borderColor: p.border, paddingTop: 12 }]}>
        <Copy kind="label">{line.quantity}× {line.item.name}</Copy>
        {!!details && <Copy kind="meta">{details}</Copy>}
        <View style={design.wrap}>
          <Action label="−" accessibilityLabel={'Diminuir ' + line.item.name} disabled={busy || line.quantity === 1} onPress={() => quantity(line.id, -1)} />
          <Action label="+" accessibilityLabel={'Aumentar ' + line.item.name} disabled={busy} onPress={() => quantity(line.id, 1)} />
          <Action label="Remover" accessibilityLabel={'Remover ' + line.item.name} disabled={busy} onPress={() => removeLine(line.id)} />
          <Copy kind="label">{formatLocalMoney(line.quantity * line.unitPriceCents)}</Copy>
        </View>
      </View>;
    })}
    <Copy kind="head">Como receber?</Copy>
    <View style={design.wrap}>
      {bag.restaurant.modalities.map(option => <Action key={option} label={option === 'Delivery' ? 'Entrega' : option} disabled={busy}
        selected={modality === fulfillmentOptions[option]} onPress={() => setModality(fulfillmentOptions[option])} />)}
    </View>
    {modality === 'delivery' && <>
      <Copy kind="meta">Use apenas endereço fictício em {bag.restaurant.city}. O endereço fica neste aparelho.</Copy>
      {address && <Copy>{deliveryAddressLine(address)}</Copy>}
      {address && needsAddress && <Copy live>Este endereço fica em outra cidade.</Copy>}
      <Action icon="pin" label={address ? 'Trocar endereço' : 'Selecionar endereço'} disabled={busy} onPress={() => toggle(true)} />
    </>}
    <Copy kind="meta">Taxa de serviço · {formatLocalMoney(0)}{modality === 'delivery' ? ' · Frete não cotado' : ''}</Copy>
    <Copy kind="head" live>Total dos itens · {formatLocalMoney(total)}</Copy>
    <Copy kind="meta">A simulação valida a sacola no servidor de teste. Nenhum pagamento será feito.</Copy>
    {!!error && <Copy live color={p.orderClosed}>{error}</Copy>}
    <Action label={busy ? 'Validando sacola…' : 'Finalizar pedido (simulado)'} primary disabled={busy || needsAddress}
      onPress={() => void checkout()} />
    {addressOpen && <NativeAddressPanel p={KOMI_TOKENS[theme]} personal={homePersonal}
      city={city} onUpdate={setHomePersonal} onClose={() => toggle(false)} />}
  </>;
}

const progression: Partial<Record<SimulationState, string>> = {
  pending: 'Simular aceite', accepted: 'Simular preparo concluído', out: 'Simular entrega concluída',
};
export function Orders() {
  const { p, push, explore } = useStudio();
  const { simulations, bag, reorder } = usePrototype();
  const { receipts, warning, moving, request } = simulations;
  const [selected, select] = useState('');
  const current = receipts.find(item => item.order.order_id === selected) ?? receipts[0];
  return <Page>
    {bag && <Cart />}
    {!bag && !receipts.length && <>
      <Copy kind="title">Pedidos</Copy>
      <Copy>Sacola vazia.</Copy>
      <Action label="Explorar restaurantes" primary onPress={() => explore('Guia')} />
    </>}
    {!!receipts.length && <>
      <Copy kind="head">Histórico desta sessão</Copy>
      <Copy kind="meta">Etapas simuladas, sem pagamento, quitação ou contato com o restaurante.</Copy>
      {receipts.map(receipt => {
        const { order, phase } = receipt;
        const store = catalog.find(item => item.id === order.restaurant_id);
        const action = phase === 'ready'
          ? order.fulfillment_modality === 'delivery' ? 'Simular saída para entrega' : 'Simular retirada ou consumo'
          : progression[phase];
        return <View key={order.order_id} style={[design.group, { borderTopWidth: 1, borderColor: p.border, paddingTop: 10 }]}>
          <Copy kind="label" color={p.accentText} live>{phaseLabels[phase]} · {store?.name}</Copy>
          <Copy kind="meta">#{order.order_id.slice(0, 8).toUpperCase()} · {formatLocalMoney(order.total_cents)}</Copy>
          {current === receipt ? <>
            {order.lines.map((line, index) => <Copy key={index}>{line.quantity}× {store?.menu.find(item => item.id === line.item_id)?.name}</Copy>)}
            {ongoing(phase) && <>
              {!!action && <Action primary disabled={moving} label={action} onPress={() => void request(receipt, 'advance')} />}
              {phase === 'pending' && <Action disabled={moving} label="Cancelar simulação" onPress={() => void request(receipt, 'cancel')} />}
              <Action label="Atualizar andamento" disabled={moving} onPress={() => void request(receipt, 'refresh')} />
            </>}
            {!!warning && <Copy live>{warning}</Copy>}
            {store && <Action label="Ver cardápio" onPress={() => push({ type: 'store', store })} />}
            {store && !bag && !ongoing(phase) && <Action label="Repetir na sacola com preços atuais" onPress={() => reorder(store, order)} />}
          </> : <Action label="Ver detalhes" disabled={moving} onPress={() => select(order.order_id)} />}
        </View>;
      })}
    </>}
  </Page>;
}
