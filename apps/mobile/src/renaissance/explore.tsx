import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { DISCOVERY_CREATORS, discoveryMap, type DiscoveryReel } from '@koma-b2c/domain/discovery-feed';
import { REPORT_REASONS, type Discovery } from '@koma-b2c/domain/discovery-state';
import {
  countGuideFilters, EMPTY_GUIDE_FILTERS, getExploreOccasions, getExploreResults, getGuideFilterOptions, getStoreCollections, withGuideQuickCollection,
  guideFiltersFromCollection, type ExploreOccasion, type GuideFilters,
} from '@koma-b2c/domain/prototype-explore';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { usePrototype } from '../PrototypeContext';
import { NativeKomiSearchField } from '../components/NativeKomiSearchField';
import { NativeGuideFiltersSheet } from '../components/NativeGuideFiltersSheet';
import { NativeDishRow } from '../components/NativeLocalMenu';
import { catalog, useStudio, type Section } from './context';
import { Action, Copy, design, Details, Field, LineLink, Page, Rail, StoreRow } from './ui';
import { Feed } from './feed';
import { TableInvite } from './table';

const sections: Section[] = ['Para você', 'Seguindo', 'Guia', 'Mapa', 'Coleções'];
export function Explore() {
  const { section, explore, p, commit, prefs, guideStudy, navigate } = useStudio();
  function changeSection(next: Section) {
    if (next === 'Para você' || next === 'Seguindo') {
      const followingOnly = next === 'Seguindo';
      if (followingOnly !== prefs.followingOnly && !commit({ followingOnly })) return;
    }
    explore(next);
  }
  const { guideIntent, setGuideIntent } = usePrototype();
  useEffect(() => {
    if(!guideStudy){if(guideIntent)setGuideIntent(null);navigate('/');return;}
    if (guideIntent && section !== 'Guia') explore('Guia');
  }, [guideIntent,guideStudy]);
  if(!guideStudy)return null;
  return <Page scroll={false}>
    {section !== 'Guia' && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 4 }}
      style={{ flexGrow: 0, width: '100%', maxWidth: 690, alignSelf: 'center' }}>
      {sections.map(value => <Pressable key={value} accessibilityRole="tab" accessibilityLabel={value}
        accessibilityState={{ selected: section === value }} onPress={() => changeSection(value)}
        style={[design.touch, { flexGrow: 1, paddingHorizontal: 6, borderBottomWidth: 3,
          borderColor: section === value ? p.accentText : p.border }]}>
        <Copy kind="label" color={section === value ? p.accentText : p.textMuted} style={{ fontSize: 13 }}>{value}</Copy>
      </Pressable>)}
    </ScrollView>}
    {section === 'Para você' || section === 'Seguindo' ? <Feed key={section} followingOnly={section === 'Seguindo'} /> : section === 'Guia' ? <Guide onSection={changeSection} onVideos={() => explore(prefs.followingOnly ? 'Seguindo' : 'Para você')} /> : section === 'Mapa' ? <Map /> : <Collections />}
  </Page>;
}

