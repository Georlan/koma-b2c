import { useState } from 'react';
import { View } from 'react-native';
import { DEMO_PAYMENT_CARDS, readDemoPaymentCards, type DemoPaymentCardId } from '@koma-b2c/domain/prototype-payment-methods';
import { KomaIcon } from '../components/KomaIcon';
import { useStudio } from './context';
import { Action, Copy, design, LineLink } from './ui';

export function ProfilePayments() {
  const {prefs,commit,p}=useStudio();
  const [adding,setAdding]=useState(false);
  const [removing,setRemoving]=useState<DemoPaymentCardId>();
  const cards=DEMO_PAYMENT_CARDS.filter(card=>prefs.demoPaymentCards.includes(card.id));
  const available=DEMO_PAYMENT_CARDS.filter(card=>!prefs.demoPaymentCards.includes(card.id));
  if(adding) return <View style={design.group}>
    <Copy kind="title">Adicionar cartão de teste</Copy>
    <Copy>Escolha uma opção fictícia. Não haverá cobrança nem dados financeiros reais.</Copy>
    {available.map(card=><LineLink key={card.id} icon="payment" label={card.label} onPress={()=>{
      if(commit({demoPaymentCards:readDemoPaymentCards([...prefs.demoPaymentCards,card.id])},undefined,'Cartão de teste adicionado.'))setAdding(false);
    }}/>) }
    <Action label="Cancelar" onPress={()=>setAdding(false)}/>
  </View>;
  return <View style={design.group}>
    <Copy kind="kicker">Minha conta</Copy>
    <Copy kind="title">Formas de pagamento</Copy>
    <Copy kind="meta">Gerencie opções fictícias para a simulação do checkout.</Copy>
    <Copy kind="head">Cartões salvos</Copy>
    {!cards.length && <Copy kind="meta">Nenhum cartão de teste salvo</Copy>}
    {cards.map(card=><View key={card.id} style={[design.group,{borderBottomWidth:1,borderColor:p.border,paddingVertical:10}]}>
      <View style={design.line}><KomaIcon name="payment" color={p.accentText} size={23}/><View style={{flex:1}}><Copy kind="label">{card.label}</Copy><Copy kind="meta">Somente simulação</Copy></View></View>
      {removing===card.id ? <View style={design.wrap}><Action label="Remover cartão de teste" primary onPress={()=>{
        if(commit({demoPaymentCards:prefs.demoPaymentCards.filter(id=>id!==card.id)},undefined,'Cartão de teste removido.'))setRemoving(undefined);
      }}/><Action label="Cancelar" onPress={()=>setRemoving(undefined)}/></View> : <Action label={'Remover '+card.brand+' de teste'} onPress={()=>setRemoving(card.id)}/>}
    </View>)}
    <Action label="Adicionar cartão de teste" icon="plus" primary disabled={!available.length} onPress={()=>setAdding(true)}/>
    <Copy kind="head">Outras formas</Copy>
    <Copy kind="label">Pix de teste</Copy><Copy kind="meta">Escolha no checkout. Nenhuma chave precisa ser cadastrada.</Copy>
    <Copy kind="label">Cartão real ainda indisponível</Copy><Copy kind="meta">O cadastro seguro depende do provedor de pagamento. Não informe dados reais nesta prévia.</Copy>
  </View>;
}
