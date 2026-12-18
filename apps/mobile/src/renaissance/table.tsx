import { useReducer } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { TABLE_PRINT } from '@koma-b2c/design-tokens/table-print';
import { RENAISSANCE } from '@koma-b2c/design-tokens/renaissance';
import { startRound, tableMenu, tableRound, tableView } from '@koma-b2c/domain/table-for-two';
import { KomaIcon } from '../components/KomaIcon';
import { KomaCatalogArt } from '../components/KomaNativeEditorialArt';
import { formatLocalMoney } from '../components/NativeLocalMenu';
import { usePrototype } from '../PrototypeContext';
import { Action, Copy, design } from './ui';
import { useStudio } from './context';

function Plates({ width }: { width: number }) {
  const { p } = useStudio();
  return <Svg width={width} height={width * 112 / 180} accessible={false} viewBox="0 0 180 112">
    {TABLE_PRINT.map(([color, d], i) => <Path key={i} d={d} fill={color === 'ink' ? p.textPrimary
      : color === 'paper' ? p.page : RENAISSANCE.brand} />)}
  </Svg>;
}

export function TableInvite() {
  const { city } = usePrototype();
  const { stores, push, p } = useStudio();
  if (tableMenu(stores, city).length < 2) return null;
  return <Pressable accessibilityRole="button" accessibilityLabel="Escolher a dois" onPress={() => push({ type: 'mesa' })}
    style={[design.line, { minHeight: 48, borderBottomColor: p.border, borderBottomWidth: 1, paddingBottom: 6 }]}>
    <Plates width={64} />
    <Copy kind="label" style={{ flex: 1 }}>Escolher a dois</Copy>
    <KomaIcon name="arrow" color={p.accentText} size={19} />
  </Pressable>;
}

export function Table() {
  const { stores, p, theme, push } = useStudio();
  const { city } = usePrototype();
  const menu = tableMenu(stores, city);
  const [round, move] = useReducer(tableRound, startRound);
  const { plates, picks, result, pass, second, title, caption, action } = tableView(round, menu);
  if (menu.length < 2) return <Copy>Faltam opções para jogar em {city}.</Copy>;
  return <>
    <View style={design.line}>
      <View style={{ flex: 1, gap: 4 }}>
        <Copy kind="kicker">Mesa a dois{!pass && !result && ' · Pessoa ' + (second ? 2 : 1)}</Copy>
        <Copy live kind="head">{title}</Copy>
        <Copy kind="meta">{caption}</Copy>
      </View>
      {!!plates.length && <Plates width={72} />}
    </View>
    {!plates.length ? <View style={{ alignItems: 'center' }}><Plates width={224} /></View> :
      <View style={[design.wrap, { justifyContent: 'space-between', alignItems: 'stretch', rowGap: 14 }]} key={round.step}>
        {plates.map(({ key, store, dish, priceCents, adjustable }) => {
          const selected = picks.includes(key);
          const price = (adjustable ? 'A partir de ' : '') + formatLocalMoney(priceCents);
          return <Pressable key={key} accessibilityRole="button" accessibilityLabel={dish.name + ' · ' + store.name + ' · ' + price}
            accessibilityState={result ? undefined : { selected }}
            onPress={() => result ? push({ type: 'dish', store, itemId: dish.id }) : move({ type: 'pick', key })}
            style={{ width: result ? '100%' : '48%', gap: 6, flexDirection: result ? 'row' : 'column' }}>
            <View style={{ width: result ? '30%' : '100%', aspectRatio: 1.3, overflow: 'hidden', borderRadius: 13,
              borderBottomLeftRadius: 2, backgroundColor: p.raised, borderWidth: 3, borderColor: selected ? RENAISSANCE.brand : p.page }}>
              <KomaCatalogArt theme={theme} category={dish.category} imageUrl={dish.imageUrl} />
              {!result && <View style={{ position: 'absolute', right: 5, top: 5, width: 26, height: 26, borderRadius: 14,
                alignItems: 'center', justifyContent: 'center', backgroundColor: p.panel, borderWidth: 2, borderColor: p.textPrimary }}>
                {selected && <KomaIcon name="checked" color={p.accentText} size={18} />}
              </View>}
            </View>
            <View style={{ flexShrink: 1, justifyContent: 'center', gap: 4 }}>
              {result && <Copy kind="meta">{store.name}</Copy>}
              <Copy kind="label">{dish.name}</Copy>
              <Copy kind="meta">{price}</Copy>
            </View>
          </Pressable>;
        })}
      </View>}
    <Action primary={!result || !plates.length} disabled={!pass && !result && !picks.length}
      label={action} onPress={() => move({ type: result ? 'restart' : 'next' })} />
  </>;
}