function Guide({ onSection, onVideos }: { onSection: (section: Section) => void; onVideos: () => void }) {
  const { p, theme, stores, push, identity } = useStudio();
  const { city, savedIds, guideIntent, setGuideIntent } = usePrototype();
  const [query, setQuery] = useState('');
  const [filters, apply] = useState<GuideFilters>(EMPTY_GUIDE_FILTERS);
  const [draft, setDraft] = useState<GuideFilters | null>(null);
  const [occasion, setOccasion] = useState<ExploreOccasion | null>(null);
  const visitedIds = getVisitedStores(identity.entries);
  const options = getGuideFilterOptions(stores, savedIds, visitedIds);
  const params = { query, collection: 'todas' as const, occasion, savedIds, visitedIds };
  const { matches, dishes, occasions } = getExploreResults(stores, { ...params, advanced: filters });
  const count = countGuideFilters(filters);
  useEffect(() => { apply(EMPTY_GUIDE_FILTERS); setQuery(''); setDraft(null); setOccasion(null); }, [city]);
  useEffect(() => {
    if (!guideIntent) return;
    setQuery(guideIntent.query ?? '');
    apply(guideFiltersFromCollection(guideIntent.collection ?? 'todas'));
    setOccasion(guideIntent.occasion ?? null);
    setGuideIntent(null);
  }, [guideIntent, setGuideIntent]);
  return <>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={design.scroll}>
      <View style={[design.line, { justifyContent: 'space-between' }]}>
        <View style={{ flex: 1 }}><Copy kind="title">Guia local</Copy></View>
        {discoveryMap(stores).length > 0 && <Action label="Mapa da cidade" onPress={() => onSection('Mapa')} />}
      </View>
      <NativeKomiSearchField theme={theme} variant="guide" value={query} onChange={setQuery}
        label="Buscar no Guia" placeholder="Prato, restaurante ou bairro" />
      {!!stores.length && <Rail>
        {getStoreCollections(stores, savedIds, visitedIds).filter(c => c.id !== 'pedidos').map(c => <Action key={c.id}
          label={c.id === 'guia' ? 'Só no Guia' : c.label} selected={c.id === 'todas' ? !occasion && !count : c.id === 'salvas' ? filters.personal === 'saved' :
            c.id === 'visitadas' ? filters.personal === 'visited' : filters.availability === 'guide'}
          onPress={() => { setOccasion(null); apply(c.id === 'todas' ? EMPTY_GUIDE_FILTERS : withGuideQuickCollection(filters, c.id)); }} />)}
        {occasions.map(o => <Action key={o.id} label={o.label} selected={occasion === o.id}
          onPress={() => { apply(EMPTY_GUIDE_FILTERS); setOccasion(occasion === o.id ? null : o.id); }} />)}
      </Rail>}
      {!!stores.length && <View style={design.line}>
        <View style={{ flex: 1 }}><Copy kind="head">Restaurantes</Copy>
          <Copy kind="meta" live>{matches.length} {matches.length === 1 ? 'lugar' : 'lugares'}</Copy></View>
        <Action label={count ? 'Filtros (' + count + ')' : 'Filtros'} selected={!!count} onPress={() => setDraft(filters)} />
      </View>}
      {matches.map(store => <StoreRow key={store.id} store={store} />)}
      {!query.trim() && !count && !occasion && <TableInvite />}
      {dishes.length > 0 && <Copy kind="head">Pratos</Copy>}
      {dishes.map(({ item, restaurant, notice }) => <NativeDishRow key={restaurant.id + item.id} theme={theme}
        item={item} restaurantName={restaurant.name} availabilityNotice={notice ?? undefined}
        onPress={() => push({ type: 'dish', store: restaurant, itemId: item.id })} />)}
      {!matches.length && (!stores.length ? <>
        <Copy>O Guia de {city} ainda não tem lugares cadastrados.</Copy>
        <Action label="Escolher outra cidade" onPress={() => push({ type: 'city' })} />
        <Action label="Registrar onde comi" onPress={() => push({ type: 'register' })} />
      </> : <>
        <Copy>Nenhum resultado com estes critérios.</Copy>
        <Action label="Limpar busca e filtros" onPress={() => { setQuery(''); apply(EMPTY_GUIDE_FILTERS); setOccasion(null); }} />
      </>)}
      <View style={[design.line, { borderTopWidth: 1, borderTopColor: p.border, flexWrap: 'wrap', paddingTop: 8 }]}>
        <Action label="Vídeos" onPress={onVideos} />
        <Action label="Coleções" onPress={() => onSection('Coleções')} />
      </View>
    </ScrollView>
    {draft && <NativeGuideFiltersSheet palette={KOMI_TOKENS[theme]} draft={draft} options={options} dishesMode={false}
      countLabel={'Ver resultados (' + getExploreResults(stores, { ...params, advanced: draft }).matches.length + ')'}
      onRemoveOccasion={() => setDraft({ ...draft, categories: [] })} onChange={setDraft}
      onApply={() => { apply(draft); setDraft(null); }} onClear={() => setDraft(EMPTY_GUIDE_FILTERS)} onCancel={() => setDraft(null)} />}
  </>;
}

