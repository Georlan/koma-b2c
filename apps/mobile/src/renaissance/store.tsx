import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { discoveryFeed } from '@koma-b2c/domain/discovery-feed';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';
import { filterRestaurantMenu, menuCategories, restaurantCommercialInfo } from '@koma-b2c/domain/prototype-restaurant-menu';
import { formatVisitDate } from '@koma-b2c/domain/prototype-journal';
import { usePrototype } from '../PrototypeContext';
import { DishForm, NativeDishRow } from '../components/NativeLocalMenu';
import { NativeKomiSearchField } from '../components/NativeKomiSearchField';
import { NativeRestaurantAvatar } from '../components/NativeRestaurantAvatar';
import { Action, Copy, design, Rail } from './ui';
import { sharePublic, useStudio } from './context';
import { clips } from './media';

type Props = { store: PrototypeRestaurant };
export function Detail({ store, itemId }: Props & { itemId: string }) {
  const { theme, push, identity, favorite, close } = useStudio();
  const { addToCart } = usePrototype();
  const item = store.menu.find(dish => dish.id === itemId);
  const starred = identity.favoriteDishes.includes(store.id + '/' + itemId);
  if (!item) return <Copy>O prato saiu deste cardápio.</Copy>;
  return <>
    <DishForm theme={theme} restaurant={store} item={item}
      onRegister={() => push({ type: 'register', store, itemId })}
      onAdd={(configuration, quantity) => {
        // The existing cart may open the cross-store confirmation after the panel closes.
        close();
        requestAnimationFrame(() => addToCart(store, item, configuration, quantity));
      }} />
    <Action icon="star" selected={starred} label={starred ? 'Remover prato dos favoritos' : 'Favoritar prato'} onPress={() => favorite(store.id, itemId)} />
  </>;
}

const tabs = ['Cardápio', 'Conteúdo', 'Avaliações', 'Sobre'] as const;
export function Restaurant({ store }: Props) {
  const { theme, identity, favorite, prefs, push, explore, p } = useStudio();
  const { savedIds, toggleSaved } = usePrototype();
  const [tab, setTab] = useState<typeof tabs[number]>('Cardápio');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todas');
  const [claim, setClaim] = useState(false);
  const saved = savedIds.includes(store.id);
  const starred = identity.favoriteStores.includes(store.id);
  const state = getHomeRestaurantRow(store);
  const info = restaurantCommercialInfo(store);
  const reels = discoveryFeed([store], store.city, prefs.discovery.blocked);
  const reviews = identity.entries.filter(e => e.restaurantId === store.id && e.rating !== null);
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
    <Copy kind="label" color={state.availability === 'pedidos' ? p.orderOpen : p.textSecondary}>
      {state.stateLabel}{state.stateDetail && ' · ' + state.stateDetail}
    </Copy>
    <Rail>{tabs.map(item => <Action key={item} label={item} selected={tab === item} onPress={() => setTab(item)} />)}</Rail>
    {tab === 'Cardápio' && <>
      {!store.menu.length ? <Copy>Sem cardápio para pedidos pelo KÔMI. Você pode guardar o local ou registrar uma visita.</Copy> : <>
        <NativeKomiSearchField theme={theme} variant="menu" value={query} onChange={setQuery} label="Buscar no cardápio" placeholder="Buscar no cardápio" />
        {!!categories.length && <Rail>{['Todas', ...categories].map(value =>
          <Action key={value} label={value} selected={category === value} onPress={() => setCategory(value)} />)}</Rail>}
        {menu.map(item => <NativeDishRow item={item} key={item.id} theme={theme} menuContext
          availabilityNotice={state.availability === 'pedidos' ? undefined : state.stateLabel}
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
        <Copy kind="meta">Sua nota privada. Visível apenas no Diário e nesta prévia.</Copy>
      </View>)}
    </>}
    {tab === 'Sobre' && <>
      <Copy>{store.category} · {store.neighborhood}, {store.city}</Copy>
      <Copy>{store.hoursLabel}</Copy>
      {store.isPartner && <Copy>{info.modalities.join(' · ')}</Copy>}
      <Action label="Compartilhar lugar" onPress={() => sharePublic(store.name + ' · ' + store.city)} />
      {!store.isPartner && <Action label="Este lugar é meu" selected={claim} onPress={() => setClaim(!claim)} />}
      {claim && <Copy>O cadastro dependerá de comprovação de vínculo com a empresa e revisão humana. Esta prévia não recebe documentos.</Copy>}
    </>}
    <View style={design.wrap}>
      <Action label={saved ? 'Salvo em Quero Provar' : 'Quero Provar'} icon="bookmark" selected={saved} onPress={() => toggleSaved(store.id)} />
      <Action label={starred ? 'Favorito' : 'Favoritar'} icon="star" selected={starred} onPress={() => favorite(store.id)} />
      <Action label="Registrar visita" icon="journal" onPress={() => push({ type: 'register', store })} />
    </View>
  </>;
}
