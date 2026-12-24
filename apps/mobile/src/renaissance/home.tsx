import { useCallback, useRef, useState } from 'react';
import { AppState, Image, Platform, Pressable, ScrollView, View, type LayoutRectangle } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useReducedMotion } from 'react-native-reanimated';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { restaurantHome } from '@koma-b2c/domain/restaurant-home';
import { renaissanceHomeCampaigns } from '@koma-b2c/domain/renaissance-home-campaigns';
import { RENAISSANCE_HOME_INKS } from '@koma-b2c/design-tokens/renaissance';
import { RENAISSANCE_CUISINE_ART } from '@koma-b2c/design-tokens/renaissance-cuisines';
import { buildPrototypeClubHome, CLUB_HOME_COPY } from '@koma-b2c/domain/prototype-club-home';
import { localEditorialMinute } from '@koma-b2c/domain/prototype-home-editorial';
import { KOMI_EDITORIAL_TOKENS as inks } from '@koma-b2c/design-tokens/komi-consumer';
import { LOCAL_CITIES, usePrototype } from '../PrototypeContext';
import { formatLocalMoney } from '../components/NativeLocalMenu';
import { NativeKomiSearchField } from '../components/NativeKomiSearchField';
import { Impressao } from './impressao';
import { RestaurantPosters } from './restaurant-posters';
import { MarmitinhaArt } from './location-header';
import { KomaIcon } from '../components/KomaIcon';
import { useStudio } from './context';
import { Action, Copy, design, Details, LineLink, Page, StoreRow, TopBar } from './ui';

const mascot = require('../../../web/public/brand/entry-v2/face.png');

export function CityPicker() {
  const { city, setCity } = usePrototype();
  const { back,guideStudy } = useStudio();
  return <>
    <Copy kind="title">{guideStudy?'Onde explorar?':'Em qual cidade?'}</Copy>
    <Copy kind="meta">{guideStudy?'Altera o Guia e a vitrine.':'Altera os restaurantes da vitrine.'} O endereço da sacola continua o mesmo.</Copy>
    {LOCAL_CITIES.map(value => <Action icon="pin" key={value} selected={city === value} label={value}
      onPress={() => { setCity(value); back(); }} />)}
  </>;
}

export function Welcome() {
  const { commit, navigate, explore, push, prefs, guideStudy } = useStudio();
  return <>
    <View style={[design.block, { backgroundColor: inks.ink }]}>
      <Image source={mascot} resizeMode="contain" style={{ width: 162, height: 82 }} />
      <Copy kind="title" color={inks.paper}>Um caderno só seu.</Copy>
      <Copy color={inks.paper}>Guarde onde quer ir. Anote o que vale repetir.</Copy>
    </View>
    <Copy>Sem conta. Use dados fictícios. O Diário fica neste aparelho.</Copy>
    {guideStudy && <Action label="Explorar vídeos" icon="explore" primary onPress={() => { if (commit({ onboarded: true })) explore('Para você'); }} />}
    <Action label={prefs.name ? 'Editar perfil local' : 'Criar perfil local'} onPress={() => push({ type: 'profile' })} />
    <Action label="Continuar no início" primary={!guideStudy} onPress={() => { if (commit({ onboarded: true })) navigate('/'); }} />
  </>;
}

export function Home() {
  const { city } = usePrototype();
  return <Page hideTopBar scroll={false}><CityHome key={city} /></Page>;
}

