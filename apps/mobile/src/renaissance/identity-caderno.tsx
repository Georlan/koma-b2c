import { useState } from 'react';
import { Image, Pressable, useWindowDimensions, View, type ImageSourcePropType } from 'react-native';
import Svg, { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';
import { favoriteMemory, flavorAxes, memoryChapters, moveFavorite } from '@koma-b2c/domain/identity-caderno';
import { getJournalDish, MAX_FAVORITES, type JournalEntry } from '@koma-b2c/domain/prototype-journal';
import { useStudio } from './context';
import { Action, Copy, design } from './ui';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { KomaIcon } from '../components/KomaIcon';

const dishPhotos:Record<string, ImageSourcePropType> = {
  '/images/smash-duplo.jpg':require('../../../web/public/images/smash-duplo.jpg'),
  '/images/drink-combo.jpg':require('../../../web/public/images/drink-combo.jpg'),
  '/images/porcao-fritas.jpg':require('../../../web/public/images/porcao-fritas.jpg'),
};
type Favorite = { id: string; name: string; store: PrototypeRestaurant; itemId?: string; subtitle: string; note: string; photo?: string; catalogPhoto?: ImageSourcePropType };

function FavoriteShelf({ name, field, cards }: { name: string; field: 'favoriteStores'|'favoriteDishes'; cards: Favorite[] }) {
  const { identity, p, push, commit, favorite } = useStudio();
  const {width,fontScale}=useWindowDimensions();
  const [draft,setDraft]=useState<string[] | null>(null);
  const [failed,setFailed]=useState<string[]>([]);
  const ids=draft??cards.map(card=>card.id);
  const ordered=ids.flatMap(id=>cards.find(card=>card.id===id)??[]);
  const displayWidth=width>=570?'23.3%':fontScale>1.4?'100%':'48%';
  function reorder(id:string,target:string) { setDraft(prior=>prior?moveFavorite(prior,id,target):prior); }
  function save() {
    if(!draft)return;
    const visible=new Set(cards.map(card=>card.id)), current=identity[field].filter(id=>visible.has(id));
    if(current.length!==draft.length||current.some(id=>!draft.includes(id))){setDraft(null);return;}
    const order=[...draft], next=identity[field].map(id=>visible.has(id)?order.shift()!:id);
    if(commit({}, {...identity,[field]:next},'Ordem dos favoritos salva'))setDraft(null);
  }
  return <View style={design.group}>
    <View style={[design.line,{justifyContent:'space-between',flexWrap:'wrap'}]}>
      <Copy kind="head">{name}</Copy>
      {!draft && cards.length>1 && <Action label="Editar ordem" small accessibilityLabel={'Editar ordem de '+name.toLocaleLowerCase('pt-BR')} onPress={()=>setDraft(cards.map(card=>card.id))}/>}
    </View>
    {draft && <Copy kind="meta">Use as setas para mudar a ordem.</Copy>}
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,justifyContent:'space-between'}}>
      {Array.from({length:MAX_FAVORITES},(_,i)=>{
        const card=ordered[i];
        return <View key={card?.id??'blank-'+i} style={{width:displayWidth,borderWidth:1,borderColor:p.border,backgroundColor:p.raised,minHeight:130,padding:7,gap:5}}>
          {card ? <>
            <Pressable accessibilityRole="button" accessibilityLabel={card.name} accessibilityState={{disabled:!!draft}} disabled={!!draft} onPress={()=>push(card.itemId?{type:'dish',store:card.store,itemId:card.itemId}:{type:'store',store:card.store})} style={{gap:4}}>
              <View style={{height:i===0?115:80,backgroundColor:p.input,alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
                {(card.photo||card.catalogPhoto)&&!failed.includes(card.id)?<Image source={card.photo?{uri:card.photo}:card.catalogPhoto!} accessibilityLabel={'Foto de '+card.name} style={{width:'100%',height:'100%'}} onError={()=>setFailed(prior=>[...prior,card.id])}/>:
                  <><KomaIcon name="empty-journal" color={p.textMuted} size={20}/><Copy kind="meta">Sem foto</Copy></>}
              </View>
              <Copy kind="meta">{String(i+1).padStart(2,'0')}</Copy><Copy kind="label">{card.name}</Copy><Copy kind="meta">{card.subtitle}</Copy>
              {!!card.note&&<Copy kind="meta" numberOfLines={2} style={{fontStyle:'italic'}}>{card.note}</Copy>}
            </Pressable>
            {draft ? <View style={{flexDirection:'row',justifyContent:'space-between'}}>
              <Pressable style={design.touch} accessibilityRole="button" accessibilityLabel={'Mover '+card.name+' para cima'} disabled={i===0} accessibilityState={{disabled:i===0}} onPress={()=>reorder(card.id,ids[i-1])}><View style={{transform:[{rotate:"180deg"}]}}><KomaIcon name="chevron" size={20} color={i===0?p.textMuted:p.accentText}/></View></Pressable>
              <Pressable style={design.touch} accessibilityRole="button" accessibilityLabel={'Mover '+card.name+' para baixo'} disabled={i===ordered.length-1} accessibilityState={{disabled:i===ordered.length-1}} onPress={()=>reorder(card.id,ids[i+1])}><KomaIcon name="chevron" size={20} color={i===ordered.length-1?p.textMuted:p.accentText}/></Pressable>
            </View>:<Pressable accessibilityRole="button" accessibilityLabel={'Remover '+card.name+' dos favoritos'} style={design.touch} onPress={()=>favorite(card.store.id,card.itemId)}><KomaIcon name="star" color={p.accentText} size={20}/></Pressable>}
          </>:<View style={{alignItems:'center',justifyContent:'center',gap:6,flex:1,borderWidth:1,borderStyle:'dashed',borderColor:p.border,padding:10}}>
            <KomaIcon name="empty-journal" size={22} color={p.textMuted}/><Copy kind="head">{String(i+1).padStart(2,'0')}</Copy><Copy kind="meta" style={{textAlign:'center'}}>Escolha quando quiser</Copy>
          </View>}
        </View>;
      })}
    </View>
    {!!draft && <View style={design.wrap}><Action label="Cancelar" onPress={()=>setDraft(null)}/><Action label="Salvar ordem" primary onPress={save}/></View>}
  </View>;
}

export function FavoritePages() {
  const { identity, visibleCatalog } = useStudio();
  const stores = identity.favoriteStores.flatMap(id=>{
    const store=visibleCatalog.find(s=>s.id===id);if(!store)return [];
    return [{id,name:store.name,store,subtitle:store.city,...favoriteMemory(identity,id)}];
  });
  const dishes=identity.favoriteDishes.flatMap(id=>{
    const dish=getJournalDish(id);if(!dish||!visibleCatalog.some(s=>s.id===dish.restaurant.id))return [];
    return [{id,name:dish.item.name,store:dish.restaurant,subtitle:dish.restaurant.name,itemId:dish.item.id,catalogPhoto:dishPhotos[dish.item.imageUrl??''],...favoriteMemory(identity,dish.restaurant.id,dish.item.id)}];
  });
  return <>
    <Copy kind="meta">O que você já ama. Diferente dos lugares que ainda quer provar.</Copy>
    <FavoriteShelf name="Restaurantes favoritos" field="favoriteStores" cards={stores}/>
    <FavoriteShelf name="Pratos favoritos" field="favoriteDishes" cards={dishes}/>
  </>;
}

export function FlavorPage() {
  const {identity,p}=useStudio();
  const {axes,tagged,ready}=flavorAxes(identity);
  const point=(index:number,radius:number):[number,number]=>{
    const angle=index*Math.PI*2/axes.length-Math.PI/2;
    return [135+Math.cos(angle)*radius,116+Math.sin(angle)*radius];
  };
  const ring=(ratio:number)=>axes.map((_,i)=>point(i,78*ratio).join(',')).join(' ');
  return <View style={{borderWidth:1,borderColor:p.border,backgroundColor:p.raised,padding:14,gap:9}}>
    <Copy kind="kicker">Do seu Diário</Copy>
    <Copy kind="head">{ready?'Sua paleta':'Sua primeira página de sabores'}</Copy>
    {!ready ? <>
      <Copy>{tagged ? tagged+(tagged===1?' registro com sabores':' registros com sabores')+' · mínimo de 3 para desenhar sua paleta.':'Ainda não há sabores marcados. O desenho nasce das suas escolhas.'}</Copy>
      {axes.map(axis=><View key={axis.name} style={{borderBottomWidth:1,borderColor:p.border,paddingVertical:5}}><Copy kind="meta">{axis.name}</Copy></View>)}
    </>:<>
      <Copy>{tagged} registros com sabores · contagem, não avaliação.</Copy>
      <Svg width="100%" height={230} viewBox="0 0 270 232" accessible accessibilityLabel="Frequência dos sabores nos registros marcados">
        {[.25,.5,.75,1].map(ratio=><Polygon key={ratio} points={ring(ratio)} fill="none" stroke={p.border}/>)}
        {axes.map((axis,i)=>{const [x,y]=point(i,78),[lx,ly]=point(i,96);return <G key={axis.name}>
          <Line x1={135} y1={116} x2={x} y2={y} stroke={p.border}/><SvgText x={lx} y={ly+4} textAnchor="middle" fontSize={11} fill={p.textPrimary}>{axis.name}</SvgText>
        </G>;})}
        <Polygon points={axes.map((axis,i)=>point(i,78*axis.count/tagged).join(',')).join(' ')} fill={p.accentText} fillOpacity={.15} stroke={p.accentText} strokeWidth={2}/>
        {axes.map((axis,i)=>{const [x,y]=point(i,78*axis.count/tagged);return <Circle key={axis.name} cx={x} cy={y} r={3} fill={p.accentText}/>;})}
      </Svg>
      {axes.map(axis=><View key={axis.name} style={[design.line,{justifyContent:'space-between',borderBottomWidth:1,borderColor:p.border,paddingBottom:4}]}><Copy>{axis.name}</Copy><Copy kind="label">{axis.count} de {tagged}</Copy></View>)}
      <Copy kind="meta">Um registro pode ter vários sabores. O desenho não prevê seu gosto nem mede afinidade com restaurantes.</Copy>
    </>}
  </View>;
}

export function AlbumChapters({ entries }: { entries: JournalEntry[] }) {
  const { identity,p }=useStudio();
  const chapters=memoryChapters(entries);
  if(!chapters.length)return <View style={{padding:20,borderWidth:1,borderColor:p.border,gap:10,alignItems:'center',backgroundColor:p.raised}}>
    <KomaIcon name="empty-journal" size={42} color={p.accentText}/><Copy kind="kicker">Seu álbum · à espera</Copy><Copy kind="head" style={{textAlign:'center'}}>A primeira página ainda está em branco</Copy><Copy style={{textAlign:'center'}}>Uma experiência registrada já abre o primeiro capítulo.</Copy>
  </View>;
  return <View style={design.group}>{chapters.map(chapter=><View key={chapter.key} style={design.group}>
    <View style={[design.line,{justifyContent:'space-between',borderBottomWidth:2,borderColor:p.border}]}><Copy kind="head" style={{textTransform:'capitalize'}}>{chapter.month}</Copy><Copy kind="meta">{chapter.records.length} {chapter.records.length===1?'memória':'memórias'}</Copy></View>
    {chapter.records.map(({entry,place})=><View key={entry.id} style={{flexDirection:'row',gap:10,borderBottomWidth:1,borderColor:p.border,paddingVertical:8}}>
      <Copy kind="head" color={p.accentText}>{entry.date.slice(-2)}</Copy><View style={{flex:1,gap:4}}>
        <Copy kind="label">{entry.dishName||place}</Copy>{!!entry.dishName&&<Copy kind="meta">{place}</Copy>}
        {!!entry.note&&<Copy style={{fontStyle:'italic'}}>{entry.note}</Copy>}
        {identity.details[entry.id]?.repeat&&<Copy kind="meta">Repetiria</Copy>}
      </View>
    </View>)}
  </View>)}</View>;
}
