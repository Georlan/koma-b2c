import { privateReviews } from '@koma-b2c/domain/consumer-profile';
import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { discoveryFeed } from '@koma-b2c/domain/discovery-feed';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { filterRestaurantMenu, menuCategories, restaurantCommercialInfo } from '@koma-b2c/domain/prototype-restaurant-menu';
import { formatVisitDate } from '@koma-b2c/domain/prototype-journal';
import { LOCAL_CITIES, usePrototype } from '../PrototypeContext';
import { DishForm, NativeDishRow } from '../components/NativeLocalMenu';
import { NativeKomiSearchField } from '../components/NativeKomiSearchField';
import { NativeRestaurantAvatar } from '../components/NativeRestaurantAvatar';
import { Action, Copy, design, LineLink, Mark, Rail } from './ui';
import { sharePublic, useStudio } from './context';
import { clips } from './media';

type Props = { store: PrototypeRestaurant };
export function Detail({ store, itemId }: Props & { itemId: string }) {
  const { theme, push, identity, favorite, close } = useStudio();
  const { addToCart, city, setCity } = usePrototype();
  const item = store.menu.find(dish => dish.id === itemId);
  const starred = identity.favoriteDishes.includes(store.id + '/' + itemId);
  if (!item) return <Copy>O prato saiu deste cardápio.</Copy>;
  const local = LOCAL_CITIES.find(value => value === store.city);
  const elsewhere = city !== 'Todas as cidades' && city !== store.city;
  return <>
    <View style={design.line}>
      <Copy kind="kicker" style={{ flex: 1 }}>{store.name} · {store.city}</Copy>
      <Mark icon="star" selected={starred} label={starred ? 'Remover prato dos favoritos' : 'Favoritar prato'}
        onPress={() => favorite(store.id, itemId)} />
    </View>
    {elsewhere && getHomeRestaurantRow(store).availability === 'pedidos' ? <>
      <Copy kind="title">{item.name}</Copy>
      {!!item.description && <Copy>{item.description}</Copy>}
      <Copy>Este prato está fora da cidade selecionada.</Copy>
      {local && <Action icon="pin" label={'Ver em ' + local} primary onPress={() => setCity(local)} />}
      <LineLink icon="journal" label="Registrar no diário" onPress={() => push({ type: 'register', store, itemId })} />
    </> : <DishForm theme={theme} restaurant={store} item={item}
      onRegister={() => push({ type: 'register', store, itemId })}
      onAdd={(configuration, quantity) => {
        // The existing cart may open the cross-store confirmation after the panel closes.
        close();
        requestAnimationFrame(() => addToCart(store, item, configuration, quantity));
      }} />}
  </>;
}