function CityHome() {
  const { p, theme, push, explore, guideStudy, visibleCatalog } = useStudio();
  const palette = RENAISSANCE_HOME_INKS[theme];
  const { city, savedIds, simulations } = usePrototype();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  function chooseCuisine(id: string) {
    const next = id === category ? '' : id;
    if (next === category) return;
    setCategory(next);
    if (Platform.OS === 'android' || Platform.OS === 'ios') void Haptics.selectionAsync().catch(() => {});
  }
  const [minute, setMinute] = useState(() => localEditorialMinute(new Date()));
  useFocusEffect(useCallback(() => {
    const refresh = () => setMinute(localEditorialMinute(new Date()));
    refresh();
    const tick = setInterval(refresh, 60_000);
    const listener = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
    return () => { clearInterval(tick); listener.remove(); };
  }, []));

  const completed = simulations.history?.filter(item => item.phase === 'complete').map(item => item.restaurantId);
  const campaigns = renaissanceHomeCampaigns(visibleCatalog, city);
  const home = restaurantHome(visibleCatalog, { city, minute, query, category, saved: savedIds, completed });

  // Layout coordinates are relative to the same scrolling content.
  const viewport = useRef({ top: 0, height: 0, identityEnd: Infinity, tools: null as LayoutRectangle | null,
    poster: null as LayoutRectangle | null });
  const [identityVisible, setIdentityVisible] = useState(true);
  const [visible, setVisible] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [focused, setFocused] = useState(false);
  function measure() {
    const { top, height, identityEnd, tools, poster } = viewport.current;
    setIdentityVisible(top < identityEnd);
    const visibleTop = tools ? Math.max(top, tools.y) + tools.height : top;
    setVisible(!!poster && poster.height > 0 && height > 0 &&
      Math.min(top + height, poster.y + poster.height) - Math.max(visibleTop, poster.y) >= poster.height / 2);
  }
  if (!home.hasCatalog) return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[design.scroll, { paddingTop: 0 }]}>
    <View style={{ marginHorizontal: -13 }}><TopBar home /></View>
    <View style={{ alignItems: 'center', paddingVertical: 14, gap: 12 }}>
      <MarmitinhaArt testID="city-empty-mascot" scale={2} />
      <Copy kind="head" style={{ textAlign: 'center' }}>Ainda não há restaurantes em {city}.</Copy>
      <View style={[design.wrap, { justifyContent: 'center' }]}>
        <Action label="Trocar de cidade" primary icon="pin" onPress={() => push({ type: 'city' })} />
        {guideStudy && <Action label="Explorar o Guia" icon="explore" onPress={() => explore('Guia')} />}
      </View>
    </View>
  </ScrollView>;

  return <ScrollView testID="restaurant-list" stickyHeaderIndices={[1]} removeClippedSubviews={false}
    keyboardShouldPersistTaps="handled" contentContainerStyle={[design.scroll, { gap: 10, paddingTop: 0 }]}
    onScrollBeginDrag={() => setScrolling(true)} onScrollEndDrag={() => setScrolling(false)}
    onMomentumScrollBegin={() => setScrolling(true)} onMomentumScrollEnd={() => setScrolling(false)}
    onLayout={event => { viewport.current.height = event.nativeEvent.layout.height; measure(); }}
    onScroll={event => { viewport.current.top = event.nativeEvent.contentOffset.y; measure(); }} scrollEventThrottle={64}>
    <View testID="home-identity" style={{ marginHorizontal: -13 }}
      onLayout={event => { const { y, height } = event.nativeEvent.layout; viewport.current.identityEnd = y + height; measure(); }}>
      <TopBar home visible={identityVisible} />
    </View>
    <View testID="home-catalog-tools" style={{ backgroundColor: p.page, gap: 8, paddingVertical: 4 }}
      onLayout={event => { viewport.current.tools = event.nativeEvent.layout; measure(); }}>
      <NativeKomiSearchField theme={theme} value={query} onChange={setQuery}
        label="Buscar restaurante ou cozinha" placeholder="Restaurante ou cozinha" onFocusChange={setFocused}
        homeSurface={{ background: palette.search, muted: palette.muted, ink: p.textPrimary, line: palette.line }}
        mapAction={guideStudy ? () => explore('Mapa') : undefined} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[design.strip, { gap: 12 }]} style={{ flexGrow: 0 }}>
        {[{ id: '', label: 'Todas', art: 'all' as const }, ...home.categories].map(item =>
          <CuisineButton key={item.id} item={item} selected={item.id === category} onPress={() => chooseCuisine(item.id)} />)}
      </ScrollView>
    </View>
    <RestaurantPosters campaigns={campaigns}
      visible={visible} paused={focused || scrolling}
      onLayout={layout => { viewport.current.poster = layout; measure(); }} />
    {!home.canOrder && <Copy kind="meta">{guideStudy?'Guia informativo · Sem pedidos disponíveis agora.':'Sem pedidos disponíveis agora.'}</Copy>}
    {home.sections.map(({ title, stores: list, editorial }, index) => {
      return <View key={title}>
        <View style={design.line}>
          <Copy kind="head" style={{ flex: 1, fontSize: 27, lineHeight: 32, letterSpacing: -1.15 }}>{title}</Copy>
          {guideStudy && !index && <Pressable accessibilityRole="button" accessibilityLabel="Guia local" onPress={() => explore('Guia')}
            style={[design.line, design.touch]}>
            <Copy kind="label" color={p.accentText}>Ver Guia</Copy>
            <KomaIcon name="arrow" size={17} color={p.accentText} />
          </Pressable>}
        </View>
        {list.map(store => <StoreRow key={store.id} store={store} homeVisual={editorial ? 'editorial' : 'venue'} />)}
      </View>;
    })}
    {!home.sections.length && <>
      <Copy live>{category && !query ? 'Sem restaurantes desta categoria aqui.' : 'Nenhum restaurante encontrado em ' + city + '.'}</Copy>
      <Action label="Limpar busca e filtros" onPress={() => { setQuery(''); setCategory(''); }} />
      {guideStudy && <Action label="Ver Guia" icon="explore" onPress={() => explore('Guia')} />}
    </>}
    {!home.filtered && (savedIds.length
      ? <LineLink icon="bookmark" label={'Quero Provar (' + savedIds.length + ')'} onPress={() => push({ type: 'saved' })} />
      : guideStudy && <LineLink icon="explore" label="Roteiros e coleções" onPress={() => explore('Coleções')} />)}
  </ScrollView>;
}

