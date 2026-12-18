import { useCallback, useEffect, useState } from 'react';
import { AppState, Image, Pressable, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { discoveryFeed, type DiscoveryReel } from '@koma-b2c/domain/discovery-feed';
import { buildPrototypeClubHome, CLUB_HOME_COPY } from '@koma-b2c/domain/prototype-club-home';
import { getExploreResults, getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { HOME_CONTEXT_RULES, homeDiscover } from '@koma-b2c/domain/prototype-home-discovery';
import { HOME_FILTERS, matchesHomeFilters, toggleHomeFilter, type HomeFilter } from '@koma-b2c/domain/prototype-home-filters';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { KOMI_EDITORIAL_TOKENS as inks } from '@koma-b2c/design-tokens/komi-consumer';
import { LOCAL_CITIES, usePrototype } from '../PrototypeContext';
import { formatLocalMoney, NativeDishRow } from '../components/NativeLocalMenu';
import { NativeKomiSearchField } from '../components/NativeKomiSearchField';
import { Impressao } from './impressao';
import { TableInvite } from './table';
import { KomaIcon } from '../components/KomaIcon';
import { catalog, useStudio } from './context';
import { clips } from './media';
import { Action, Copy, design, Details, LineLink, Page, StoreRow } from './ui';

const mascot = require('../../../web/public/brand/entry-v2/face.png');

export function CityPicker() {
  const { city, setCity } = usePrototype();
  const { back } = useStudio();
  return <>
    <Copy kind="title">Onde explorar?</Copy>
    <Copy kind="meta">Altera o Guia e a vitrine. O endereço da sacola continua o mesmo.</Copy>
    {LOCAL_CITIES.map(value => <Action icon="pin" key={value} selected={city === value} label={value}
      onPress={() => { setCity(value); back(); }} />)}
  </>;
}

export function Welcome() {
  const { commit, navigate, explore, push, prefs } = useStudio();
  return <>
    <View style={[design.block, { backgroundColor: inks.ink }]}>
      <Image source={mascot} resizeMode="contain" style={{ width: 162, height: 82 }} />
      <Copy kind="title" color={inks.paper}>Um caderno só seu.</Copy>
      <Copy color={inks.paper}>Guarde onde quer ir. Anote o que vale repetir.</Copy>
    </View>
    <Copy>Sem conta. Use dados fictícios. O Diário fica neste aparelho.</Copy>
    <Action label="Explorar vídeos" icon="explore" primary onPress={() => { if (commit({ onboarded: true })) explore('Para você'); }} />
    <Action label={prefs.name ? 'Editar perfil local' : 'Criar perfil local'} onPress={() => push({ type: 'profile' })} />
    <Action label="Continuar no início" onPress={() => { if (commit({ onboarded: true })) navigate('/'); }} />
  </>;
}

function Featured({ reel, label }: { reel: DiscoveryReel; label: string }) {
  const { explore } = useStudio();
  return <Pressable accessibilityRole="button" accessibilityLabel={'Ver vídeo de demonstração · ' + reel.title}
    onPress={() => explore('Para você', reel.id)}
    style={({ pressed }) => [{ flexDirection: 'row', overflow: 'hidden', backgroundColor: inks.ink, opacity: pressed ? .8 : 1,
      borderTopLeftRadius: 22, borderBottomLeftRadius: 5, borderBottomRightRadius: 22, borderTopRightRadius: 5 }]}>
    <View style={{ flex: 1, padding: 15, gap: 7, justifyContent: 'center' }}>
      <Copy kind="kicker" color={inks.mint}>{label}</Copy>
      <Copy kind="head" color={inks.paper}>{reel.title}</Copy>
      <View style={design.line}>
        <Copy kind="label" color={inks.paper}>Ver vídeo</Copy>
        <KomaIcon name="arrow" size={17} color={inks.mint} />
      </View>
    </View>
    <Image source={clips[reel.id].poster} resizeMode="cover" style={{ width: '40%', minHeight: 144 }} />
  </Pressable>;
}

export function Home() {
  const { stores, prefs, p, theme, push, explore, identity } = useStudio();
  const { city, savedIds } = usePrototype();
  const [query, setQuery] = useState('');
  const [open, toggle] = useState(false);
  const [filters, setFilters] = useState<HomeFilter[]>([]);
  const [minute, setMinute] = useState(() => localEditorialMinute(new Date()));
  useEffect(() => { setQuery(''); setFilters([]); toggle(false); }, [city]);
  useFocusEffect(useCallback(() => {
    const refresh = () => setMinute(localEditorialMinute(new Date()));
    refresh();
    const listener = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
    return () => listener.remove();
  }, [city]));
  const period = HOME_CONTEXT_RULES.periods.find(value => minute !== null && minute >= value.start && minute < value.end);
  const focused = !!query.trim() || !!filters.length;
  const eligible = stores.filter(store => matchesHomeFilters(store, filters));
  const { dishes, matches } = getExploreResults(eligible, { query, collection: 'todas', occasion: null, savedIds, visitedIds: [] });
  const active = matches.filter(store => getStoreStatus(store) === 'pedidos');
  const partners = [...active, ...matches.filter(store => getStoreStatus(store) === 'fechada')];
  const signals = homeDiscover(stores, { city, preferences: [], saved: savedIds, minute, exclude: partners.map(s => s.id) });
  const reels = discoveryFeed(catalog, city, prefs.discovery.blocked);
  const nearby = reels.filter(reel => stores.some(store => store.id === reel.restaurantId));
  const contextual = nearby.find(reel => {
    const store = catalog.find(s => s.id === reel.restaurantId);
    return store && period?.categories.some(item => store.category === item);
  });
  const feature = contextual ?? nearby.find(reel => savedIds.includes(reel.restaurantId)) ?? nearby[0] ?? reels[0];
  const label = contextual ? period!.title : !nearby.length ? 'Do Vale' : 'Cozinha em cena';
  const coverage = stores.some(store => store.isPartner);
  const available = HOME_FILTERS.filter(filter => stores.some(store => matchesHomeFilters(store, [filter.id])));
  const filterLabel = filters.length ? available.filter(f => filters.includes(f.id)).map(f => f.label).join(' · ') : 'Filtros';
  return <Page home register={!coverage}>
    {!focused && <View style={[design.line, { borderColor: p.textPrimary, borderTopWidth: 2, paddingTop: 8 }]}>
      <View style={{ gap: 5, flex: 1 }}>
        <Copy kind="kicker">{prefs.name ? 'Oi, ' + prefs.name : 'Vale do Jaguaribe'}</Copy>
        <Copy kind="title">Caderno de sabores</Copy>
      </View>
      <Impressao size={116} motif={period?.categories.some(c => c === 'Cafeteria') ? 'cafe' : 'cuia'} />
    </View>}
    {!!stores.length && <View style={design.line}>
      <View style={{ flex: 1 }}>
        <NativeKomiSearchField theme={theme} value={query} onChange={setQuery} label="Buscar prato ou restaurante" placeholder="Prato ou lugar" />
      </View>
      {!!available.length && <Pressable accessibilityRole="button" accessibilityLabel="Filtros do início"
        accessibilityState={{ expanded: open, selected: !!filters.length }} onPress={() => toggle(!open)}
        style={[design.touch, design.line, { maxWidth: '42%' }]}>
        <Copy kind="label" color={p.accentText}>{filterLabel}</Copy>
        <KomaIcon name={open ? 'minus' : 'plus'} size={16} color={p.accentText} />
      </Pressable>}
    </View>}
    {open && <View style={design.wrap}>
      {available.map(({ id, label }) =>
        <Action label={label} key={id} selected={filters.includes(id)} onPress={() => setFilters(toggleHomeFilter(filters, id))} />)}
    </View>}
    {!coverage && !focused && <View style={{ gap: 5 }}>
      <Copy kind="head">Ainda sem parceiros em {city}</Copy>
      <Copy kind="meta">O Diário aceita qualquer lugar, até a sua cozinha.</Copy>
      <LineLink label="Conhecer outra cidade" icon="pin" onPress={() => push({ type: 'city' })} />
    </View>}
    {!focused && feature && <Featured reel={feature} label={label} />}
    {!focused && <TableInvite />}
    {!!stores.length && <>
      <View style={{ gap: 5 }}>
        <View style={design.line}>
          <Copy kind="head" style={{ flex: 1 }}>{focused ? 'Resultados' : active.length ? 'À mesa' : 'Lugares'}</Copy>
          <Pressable accessibilityRole="button" accessibilityLabel="Guia local" onPress={() => explore('Guia')} style={[design.line, design.touch]}>
            <Copy kind="label" color={p.accentText}>Guia local</Copy>
            <KomaIcon name="arrow" size={17} color={p.accentText} />
          </Pressable>
        </View>
        {(focused || !partners.length ? matches : partners).map(store => <StoreRow key={store.id} store={store} />)}
        {!!dishes.length && <Copy kind="head">Pratos</Copy>}
        {dishes.map(({ item, restaurant, notice }) => <NativeDishRow key={restaurant.id + item.id} item={item} theme={theme}
          restaurantName={restaurant.name} availabilityNotice={notice ?? undefined}
          onPress={() => push({ type: 'dish', store: restaurant, itemId: item.id })} />)}
        {!matches.length && <>
          <Copy live>Nada encontrado em {city}.</Copy>
          <Action label="Limpar busca e filtros" onPress={() => { setQuery(''); setFilters([]); }} />
        </>}
      </View>
      {!focused && signals && !!partners.length && <View style={design.group}>
        <Copy kind="head">{signals.title}</Copy>
        {signals.items.map(({ store }) => <StoreRow key={store.id} store={store} />)}
      </View>}
    </>}
    {!focused && <View style={design.group}>
      {!prefs.onboarded ? <LineLink label="Conhecer o KÔMI" onPress={() => push({ type: 'welcome' })} />
        : savedIds.length > 0 ? <LineLink icon="bookmark" label={'Quero Provar (' + savedIds.length + ')'} onPress={() => push({ type: 'saved' })} />
        : identity.entries.length > 0 && <LineLink label="Rever meu passaporte" onPress={() => push({ type: 'passport' })} />}
    </View>}
  </Page>;
}

export function Club() {
  const { push, explore, p } = useStudio();
  const { city } = usePrototype();
  const club = buildPrototypeClubHome(city, catalog);
  const uncovered = club.state === 'uncovered';
  return <Page>
    <View style={{ borderColor: p.textPrimary, borderWidth: 2, padding: 5 }}>
      <View style={{ alignItems: 'center', borderColor: p.textPrimary, borderWidth: 1, padding: 16, gap: 8 }}>
        <Copy kind="kicker">{CLUB_HOME_COPY[club.state].label}</Copy>
        <Copy kind="title" style={{ textAlign: 'center' }}>Clube KÔMI</Copy>
        <Impressao motif="cafe" size={186} />
        <View style={{ width: '100%', borderStyle: 'dashed', borderColor: p.textMuted, borderWidth: .6, marginVertical: 8 }} />
        <Copy kind="label" style={{ textAlign: 'center' }}>{uncovered ? 'Sem cobertura em ' + city + '.' : 'Assinaturas indisponíveis.'}</Copy>
      </View>
    </View>
    <Details label="Ver condições previstas" icon="club-pass">
      <Copy kind="meta">Referência, sem contratação</Copy>
      <Copy kind="head">{formatLocalMoney(KOMA_CLUBE_PLANS.monthlyCents)} / mês</Copy>
      <Copy kind="label">{formatLocalMoney(KOMA_CLUBE_PLANS.annualCents)} / ano</Copy>
      <Copy>{KOMA_CLUBE_PLANS.discountNote}. A abertura depende de cobertura local e validação da cobrança recorrente.</Copy>
      <Copy kind="meta">Só resgates confirmados contam como economia. Nenhum registrado.</Copy>
    </Details>
    {uncovered ? <Action label="Consultar outra cidade" primary icon="pin" onPress={() => push({ type: 'city' })} />
      : <Action label="Explorar o Guia" primary icon="explore" onPress={() => explore('Guia')} />}
  </Page>;
}
