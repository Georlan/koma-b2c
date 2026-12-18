import { useCallback, useRef, useState } from 'react';
import { AppState, Image, Pressable, ScrollView, View, type LayoutRectangle } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { restaurantHome } from '@koma-b2c/domain/restaurant-home';
import { renaissanceHomeCampaigns } from '@koma-b2c/domain/renaissance-home-campaigns';
import { RENAISSANCE_CUISINE_ART } from '@koma-b2c/design-tokens/renaissance-cuisines';
import { buildPrototypeClubHome, CLUB_HOME_COPY } from '@koma-b2c/domain/prototype-club-home';
import { HOME_FILTERS, matchesHomeFilters, toggleHomeFilter, type HomeFilter } from '@koma-b2c/domain/prototype-home-filters';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { KOMI_EDITORIAL_TOKENS as inks } from '@koma-b2c/design-tokens/komi-consumer';
import { LOCAL_CITIES, usePrototype } from '../PrototypeContext';
import { formatLocalMoney } from '../components/NativeLocalMenu';
import { NativeKomiSearchField } from '../components/NativeKomiSearchField';
import { Impressao } from './impressao';
import { RestaurantPosters } from './restaurant-posters';
import { KomaIcon } from '../components/KomaIcon';
import { catalog, useStudio } from './context';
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

export function Home() {
  const { city } = usePrototype();
  return <Page home scroll={false}><CityHome key={city} /></Page>;
}