function CuisineButton({ item, selected, onPress }: {
  item: { label: string; art: keyof typeof RENAISSANCE_CUISINE_ART }; selected: boolean; onPress: () => void;
}) {
  const { p, theme, fonts } = useStudio();
  const reduced = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const art = RENAISSANCE_CUISINE_ART[item.art];
  const palette = RENAISSANCE_HOME_INKS[theme];
  return <Pressable accessibilityRole="button" accessibilityLabel={item.label} accessibilityState={{ selected }}
    onPress={onPress} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    style={({ pressed }) => ({
      width: 72, minHeight: 72, alignItems: 'center', paddingTop: 4, paddingHorizontal: 2, paddingBottom: 4,
      gap: 3, borderRadius: 13, borderWidth: 1, borderBottomWidth: 3,
      borderColor: focused ? p.accentText : (selected || pressed ? palette.selected : palette.paper),
      borderBottomColor: focused ? p.accentText : selected ? palette.selectedRidge : palette.ridge,
      backgroundColor: selected || pressed ? palette.selected : palette.paper,
    })}>
    {({ pressed }) => <>
      <View pointerEvents="none" style={{ width: 44, height: 42, borderRadius: 14,
        backgroundColor: theme === 'dark' || selected ? 'transparent' : art.paper,
        alignItems: 'center', justifyContent: 'center',
        transform: !reduced && pressed ? [{ scale: .94 }] : undefined }}>
        <KomaIcon name={art.icon} size={29} color={theme === 'dark' || selected ? p.accentText : art.ink} treatment="outline" />
      </View>
      <Copy kind="label" color={selected ? p.accentText : p.textPrimary}
        style={{ fontFamily: fonts ? art.type === 'serif' ? 'FrauncesBold' : 'InterBold' : undefined,
          fontSize: art.type === 'serif' ? 12 : 11, lineHeight: 15, letterSpacing: art.spacing, textAlign: 'center' }}>
        {item.label}
      </Copy>
    </>}
  </Pressable>;
}

export function Club() {
  const { push, explore, p, guideStudy, visibleCatalog, navigate } = useStudio();
  const { city } = usePrototype();
  const club = buildPrototypeClubHome(city, visibleCatalog);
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
      : <Action label={guideStudy?'Explorar o Guia':'Ver restaurantes'} primary icon={guideStudy?'explore':'restaurant'} onPress={() => guideStudy?explore('Guia'):navigate('/')} />}
  </Page>;
}