export function Creator({ reel }: { reel: DiscoveryReel }) {
  const { prefs, commit, back } = useStudio();
  const data = prefs.discovery;
  const creator = DISCOVERY_CREATORS[reel.creatorId];
  const following = data.following.includes(reel.creatorId);
  const reported = data.reports.find(r => r.reelId === reel.id);
  const update = (patch: Partial<Discovery>) => commit({ discovery: { ...data, ...patch } });
  return <>
    <Copy kind="kicker">Criador de demonstração</Copy>
    <Copy kind="title">{creator.name}</Copy>
    <Copy>{creator.bio}</Copy>
    <Action label={following ? 'Deixar de seguir' : 'Seguir criador'} selected={following} onPress={() => update({
      following: following ? data.following.filter(id => id !== reel.creatorId) : [...data.following, reel.creatorId],
    })} />
    <Copy kind="meta">{reel.title} · Arte e trilha originais.</Copy>
    {reported ? <Copy live>Denúncia local · {reported.reason}</Copy> : <Details label="Sinalizar vídeo">
      <Copy kind="meta">Simulação no aparelho. Nada será enviado à moderação.</Copy>
      {REPORT_REASONS.map(reason => <LineLink key={reason} label={reason} accessibilityLabel={'Sinalizar · ' + reason}
        onPress={() => update({ reports: [...data.reports, { reelId: reel.id, reason }] })} />)}
    </Details>}
    <LineLink label="Bloquear criador" onPress={() => { if (update({ blocked: [...data.blocked, reel.creatorId] })) back(); }} />
  </>;
}

function Map() {
  const { stores, push, p, identity } = useStudio();
  const { savedIds, city } = usePrototype();
  const [mode, select] = useState('Todos');
  const [selected, focus] = useState('');
  const [zone, setZone] = useState('');
  const visited = getVisitedStores(identity.entries);
  const cities = [...new Set(stores.map(s => s.city))];
  const region = cities.includes(zone) ? zone : cities[0];
  const eligible = stores.filter(s => s.city === region
    && (mode === 'Todos' || (mode === 'Salvos' ? savedIds : visited).includes(s.id)));
  const points = discoveryMap(eligible);
  const current = points.find(point => point.id === selected) ?? points[0];
  const store = eligible.find(s => s.id === current?.id);
  return <ScrollView contentContainerStyle={design.scroll}>
    <Copy kind="title">Mapa de sabores</Copy>
    <Copy kind="meta">{region ?? city} · Pontos ilustrativos, sem rota por ruas.</Copy>
    {cities.length > 1 && <Rail>{cities.map(c => <Action key={c} label={c} selected={c === region} onPress={() => setZone(c)} />)}</Rail>}
    <Rail>{['Todos', 'Salvos', 'Visitados'].map(value => <Action label={value} key={value} selected={value === mode} onPress={() => select(value)} />)}</Rail>
    {points.length ? <>
      <View style={{ width: '100%', aspectRatio: 1.35, backgroundColor: p.raised, borderRadius: 20, overflow: 'hidden' }}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          {[10, 30, 50, 70, 90].map(value => <Path key={value} d={`M${value} 0v100M0 ${value}h100`} stroke={p.border} strokeWidth=".32" />)}
          {points.slice(1).map((pt, i) => <Line key={pt.id} x1={points[i].x} y1={points[i].y} x2={pt.x} y2={pt.y}
            stroke={p.accentText} strokeWidth={1} strokeDasharray="2 2" />)}
        </Svg>
        {points.map((pt, i) => <Pressable accessibilityRole="button" key={pt.id} accessibilityState={{ selected: store?.id === pt.id }}
          accessibilityLabel={'Selecionar ' + catalog.find(s => s.id === pt.id)?.name} onPress={() => focus(pt.id)}
          style={[design.touch, { position: 'absolute', top: `${pt.y}%`, left: `${pt.x}%`, marginLeft: -22, marginTop: -22,
            borderRadius: 22, borderColor: p.actionBg, borderWidth: 2, backgroundColor: store?.id === pt.id ? p.actionBg : p.panel }]}>
          <Copy kind="label" color={store?.id === pt.id ? p.actionText : p.accentText}>{i + 1}</Copy>
        </Pressable>)}
      </View>
      {store && <StoreRow store={store} />}
      {points.length > 1 && <Copy kind="meta">{points.map((point, i) => (i + 1) + '. ' + eligible.find(s => s.id === point.id)?.name).join('  →  ')}</Copy>}
    </> : <><Copy>Nenhum local com posição neste recorte.</Copy>
      <Action label="Escolher cidade" onPress={() => push({ type: 'city' })} /></>}
  </ScrollView>;
}