function CityHome() {
  const { stores, p, theme, fonts, push, explore } = useStudio();
  const { city, savedIds, simulations } = usePrototype();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [open, toggle] = useState(false);
  const [filters, setFilters] = useState<HomeFilter[]>([]);
  const [minute, setMinute] = useState(() => localEditorialMinute(new Date()));
  useFocusEffect(useCallback(() => {
    const refresh = () => setMinute(localEditorialMinute(new Date()));
    refresh();
    const tick = setInterval(refresh, 60_000);
    const listener = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
    return () => { clearInterval(tick); listener.remove(); };
  }, []));

  const completed = simulations.history?.filter(item => item.phase === 'complete').map(item => item.restaurantId);
  const campaigns = renaissanceHomeCampaigns(catalog, city);
  const home = restaurantHome(catalog, { city, minute, query, category, saved: savedIds, completed });
  const available = HOME_FILTERS.filter(filter => home.canOrder && stores.some(s => matchesHomeFilters(s, [filter.id])));
  const sections = filters.length ? home.sections.map(section => ({
    ...section, stores: section.stores.filter(store => matchesHomeFilters(store, filters)),
  })).filter(section => section.stores.length) : home.sections;

  // Coordinates are relative to this scroll view, independent of the header and dock.
  const viewport = useRef({ top: 0, height: 0, stickyHeight: 0, poster: null as LayoutRectangle | null });
  const [visible, setVisible] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [focused, setFocused] = useState(false);
  function measure() {
    const { top, height, stickyHeight, poster } = viewport.current;
    // The fixed controls can cover the banner while it scrolls underneath.
    const visibleTop = top + stickyHeight;
    setVisible(!!poster && poster.height > 0 && height > 0 &&
      Math.min(top + height, poster.y + poster.height) - Math.max(visibleTop, poster.y) >= poster.height / 2);
  }
  if (!home.hasCatalog) return <ScrollView contentContainerStyle={design.scroll}>
    <Image source={mascot} resizeMode="contain" accessible={false} style={{ width: 116, height: 64 }} />
    <Copy kind="head">Ainda não há restaurantes em {city}.</Copy>
    <Action label="Trocar de cidade" primary icon="pin" onPress={() => push({ type: 'city' })} />
    <Action label="Explorar o Guia" icon="explore" onPress={() => explore('Guia')} />
  </ScrollView>;

  return <ScrollView testID="restaurant-list" stickyHeaderIndices={[0]} removeClippedSubviews={false}
    keyboardShouldPersistTaps="handled" contentContainerStyle={[design.scroll, { gap: 10 }]}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    onTouchStart={() => setInteracting(true)} onTouchEnd={() => setInteracting(false)} onTouchCancel={() => setInteracting(false)}
    onScrollBeginDrag={() => setInteracting(true)} onScrollEndDrag={() => setInteracting(false)}
    onMomentumScrollBegin={() => setInteracting(true)} onMomentumScrollEnd={() => setInteracting(false)}
    onLayout={event => { viewport.current.height = event.nativeEvent.layout.height; measure(); }}
    onScroll={event => { viewport.current.top = event.nativeEvent.contentOffset.y; measure(); }} scrollEventThrottle={64}>
    <View testID="home-catalog-tools" style={{ backgroundColor: p.page, gap: 8, paddingBottom: 4 }}
      onLayout={event => { viewport.current.stickyHeight = event.nativeEvent.layout.height; measure(); }}>
      <View style={design.line}>
        <View style={{ flex: 1 }}>
          <NativeKomiSearchField theme={theme} value={query} onChange={setQuery}
            label="Buscar restaurante ou cozinha" placeholder="Restaurante ou cozinha" />
        </View>
        {!!available.length && <Pressable accessibilityRole="button" accessibilityLabel="Filtros do início"
          accessibilityState={{ expanded: open, selected: !!filters.length }} onPress={() => toggle(!open)}
          style={[design.touch, design.line, { maxWidth: '36%', backgroundColor: filters.length || open ? p.accentSoft : p.raised, borderRadius: 11 }]}>
          <Copy kind="label" color={p.accentText} style={{ paddingHorizontal: 8 }}>{filters.length ? 'Filtros · ' + filters.length : 'Filtros'}</Copy>
        </Pressable>}
      </View>
      {open && <View style={design.wrap}>
        {available.map(({ id, label }) =>
          <Action label={label} key={id} selected={filters.includes(id)} onPress={() => setFilters(toggleHomeFilter(filters, id))} />)}
      </View>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[design.strip, { gap: 12 }]} style={{ flexGrow: 0 }}>
        {[{id:'',label:'Todas',art:'all' as const}, ...home.categories].map(item=>{
          const art = RENAISSANCE_CUISINE_ART[item.art];
          const selected = item.id === category;
          return <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={item.label}
            accessibilityState={{ selected }} onPress={() => setCategory(selected ? '' : item.id)}
            style={({ pressed }) => [{ width: 72, minHeight: 72, alignItems: 'center', padding: 5, gap: 4,
              borderRadius: 13, backgroundColor: selected ? p.accentSoft : p.raised, opacity: pressed ? .8 : 1 }]}>
            <View style={{ width: 44, height: 42, borderRadius: 14, backgroundColor: theme === 'dark' || selected ? 'transparent' : art.paper,
              alignItems: 'center', justifyContent: 'center' }}>
              <KomaIcon name={art.icon} size={29} color={theme === 'dark' || selected ? p.accentText : art.ink} treatment="outline"/>
            </View>
            <Copy kind="label" color={selected ? p.accentText : p.textPrimary}
              style={{ fontFamily: fonts ? art.type === 'serif' ? 'FrauncesBold' : 'InterBold' : undefined,
                fontSize: art.type === 'serif' ? 12 : 11, lineHeight: 15, letterSpacing: art.spacing, textAlign: 'center' }}>
              {item.label}
            </Copy>
          </Pressable>;
        })}
      </ScrollView>
    </View>
    <RestaurantPosters campaigns={campaigns}
      visible={visible && !focused && !interacting && !open}
      onLayout={layout => { viewport.current.poster = layout; measure(); }} />
    {!home.canOrder && <Copy kind="meta">Guia informativo · Sem pedidos disponíveis agora.</Copy>}
    {sections.map(({ title, stores: list, editorial }, index) => {
      const guideOnly = editorial || list.every(store => getStoreStatus(store) === 'guia');
      return <View key={title} style={guideOnly && { backgroundColor: p.panel, marginHorizontal: -6,
        paddingHorizontal: 6, borderRadius: 12 }}>
        <View style={design.line}>
          <Copy kind="head" style={{ flex: 1 }}>{title}</Copy>
          {!index && <Pressable accessibilityRole="button" accessibilityLabel="Guia local" onPress={() => explore('Guia')}
            style={[design.line, design.touch]}>
            <Copy kind="label" color={p.accentText}>Ver Guia</Copy>
            <KomaIcon name="arrow" size={17} color={p.accentText} />
          </Pressable>}
        </View>
        {list.map(store => <StoreRow key={store.id} store={store} compact={false} />)}
      </View>;
    })}
    {!sections.length && <>
      <Copy live>{category && !query ? 'Sem restaurantes desta categoria aqui.' : 'Nenhum restaurante encontrado em ' + city + '.'}</Copy>
      <Action label="Limpar busca e filtros" onPress={() => { setQuery(''); setCategory(''); setFilters([]); toggle(false); }} />
      <Action label="Ver Guia" icon="explore" onPress={() => explore('Guia')} />
    </>}
    {!home.filtered && !filters.length && (savedIds.length
      ? <LineLink icon="bookmark" label={'Quero Provar (' + savedIds.length + ')'} onPress={() => push({ type: 'saved' })} />
      : <LineLink icon="explore" label="Roteiros e coleções" onPress={() => explore('Coleções')} />)}
  </ScrollView>;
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
