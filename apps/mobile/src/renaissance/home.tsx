import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Image, Platform, Pressable, ScrollView, View, type LayoutRectangle } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { KOMA_CLUBE_PLANS } from '@koma-b2c/domain';
import { nextExperience } from '@koma-b2c/domain/next-experience';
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
  const { p, theme, push, explore, guideStudy, visibleCatalog, navigate, identity } = useStudio();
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
  const home = restaurantHome(visibleCatalog, { city, minute, query, category, saved: savedIds, completed, partnersOnly: !guideStudy });
  const categoryLabel = home.categories.find(item=>item.id===category)?.label ?? category;
  const reduced = useReducedMotion();
  const [posterHeight,setPosterHeight]=useState(0);
  const clipHeight=useSharedValue(0);
  useEffect(()=>{
    if(guideStudy||!posterHeight)return;
    const target=home.emptyFiltered?0:posterHeight;
    clipHeight.value=reduced?target:withTiming(target,{duration:180,easing:Easing.bezier(.2,.8,.2,1)});
  },[guideStudy,home.emptyFiltered,posterHeight,reduced,clipHeight]);
  const posterFold=useAnimatedStyle(()=>({height:posterHeight?clipHeight.value:undefined}));

  const next = !home.filtered ? nextExperience(visibleCatalog,city,savedIds,identity,true) : null;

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
        {!guideStudy && <Action label="Abrir meu Diário" icon="journal" onPress={()=>navigate('/registrar')}/>}
      </View>
    </View>
    {!guideStudy && <View style={{borderTopWidth:1,borderColor:palette.line,paddingTop:14,alignItems:'center',gap:3}}>
      <Copy kind="kicker">Caderno de sabores</Copy><Copy kind="label">{city}</Copy>
    </View>}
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
      {!guideStudy && home.filtered && <View accessibilityLabel="Filtros aplicados" style={[design.wrap,{gap:6}]}>
        {!!query.trim() && <FilterChip label={'Busca: '+query.trim()} accessibilityLabel={'Remover busca '+query.trim()} onPress={()=>setQuery('')}/>}
        {!!category && <FilterChip label={categoryLabel} accessibilityLabel={'Remover categoria '+categoryLabel} onPress={()=>setCategory('')}/>}
      </View>}
    </View>
    {guideStudy ? <RestaurantPosters campaigns={campaigns}
      visible={visible} paused={focused || scrolling}
      onLayout={layout => { viewport.current.poster = layout; measure(); }} /> :
      <Animated.View accessibilityElementsHidden={home.emptyFiltered}
        importantForAccessibility={home.emptyFiltered?'no-hide-descendants':'auto'}
        pointerEvents={home.emptyFiltered?'none':'auto'}
        style={[{overflow:'hidden'},reduced?{height:home.emptyFiltered?0:undefined}:posterFold]}
        onLayout={event=>{viewport.current.poster=event.nativeEvent.layout;measure()}}>
        <RestaurantPosters campaigns={campaigns}
          visible={visible && !home.emptyFiltered} paused={home.emptyFiltered || focused || scrolling}
          onLayout={layout=>{if(!posterHeight && !home.emptyFiltered)clipHeight.value=layout.height;setPosterHeight(layout.height)}}/>
      </Animated.View>}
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
    {!home.sections.length && (guideStudy ? <>
      <Copy live>{category && !query ? 'Sem restaurantes desta categoria aqui.' : 'Nenhum restaurante encontrado em ' + city + '.'}</Copy>
      <Action label="Limpar busca e filtros" onPress={() => { setQuery(''); setCategory(''); }} />
      <Action label="Ver Guia" icon="explore" onPress={() => explore('Guia')} />
    </> : <View testID="home-no-results" style={{gap:8}}>
      <View style={{flexDirection:'row',alignItems:'flex-start',gap:10,borderTopWidth:1,borderBottomWidth:1,borderColor:palette.line,paddingVertical:12}}>
        <MarmitinhaArt testID="search-empty-mascot" scale={1.3}/>
        <View style={{flex:1,minWidth:0,gap:4}}>
          <Copy kind="kicker">Outra possibilidade</Copy>
          <Copy kind="head" live>{category && !query?'Sem restaurantes desta categoria aqui':'Nenhum restaurante encontrado'}</Copy>
          <Copy kind="meta">{home.recoveryStores.length?'Que tal outra casa nesta cidade?':'Você pode ajustar a busca ou conhecer outra cidade.'}</Copy>
        </View>
      </View>
      <Action label="Limpar busca e filtros" onPress={()=>{setQuery('');setCategory('')}}/>
      {home.recoveryStores.length>0?<View testID="home-recovery-places" style={{gap:2,paddingTop:6}}>
        <Copy kind="head" style={{fontSize:21}}>Outras casas aceitando pedidos</Copy>
        <Copy kind="meta">Fora da sua busca · {city}</Copy>
        {home.recoveryStores.map(store=><StoreRow key={store.id} store={store} homeVisual="venue"/>)}
      </View>:<Action label="Trocar de cidade" icon="pin" onPress={()=>push({type:'city'})}/>}
    </View>)}
    {!home.filtered && (savedIds.length
      ? <LineLink icon="bookmark" label={'Quero Provar (' + savedIds.length + ')'} onPress={() => push({ type: 'saved' })} />
      : guideStudy && <LineLink icon="explore" label="Roteiros e coleções" onPress={() => explore('Coleções')} />)}
    {next && <View style={{borderTopWidth:1,borderBottomWidth:1,borderColor:palette.line,paddingVertical:10}}>
      <Copy kind="kicker">Próxima experiência</Copy>
      <LineLink label={next.store.name} hint={next.source==='Quero Provar'?'Você guardou em Quero Provar':'Você marcou Repetiria no Diário'}
        icon={next.source==='Quero Provar'?'bookmark':'journal'}
        accessibilityLabel={'Próxima experiência: '+next.store.name} onPress={()=>push({type:'store',store:next.store})}/>
    </View>}
    {!guideStudy && <View style={{borderTopWidth:1,borderColor:palette.line,paddingTop:14,alignItems:'center',gap:3}}>
      <Copy kind="kicker">Caderno de sabores</Copy><Copy kind="label">{city}</Copy>
    </View>}
  </ScrollView>;
}

function FilterChip({label,accessibilityLabel,onPress}:{label:string;accessibilityLabel:string;onPress:()=>void}) {
  const {p}=useStudio();
  const [focused,setFocused]=useState(false);
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
    onPress={onPress} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
    style={({pressed})=>({minHeight:44,maxWidth:'100%',flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:10,borderRadius:8,borderWidth:focused?2:1,borderColor:focused?p.accentText:p.border,backgroundColor:p.raised,opacity:pressed?.75:1})}>
    <Copy kind="meta" style={{flexShrink:1}}>{label}</Copy><KomaIcon name="close" size={16} color={p.textPrimary}/>
  </Pressable>;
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
  const { push, explore, p, guideStudy, visibleCatalog, navigate, identity } = useStudio();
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