export function Collections() {
  const { prefs, commit, stores, push, collectionDraft } = useStudio();
  const [name, setName] = useState(() => collectionDraft.current);
  const [open, setOpen] = useState(() => collectionDraft.current ? 'new' : '');
  function rename(text: string) {
    collectionDraft.current = text;
    setName(text);
  }
  const { collections } = prefs.discovery;
  const occasions = getExploreOccasions(stores);
  function update(next: Discovery['collections']) {
    return commit({ discovery: { ...prefs.discovery, collections: next } });
  }
  return <ScrollView contentContainerStyle={design.scroll} keyboardShouldPersistTaps="handled">
    <Copy kind="title">Coleções</Copy>
    <View>
      <LineLink label="Quero Provar" icon="bookmark" onPress={() => push({ type: 'saved' })} />
      <LineLink label="Nova coleção" icon="plus" expanded={open === 'new'} onPress={() => setOpen(open === 'new' ? '' : 'new')} />
      {open === 'new' && <View style={{ gap: 8, paddingVertical: 12 }}>
        <Field label="Nome da coleção" maxLength={48} placeholder="Um fim de semana no Vale" value={name} onChangeText={rename} />
        <Action label="Criar coleção" primary disabled={!name.trim()} onPress={() => {
          const id = 'lista-' + Date.now().toString(36);
          if (update([{ name, id, storeIds: [] }, ...collections])) { rename(''); setOpen(id); }
        }} />
      </View>}
      {collections.map(list => <View key={list.id}>
        <LineLink label={list.name} hint={String(list.storeIds.length)} expanded={open === list.id}
          onPress={() => setOpen(open === list.id ? '' : list.id)} />
        {open === list.id && <View style={{ gap: 8, paddingVertical: 12 }}>
          {list.storeIds.map(id => {
            const store = catalog.find(item => item.id === id);
            return store ? <StoreRow store={store} key={id} /> : null;
          })}
          <Copy kind="meta">Incluir ou retirar da coleção</Copy>
          <Rail>{catalog.map(store => {
            const active = list.storeIds.includes(store.id);
            return <Action key={store.id} selected={active} icon={active ? 'minus' : 'plus'} label={store.name}
              onPress={() => update(collections.map(item => item.id !== list.id ? item : {
                ...list, storeIds: active ? list.storeIds.filter(id => id !== store.id) : [...list.storeIds, store.id],
              }))} />;
          })}</Rail>
          {!list.storeIds.length && <LineLink label="Excluir lista vazia" onPress={() => update(collections.filter(item => item.id !== list.id))} />}
        </View>}
      </View>)}
    </View>
    {occasions.map(group => <Details key={group.id} label={group.label} hint={String(group.stores.length)}>
      {group.stores.map(store => <StoreRow key={store.id} store={store} />)}
    </Details>)}
  </ScrollView>;
}