const tabs = ['Cardápio', 'Conteúdo', 'Avaliações', 'Sobre'] as const;
export function Restaurant({ store }: Props) {
  const { theme, identity, favorite, prefs, push, explore, p, savePlace } = useStudio();
  const { savedIds, city } = usePrototype();
  const [tab, setTab] = useState<typeof tabs[number]>('Cardápio');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [claim, setClaim] = useState(false);
  const saved = savedIds.includes(store.id);
  const starred = identity.favoriteStores.includes(store.id);
  const state = getHomeRestaurantRow(store);
  const outside = city !== 'Todas as cidades' && city !== store.city && state.availability === 'pedidos';
  const info = restaurantCommercialInfo(store);
  const reels = discoveryFeed([store], store.city, prefs.discovery.blocked);
  const reviews = privateReviews(identity, store.id);
  const menu = filterRestaurantMenu(store.menu, category, query);
  const categories = menuCategories(store.menu);
  return <>
    <View style={design.line}>
      <NativeRestaurantAvatar size={60} theme={theme} category={store.category} thumbnailUrl={state.thumbnailUrl} closed={state.availability === 'fechada'} />
      <View style={{ flex: 1 }}>
        <Copy kind="kicker">{store.isPartner ? 'Parceiro de demonstração' : 'Somente no Guia'}</Copy>
        <Copy kind="head">{store.name}</Copy>
        <Copy kind="meta">{store.neighborhood} · {store.city}</Copy>
      </View>
    </View>
    <View style={design.line}>
      <Copy kind="label" style={{ flex: 1 }} color={!outside && state.availability === 'pedidos' ? p.orderOpen : p.textSecondary}>
        {outside ? 'Pedidos em ' + store.city : [state.stateLabel, state.stateDetail].filter(Boolean).join(' · ')}
      </Copy>
      <Mark label={saved ? 'Salvo em Quero Provar' : 'Quero Provar'} icon="bookmark" selected={saved} onPress={() => savePlace(store.id)} />
      <Mark label={starred ? 'Favorito' : 'Favoritar'} icon="star" selected={starred} onPress={() => favorite(store.id)} />
    </View>
    <Rail>{tabs.map(item => <Pressable key={item} accessibilityLabel={item} accessibilityRole="button"
      accessibilityState={{ selected: tab === item }} onPress={() => setTab(item)}
      style={[design.touch, { paddingHorizontal: 4, borderBottomColor: tab === item ? p.accentText : p.border, borderBottomWidth: 2 }]}>
      <Copy kind="label" color={tab === item ? p.accentText : p.textMuted}>{item}</Copy>
    </Pressable>)}</Rail>
    {tab === 'Cardápio' && <>
      {!store.menu.length ? <Copy>Este lugar ainda não recebe pedidos pelo KÔMI.</Copy> : <>
        <NativeKomiSearchField theme={theme} variant="menu" value={query} onChange={setQuery} label="Buscar no cardápio" placeholder="Buscar no cardápio" />
        {categories.length > 1 && <Rail>{['Todas', ...categories].map(value =>
          <Action key={value} label={value} selected={category === value} onPress={() => setCategory(value)} />)}</Rail>}
        {menu.map(item => <NativeDishRow item={item} key={item.id} theme={theme} menuContext
          availabilityNotice={outside ? store.city : state.availability === 'pedidos' ? undefined : state.stateLabel}
          onPress={() => push({ type: 'dish', store, itemId: item.id })} />)}
        {!menu.length && <Action label="Limpar busca e filtros" onPress={() => { setQuery(''); setCategory('Todas'); }} />}
      </>}
    </>}
    {tab === 'Conteúdo' && <>
      {reels.map(reel => <Pressable key={reel.id} accessibilityRole="button" onPress={() => explore('Para você', reel.id)} style={design.line}>
        <Image source={clips[reel.id].poster} style={design.thumb} />
        <View style={{ flex: 1 }}>
          <Copy kind="label">{reel.title}</Copy>
          <Copy kind="meta">Ver vídeo · Ilustração autoral</Copy>
        </View>
      </Pressable>)}
      {!reels.length && <Copy>Nenhum vídeo disponível para este lugar.</Copy>}
    </>}
    {tab === 'Avaliações' && <>
      <Copy kind="head">{state.hasRating ? store.verifiedRating?.toLocaleString('pt-BR') + ' / 5' : 'Sem avaliações verificadas'}</Copy>
      {state.hasRating && <Copy kind="meta">{store.verifiedCount} avaliações verificadas do catálogo sintético.</Copy>}
      {reviews.map(entry => <View key={entry.id} style={design.group}>
        <Copy kind="label">{entry.rating}/5 · {formatVisitDate(entry.date)} · não verificada</Copy>
        <Copy kind="meta">Nota privada do Diário.</Copy>
      </View>)}
    </>}
    {tab === 'Sobre' && <>
      <Copy>{store.category} · {store.neighborhood}, {store.city}</Copy>
      {!!store.hoursLabel && <Copy>{store.hoursLabel}</Copy>}
      {store.isPartner && <Copy>{info.modalities.join(' · ')}</Copy>}
      <Action label="Compartilhar lugar" onPress={() => sharePublic(store.name + ' · ' + store.city)} />
      {!store.isPartner && <Action label="Este lugar é meu" selected={claim} onPress={() => setClaim(!claim)} />}
      {claim && <Copy>O cadastro dependerá de comprovação de vínculo com a empresa e revisão humana. Esta prévia não recebe documentos.</Copy>}
    </>}
  </>;
}
