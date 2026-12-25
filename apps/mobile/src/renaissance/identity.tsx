import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';
import {
  BADGES, BADGE_SERIES, EMPTY_IDENTITY, FLAVORS, SHOWCASE_LIMIT, badgeProgress, deleteVisit, getTaste,
  saveVisit, type BadgeId, CASHEW, quarterChallenge,
} from '@koma-b2c/domain/identity-engine';
import { getStoreStatus, matchesCatalogFields, normalizeExplore } from '@koma-b2c/domain/prototype-explore';
import { yearInReview } from '@koma-b2c/domain/year-in-review';
import { DISCOVERY_CREATORS } from '@koma-b2c/domain/discovery-feed';
import {
  formatVisitDate, getJournalDish,
  getVisitedStores, localVisitDate, type JournalEntry,
} from '@koma-b2c/domain/prototype-journal';
import { KOMI_EDITORIAL_TOKENS as inks, KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { type PrototypeRestaurant } from '@koma-b2c/domain';
import { visitName as getJournalVisitName } from '@koma-b2c/domain/renaissance-catalog';
import { KomaIcon } from '../components/KomaIcon';
import { NativeKomiSearchField } from '../components/NativeKomiSearchField';
import { Impressao } from './impressao';
import { NativeAddressPanel } from '../components/NativeHomePanels';
import { NativeQaBuildInfo } from '../components/NativeQaBuildInfo';
import { VISITOR, createRenaissanceProfile, profileScope, restoreConsumerPreferences } from '../consumerPreferences';
import { readPreferences } from './preferences';
import { usePrototype } from '../PrototypeContext';
import { catalog, sharePublic, useStudio } from './context';
import { Action, Copy, design, Details, Field, LineLink, Page, Rail, StoreRow } from './ui';

import { Stamp } from './badge-art';
import { JournalCalendar } from './journal-calendar';
import { AlbumChapters, FavoritePages, FlavorPage } from './identity-caderno';
import { nextPersonalBadge, passportPages } from '@koma-b2c/domain/identity-passport';
import { journalMonthPage, journalMonths } from './journal-month';

function Avatar() {
  const { identity, prefs, p } = useStudio();
  return <View style={[design.line, { gap: 14 }]}>
    {identity.avatar ? <Stamp id={identity.avatar} size={74} /> :
      <View style={[design.touch, { width: 70, height: 70, borderRadius: 24, backgroundColor: p.accentSoft }]}>
        <Copy kind="title" color={p.accentText}>{prefs.name.charAt(0).toUpperCase() || 'K'}</Copy>
      </View>}
    <View style={{ flex: 1 }}>
      <Copy kind="title">{prefs.name || 'Visitante'}</Copy>
      {!!identity.bio && <Copy kind="meta">{identity.bio}</Copy>}
    </View>
  </View>;
}

function Showcase({ publicView }: { publicView?: boolean }) {
  const { identity, push } = useStudio();
  if (!identity.showcase.length) return null;
  return <View style={design.wrap}>
    {identity.showcase.map(id => publicView ? <Stamp key={id} id={id} /> : <Pressable key={id} accessibilityRole="button"
      accessibilityLabel={BADGES.find(b => b.id === id)?.name} onPress={() => push({ type: 'badge', id: id as BadgeId })}>
      <Stamp id={id} />
    </Pressable>)}
  </View>;
}

function Atlas({ profile }: { profile?: boolean }) {
  const { identity, push, navigate, p } = useStudio();
  const taste = getTaste(identity);
  const { fontScale } = useWindowDimensions();
  const width = profile ? (fontScale > 1.1 ? '50%' : '25%') : '33.33%';
  const stats = [
    ...(profile ? [{ label: 'Registros', value: identity.entries.length, open: () => navigate('/registrar') }] : []),
    { label: 'Meu DNA', value: taste.ready ? taste.tagged : taste.tagged + '/3', open: () => push({ type: 'taste' }) },
    { label: 'Insígnias', value: identity.awards.length, open: () => push({ type: 'badges' }) },
    { label: 'Passaporte', value: taste.cities.length, open: () => push({ type: 'passport' }) },
  ];
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', borderColor: p.textPrimary, borderTopWidth: 2, borderBottomWidth: 1 }}>
    {stats.map(({ value, label, open }, index) =>
      <Pressable key={label} accessibilityRole="button" accessibilityLabel={label} accessibilityValue={{ text: String(value) }}
        onPress={open} style={({ pressed }) => [design.touch, { width, flexGrow: 1, paddingVertical: 10,
          borderLeftWidth: index ? 1 : 0, borderColor: p.border, opacity: pressed ? .6 : 1 }]}>
        <Copy kind="head" color={p.accentText}>{value}</Copy>
        <Copy kind="meta" style={{ textAlign: 'center', flexShrink: 1 }}>{label}</Copy>
      </Pressable>)}
  </View>;
}

export function Profile() {
  const { identity, push, navigate, explore, prefs, theme, guideStudy, visibleCatalog } = useStudio();
  const { savedIds, signedIn, changeProfile, busy, simulations, homePersonal, city, setHomePersonal } = usePrototype();
  const [addressOpen,setAddressOpen]=useState(false);
  const favorites = identity.favoriteStores.length + identity.favoriteDishes.length;
  return <Page register orders>
    <Avatar />
    <View>
      <Copy kind="kicker">Sua conta</Copy>
      <LineLink label="Meus pedidos" accessibilityLabel="Pedidos" icon="orders" onPress={() => navigate('/pedidos')} />
      <LineLink label="Formas de pagamento" icon="payment" hint={prefs.demoPaymentCards.length ? String(prefs.demoPaymentCards.length) : undefined} onPress={() => push({type:'payments'})}/>
      <LineLink label="Meus endereços" icon="pin" onPress={()=>setAddressOpen(true)}/>
    </View>
    <Copy kind="kicker">Seu caderno</Copy>
    <View>
      <LineLink label="Diário" icon="journal" hint={identity.entries.length ? identity.entries.length+' memórias' : 'Escreva a primeira página'} onPress={()=>navigate('/registrar')}/>
      <LineLink label="DNA gastronômico" accessibilityLabel="Meu DNA" hint={getTaste(identity).ready?'Sua paleta':'Em formação'} onPress={()=>push({type:'taste'})}/>
      <LineLink label="Passaporte" hint={getTaste(identity).cities.length?getTaste(identity).cities.length+' cidades':'Páginas por preencher'} onPress={()=>push({type:'passport'})}/>
      <LineLink label="Insígnias" hint={identity.awards.length?identity.awards.length+' conquistadas':'Comece seu caderno'} onPress={()=>push({type:'badges'})}/>
      <Showcase/>
    </View>
    <View>
      <LineLink label="Quero Provar" hint={savedIds.length ? String(savedIds.length) : "Guarde onde quer experimentar"} accessibilityLabel={'Quero Provar (' + savedIds.length + ')'}
        icon="bookmark" onPress={() => push({ type: 'saved' })} />
      <Details label="Favoritos" hint={favorites?String(favorites):'Escolha seus quatro'} icon="star">
        <FavoritePages/>
      </Details>
      <Copy kind="meta">Favoritos são o que você já ama. Quero Provar é o que ainda quer experimentar.</Copy>
      {guideStudy && <LineLink label="Coleções" icon="explore" onPress={() => explore('Coleções')} />}
    </View>
    <View>
      <Copy kind="kicker">Neste aparelho</Copy>
      {!signedIn && <LineLink label="Entrar em perfil local" onPress={() => push({ type: 'login' })} />}
      <LineLink label={signedIn ? 'Editar perfil local' : 'Criar perfil local'} onPress={() => push({ type: 'profile' })} />
      <LineLink label="Configurações" onPress={() => push({ type: 'settings' })} />
      <LineLink label="Privacidade" onPress={() => push({ type: 'privacy' })} />
      {signedIn && <LineLink label="Sair do perfil" disabled={busy || simulations.moving}
        onPress={() => Alert.alert('Voltar ao visitante?', 'A sacola e o acompanhamento serão fechados. Diário e extrato ficam neste perfil.', [
          { text: 'Ficar', style: 'cancel' }, { text: 'Sair', onPress: () => changeProfile(VISITOR) },
        ])} />}
    </View>
    {addressOpen && <NativeAddressPanel p={KOMI_TOKENS[theme]} personal={homePersonal} city={city} onUpdate={setHomePersonal} onClose={()=>setAddressOpen(false)}/>}
  </Page>;
}

function AccessField({ value, update }: { value: string; update: (name: string) => void }) {
  return <>
    <Field autoCapitalize="none" autoCorrect={false} value={value} label="Identificador local" maxLength={24}
      placeholder="Exemplo: cafe23" onChangeText={update} />
    <Copy kind="meta">3 a 24 caracteres. Comece com letra ou número. Aceita traço e sublinhado. Sem senha, qualquer pessoa com o identificador pode abrir este perfil no aparelho.</Copy>
  </>;
}

export function Login() {
  const { busy, simulations, changeProfile } = usePrototype();
  const [alias, setAlias] = useState('');
  const [error, show] = useState('');
  return <>
    <Copy kind="title">Entrar no aparelho</Copy>
    <AccessField value={alias} update={setAlias} />
    <Copy>As listas do visitante ficam separadas. A troca encerra a sacola e o acompanhamento. O extrato fica no perfil.</Copy>
    {!!error && <Copy live>{error}</Copy>}
    <Action label="Entrar" primary disabled={busy || simulations.moving || !profileScope(alias)} onPress={() => {
      const profile = profileScope(alias);
      if (!profile || !restoreConsumerPreferences(profile)) {
        show('Não foi possível abrir esse perfil neste aparelho.');
        return;
      }
      changeProfile(profile);
    }} />
  </>;
}

export function Account() {
  const { identity, prefs, commit, close, p } = useStudio();
  const { signedIn, changeProfile, busy, simulations } = usePrototype();
  const [alias, setAlias] = useState('');
  const [error, show] = useState('');
  const [name, setName] = useState(signedIn ? prefs.name : '');
  const [bio, setBio] = useState(signedIn ? identity.bio : '');
  const [avatar, choose] = useState(signedIn ? identity.avatar : '');
  return <>
    <Copy kind="title">{prefs.name ? 'Editar perfil' : 'Seu perfil local'}</Copy>
    {!signedIn && <>
      <AccessField value={alias} update={setAlias} />
      <Copy kind="meta">As listas do visitante ficam separadas. A troca encerra a sacola e o acompanhamento. O extrato fica no perfil.</Copy>
    </>}
    <Copy kind="meta">Use dados fictícios. O apelido pode aparecer na prévia pública.</Copy>
    <Field label="Apelido" value={name} placeholder="Como quer ser chamado?" maxLength={32} onChangeText={setName} />
    <Field label="Apresentação" value={bio} placeholder="O que você gosta de provar?" multiline maxLength={120} onChangeText={setBio} />
    <Copy kind="head">Escolha seu avatar</Copy>
    <View style={design.wrap}>{BADGES.map(badge => <Pressable key={badge.id} accessibilityRole="button"
      accessibilityState={{ selected: avatar === badge.id }} accessibilityLabel={'Avatar · ' + badge.name}
      style={{ borderWidth: 2, borderRadius: 16, borderColor: avatar === badge.id ? p.accentText : p.border }}
      onPress={() => choose(avatar === badge.id ? '' : badge.id)}>
      <Stamp id={badge.id} size={65} />
    </Pressable>)}</View>
    <Copy kind="meta">O avatar usa a arte da coleção. As conquistas dependem dos critérios do Diário.</Copy>
    {!!error && <Copy live>{error}</Copy>}
    <Action label="Salvar perfil" disabled={!name.trim() || (!signedIn && (!profileScope(alias) || busy || simulations.moving))} primary onPress={() => {
      if (signedIn) {
        if (commit({ name, onboarded: true }, { ...identity, bio, avatar }, 'Perfil salvo')) close();
        return;
      }
      const profile = profileScope(alias);
      const fresh = { ...EMPTY_IDENTITY, bio: bio.trim(), avatar };
      if (!profile || !createRenaissanceProfile(profile, fresh, readPreferences({ name, onboarded: true }))) {
        show('Identificador em uso ou gravação indisponível. Confira o nome e o espaço livre.');
        return;
      }
      changeProfile(profile);
    }} />
  </>;
}

export function Settings() {
  const { prefs, commit, push, theme } = useStudio();
  return <>
    <Copy kind="title">Configurações</Copy>
    <Copy>Tema do aparelho · {theme === 'dark' ? 'Escuro' : 'Claro'}</Copy>
    <Action label={prefs.sound ? 'Silenciar vídeos' : 'Ativar som nos vídeos'} selected={prefs.sound}
      onPress={() => commit({ sound: !prefs.sound })} />
    <Action label={prefs.dataSaver ? 'Desativar economia de dados' : 'Ativar economia de dados'} selected={prefs.dataSaver}
      onPress={() => commit({ dataSaver: !prefs.dataSaver })} />
    <Action label="Banners estáticos" selected={prefs.staticBanners}
      onPress={() => commit({ staticBanners: !prefs.staticBanners })} />
    <Copy kind="meta">Com economia de dados ou movimento reduzido, o vídeo só começa após um toque.</Copy>
    <Action label="Rever boas-vindas" onPress={() => push({ type: 'welcome' })} />
    <Action label="Privacidade" onPress={() => push({ type: 'privacy' })} />
    <NativeQaBuildInfo palette={KOMI_TOKENS[theme]} />
  </>;
}

export function Privacy() {
  const { prefs, commit, erase, push } = useStudio();
  const { discovery } = prefs;
  return <>
    <Copy kind="title">Privacidade</Copy>
    <Copy>O Diário, as avaliações, o endereço e os pedidos ficam fora do perfil compartilhável.</Copy>
    <Action selected={prefs.preview} label={prefs.preview ? 'Desativar prévia pública' : 'Ativar prévia pública local'}
      onPress={() => commit({ preview: !prefs.preview })} />
    {prefs.preview && <Action label="Ver prévia" onPress={() => push({ type: 'public' })} />}
    <Copy kind="meta">Nada é publicado. A prévia fica neste aparelho e o compartilhamento abre o seletor do sistema.</Copy>
    <Copy kind="head">Criadores</Copy>
    <Copy kind="meta">{discovery.following.length} seguindo · {discovery.blocked.length} bloqueados · {discovery.reports.length} denúncias locais</Copy>
    {discovery.blocked.map(id => <Action key={id} label={'Desbloquear ' + DISCOVERY_CREATORS[id].name}
      onPress={() => commit({ discovery: { ...discovery, blocked: discovery.blocked.filter(item => item !== id) } })} />)}
    <Copy kind="head">Dados locais</Copy>
    <Copy kind="meta">Apaga as cópias do perfil atual, listas, registros, endereços e preferências locais. Outros perfis permanecem salvos. Apaga também o extrato de simulações.</Copy>
    <Action label="Apagar demonstração" onPress={() => Alert.alert('Apagar dados locais?', 'Esta ação é irreversível para a demonstração.', [
      { text: 'Cancelar', style: 'cancel' }, { text: 'Apagar', style: 'destructive', onPress: erase },
    ])} />
  </>;
}

export function PublicPreview() {
  const { prefs, identity } = useStudio();
  if (!prefs.preview) return <Copy>Prévia desativada.</Copy>;
  const names = identity.showcase.map(id => BADGES.find(b => b.id === id)?.name);
  return <>
    <Copy kind="kicker">Prévia local · sem publicação</Copy>
    <Avatar />
    <Showcase publicView />
    <Copy>Ao compartilhar, você envia seu apelido, apresentação e os nomes das insígnias da vitrine.</Copy>
    <Action label="Compartilhar texto do perfil" primary onPress={() => sharePublic([
      prefs.name || 'Visitante', identity.bio, ...names,
    ].filter(Boolean).join(' · '))} />
  </>;
}

export function Saved() {
  const { explore, navigate, guideStudy, visibleCatalog } = useStudio();
  const { savedIds, city } = usePrototype();
  const open = visibleCatalog.filter(store=>store.isPartner && (city === 'Todas as cidades' || store.city === city) && getStoreStatus(store)==='pedidos').slice(0,3);
  return <>
    <Copy kind="title">Quero Provar</Copy>
    <Copy kind="meta">Casas que você quer experimentar. Seus quatro favoritos ficam separados no Perfil: são o que você já ama.</Copy>
    {!savedIds.length && <Copy>{guideStudy?'Guarde um lugar no Guia ou nos vídeos para voltar depois.':'Guarde um restaurante para voltar depois.'}</Copy>}
    {!!savedIds.length && !visibleCatalog.some(store=>savedIds.includes(store.id)) && <Copy>Seus salvos continuam guardados.</Copy>}
    {savedIds.map(id => {
      const store = visibleCatalog.find(item => item.id === id);
      return store && <View key={id}><StoreRow store={store} /><Copy kind="meta">Você guardou esta casa</Copy></View>;
    })}
    {!savedIds.length && !!open.length && <>
      <Copy kind="head">Experimente hoje</Copy>
      <Copy kind="meta">{city === 'Todas as cidades' ? 'Casas aceitando pedidos no catálogo.' : 'Casas aceitando pedidos em ' + city + '.'}</Copy>
      {open.map(store=><StoreRow key={store.id} store={store} />)}
    </>}
    <Action label={guideStudy?'Abrir Guia':'Ver restaurantes'} primary onPress={() => guideStudy?explore('Guia'):navigate('/')} />
  </>;
}

function RecordRow({ entry }: { entry: JournalEntry }) {
  const { p, identity, push, commit, visibleCatalog } = useStudio();
  const detail = identity.details[entry.id];
  const store = visibleCatalog.find(item => item.id === entry.restaurantId);
  const [open, toggle] = useState(false);
  const [focused, setFocused] = useState(false);
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const title = entry.dishName || getJournalVisitName(entry);
  const city = store?.city || detail?.city || 'Local manual';
  const photo = detail?.photo && detail.photo !== failedPhoto ? detail.photo : undefined;
  return <View testID={'journal-entry-' + entry.id} style={[diaryStyles.record, { borderColor: p.border }]}>
    <View style={diaryStyles.recordTop}>
      <View accessible accessibilityLabel={formatVisitDate(entry.date)} style={[diaryStyles.date, { borderRightColor: p.border }]}>
        <Copy kind="head" color={p.accentText} style={diaryStyles.dateDay}>{entry.date.slice(-2)}</Copy>
        <Copy kind="meta" style={diaryStyles.dateRest}>{formatVisitDate(entry.date).slice(3)}</Copy>
      </View>
      <View style={diaryStyles.recordHeading}>
        <Copy kind="head" style={diaryStyles.recordTitle}>{title}</Copy>
        {!!entry.dishName && <Copy kind="label">{getJournalVisitName(entry)}</Copy>}
        <View style={diaryStyles.place}>
          <KomaIcon name="pin" size={14} color={p.textMuted}/>
          <Copy kind="meta">{city}</Copy>
        </View>
      </View>
      <Pressable style={({ pressed }) => [design.touch, diaryStyles.options, { opacity: pressed ? .7 : 1,
        backgroundColor: focused ? p.accentSoft : p.page, outlineWidth: focused ? 2 : 0, outlineColor: p.accentText }]}
        accessibilityRole="button" accessibilityLabel={'Opções de ' + title}
        accessibilityState={{ expanded: open }} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPress={() => toggle(!open)}>
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {[0, 1, 2].map(dot => <View key={dot} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: p.textSecondary }}/>)}
        </View>
      </Pressable>
    </View>
    {photo && <Image testID="journal-record-photo" accessibilityLabel={'Foto do registro de ' + title} source={{ uri: photo }}
      onError={() => setFailedPhoto(photo)} resizeMode="cover" style={[diaryStyles.photo, { backgroundColor: p.raised }]}/>}
    {!!entry.note && <View style={[diaryStyles.note, { borderLeftColor: p.accentText }]}>
      <Copy>{entry.note}</Copy>
    </View>}
    {!!detail?.flavors?.length && <Copy kind="meta" style={diaryStyles.flavors}>{detail.flavors.join(' · ')}</Copy>}
    <Copy kind="meta">{entry.rating ? entry.rating + '/5 · ' : ''}Consumo não verificado{detail?.repeat ? ' · Quero repetir' : ''}</Copy>
    {open && <View style={design.wrap}>
      <Action label="Editar" onPress={() => push({ type: 'register', visitId: entry.id })} />
      {store && <Action label="Ver lugar" onPress={() => push({ type: 'store', store })} />}
      <Action label="Excluir" onPress={() => Alert.alert('Excluir experiência?', 'As insígnias já conquistadas continuam no seu perfil.', [
        { text: 'Manter', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => commit({}, deleteVisit(identity, entry.id), 'Visita excluída') },
      ])} />
    </View>}
  </View>;
}

function Almanac() {
  const { identity } = useStudio();
  const [requested, choose] = useState<string>();
  const { year, years, card, entries } = yearInReview(identity, requested);
  return <Details label="Meu ano à mesa" hint={year}>
    {years.length > 1 && <View style={design.wrap}>
      {years.map(y => <Action small label={y} key={y} selected={y === year} onPress={() => choose(y)} />)}
    </View>}
    {!!entries.length && <View style={[design.block, { backgroundColor: inks.ink }]}>
      <Copy kind="kicker" color={inks.mint}>Almanaque · {year}</Copy>
      <Copy kind="title" color={inks.paper}>{entries.length} {entries.length===1?'memória':'memórias'}</Copy>
    </View>}
    <AlbumChapters entries={entries}/>
    {card ? <>
      <Copy kind="meta">O resumo compartilhado não leva nomes, notas ou fotos privadas.</Copy>
      <Action label="Compartilhar resumo" onPress={() => sharePublic([
        'Almanaque ' + card.year, card.visits + ' registros',
        card.places + (card.places === 1 ? ' lugar' : ' lugares'),
        card.cities + (card.cities === 1 ? ' cidade' : ' cidades'), ...card.flavors,
      ].join(' · '))} />
    </> : <Copy kind="meta">Faça dois registros no mesmo ano para compartilhar o resumo.</Copy>}
  </Details>;
}

export function Diary() {
  const { push, identity, theme, visibleCatalog, p } = useStudio();
  const reduced = useReducedMotion();
  const [search, find] = useState('');
  const [requestedMonth, selectMonth] = useState<string>();
  const latest = identity.entries[0];
  const previousLatest = useRef(latest?.id);
  useEffect(() => {
    if (previousLatest.current !== latest?.id) {
      find('');
      selectMonth(latest?.date.slice(0, 7));
      previousLatest.current = latest?.id;
    }
  }, [latest?.id, latest?.date]);
  const query = normalizeExplore(search);
  const months = journalMonths(identity.entries);
  const month = requestedMonth && months.includes(requestedMonth) ? requestedMonth : months[0];
  const monthIndex = month ? months.indexOf(month) : -1;
  const page = month ? journalMonthPage(month, identity.entries) : undefined;
  // A text search intentionally covers every recorded month. Clearing it
  // returns to the same page instead of silently applying two filters.
  const entries = query ? identity.entries.filter(entry => {
    const info = identity.details[entry.id];
    return matchesCatalogFields(query, [
      getJournalVisitName(entry), entry.dishName, info?.city ?? '', entry.note, ...(info?.flavors ?? []),
    ]);
  }).slice().sort((a, b) => b.date.localeCompare(a.date)) : page?.entries ?? [];
  const { journalSelection, setJournalSelection } = usePrototype();
  useEffect(() => {
    if (journalSelection) {
      const store = visibleCatalog.find(item => item.id === journalSelection.restaurantId);
      push({ type: 'register', store, itemId: journalSelection.itemId });
      setJournalSelection(null);
    }
  }, [journalSelection]);
  const hasEntries = !!identity.entries.length;
  return <Page register={hasEntries}>
    <View style={diaryStyles.cover}>
      <View style={diaryStyles.coverText}>
        <Copy kind="title">Diário</Copy>
        <Copy kind="meta">Privado · {identity.entries.length} {identity.entries.length === 1 ? 'registro' : 'registros'}</Copy>
      </View>
      <Impressao motif="cafe" size={93}/>
    </View>
    {!hasEntries ? <View style={[diaryStyles.empty, { backgroundColor: p.panel, borderColor: p.border }]}>
      <View style={[diaryStyles.emptyIcon, { backgroundColor: p.accentSoft }]}>
        <KomaIcon name="empty-journal" color={p.accentText} size={34}/>
      </View>
      <Copy kind="head" style={diaryStyles.emptyTitle}>Sua primeira página</Copy>
      <Copy kind="meta" style={diaryStyles.emptyCopy}>Guarde o que provou, onde foi e o que achou. Só aparece aqui quando você registra.</Copy>
      <Action label="Registrar experiência" primary icon="plus" style={diaryStyles.emptyAction} onPress={() => push({ type: 'register' })}/>
    </View> : <>
      <NativeKomiSearchField theme={theme} variant="guide" label="Buscar no Diário"
        placeholder="Prato, lugar ou sabor" value={search} onChange={find}/>
      {!query && month && page && <Animated.View key={month} entering={reduced ? undefined : FadeIn.duration(180)} style={diaryStyles.page}>
        <JournalCalendar month={month} cells={page.cells} records={page.entries.length} days={page.daysWithRecords}
          older={monthIndex + 1 < months.length} newer={monthIndex > 0}
          onOlder={() => selectMonth(months[monthIndex + 1])} onNewer={() => selectMonth(months[monthIndex - 1])}/>
        <Copy kind="head" style={diaryStyles.listHeading}>Registros do mês</Copy>
        {entries.map(entry => <RecordRow key={entry.id} entry={entry}/>)}
      </Animated.View>}
      {query && <View style={diaryStyles.page}>
        <Copy kind="meta" live>Busca em todos os meses · {entries.length} {entries.length === 1 ? 'resultado' : 'resultados'}</Copy>
        {entries.map(entry => <RecordRow key={entry.id} entry={entry}/>)}
        {!entries.length && <Copy live>Nenhuma visita encontrada.</Copy>}
      </View>}
      <Almanac/>
    </>}
    <Atlas/>
  </Page>;
}

const diaryStyles = StyleSheet.create({
  cover: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  coverText: { flex: 1, minWidth: 0, gap: 4 },
  empty: { borderWidth: 1, borderRadius: 12, padding: 20, alignItems: 'center', gap: 10 },
  emptyIcon: { width: 66, height: 66, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { textAlign: 'center', fontSize: 24, lineHeight: 29 },
  emptyCopy: { textAlign: 'center', maxWidth: 280 },
  emptyAction: { alignSelf: 'stretch', minHeight: 48 },
  page: { gap: 11 },
  listHeading: { fontSize: 20, lineHeight: 25, letterSpacing: -.4 },
  record: { borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 13, paddingHorizontal: 2, gap: 10 },
  recordTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  date: { minWidth: 47, borderRightWidth: StyleSheet.hairlineWidth, paddingRight: 8, alignItems: 'center', gap: 2 },
  dateDay: { fontSize: 30, lineHeight: 34, letterSpacing: -.9 },
  dateRest: { fontSize: 10, lineHeight: 13, textAlign: 'center' },
  recordHeading: { flex: 1, minWidth: 0, gap: 3 },
  recordTitle: { fontSize: 21, lineHeight: 25, letterSpacing: -.4 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  options: { borderRadius: 9, marginTop: -4, marginRight: -4 },
  note: { borderLeftWidth: 2, paddingLeft: 11 },
  flavors: { fontSize: 12, lineHeight: 16 },
  photo: { width: '100%', aspectRatio: 1.8, borderRadius: 7 },
});

export function Register({ store, visitId, itemId }: { store?: PrototypeRestaurant; visitId?: string; itemId?: string }) {
  const { identity, commit, navigate, draft, guideStudy, visibleCatalog, p, fonts } = useStudio();
  const { city } = usePrototype();
  const original = identity.entries.find(entry => entry.id === visitId);
  const info = visitId ? identity.details[visitId] : undefined;
  const [id] = useState(() => visitId ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
  const [restaurantId, choose] = useState(original?.restaurantId ?? store?.id ?? '');
  const [name, setName] = useState(original?.restaurantName ?? '');
  const [town, setTown] = useState(info?.city ?? (city === 'Todas as cidades' ? '' : city));
  const [dish, setDish] = useState(original?.itemId ?? itemId ?? '');
  const [dishName, setDishName] = useState(original?.dishName ?? '');
  const [date, setDate] = useState(formatVisitDate(original?.date ?? localVisitDate()));
  const [rating, rate] = useState<number | null>(original?.rating ?? null);
  const [note, setNote] = useState(original?.note ?? '');
  const [flavors, tag] = useState<string[]>(info?.flavors ?? []);
  const [regional, setRegional] = useState(!!info?.regional);
  const [repeat, setRepeat] = useState(!!info?.repeat);
  const [error, setError] = useState('');
  const [failedPhoto, setFailedPhoto] = useState<string>();
  const restaurant = visibleCatalog.find(item => item.id === restaurantId) ?? (original?.restaurantId===restaurantId?catalog.find(item=>item.id===restaurantId):undefined);
  const [choosing, viewChoices] = useState(false);
  const snapshot = JSON.stringify([restaurantId, name, town, dish, dishName, date, rating, note, flavors, regional, repeat]);
  const initial = useRef(snapshot);
  useEffect(() => {
    draft.current = snapshot !== initial.current;
    return () => { draft.current = false; };
  }, [draft, snapshot]);
  function pickStore(value: string) {
    viewChoices(false);
    if (restaurantId === value) return;
    choose(value);
    setDish('');
    setDishName('');
  }
  function submit() {
    const isoDate = /^\d{2}\/\d{2}\/\d{4}$/.test(date) ? date.split('/').reverse().join('-') : 'invalid';
    const value = saveVisit(identity, {
      restaurantId, restaurantName: name, dishName, itemId: dish, date: isoDate, rating, note,
    }, { ...info, regional, repeat, flavors, city: restaurant?.city || town }, id);
    if (!value) {
      setError('Confira o local e a data. A visita precisa ter acontecido até hoje.');
      return;
    }
    if (commit({ onboarded: true }, value, original ? 'Visita atualizada' : 'Visita registrada')) navigate('/registrar');
  }
  return <>
    <View style={{ borderBottomWidth: 3, borderColor: p.border, paddingBottom: 12, gap: 12 }}>
      <Copy kind="kicker">Diário privado</Copy>
      <Copy kind="title" style={{ fontStyle: 'italic' }}>{original ? 'Editar visita' : 'Registrar visita'}</Copy>
      <View style={{ borderWidth: 1, borderColor: p.textMuted, padding: 8, alignSelf: 'flex-start', gap: 3 }}>
        <Copy kind="kicker">Data da visita</Copy>
        <TextInput accessibilityLabel="Data da visita" autoComplete="off" placeholder="DD/MM/AAAA" placeholderTextColor={p.textMuted}
          maxLength={10} value={date} onChangeText={setDate} style={{ minHeight: 44, color: p.textPrimary, fontSize: 16, fontFamily: fonts ? 'Inter' : undefined, fontVariant: ['tabular-nums'] }} />
      </View>
    </View>
    <Copy kind="meta">Diário privado no aparelho. Use dados fictícios.</Copy>
    <View style={{ backgroundColor: p.accentSoft, borderLeftWidth: 2, borderColor: p.accentText, padding: 12 }}>
      <Copy>{restaurant?.isPartner ? 'Uma visita ao parceiro. Sua nota e suas impressões ficam só no seu Diário.' : restaurant ? 'Memória de um lugar do Guia. Sua nota e suas impressões ficam só no seu Diário.' : 'Memória pessoal. Registre o que viveu em casa ou em outro lugar, sem incluir esse local no Guia.'}</Copy>
    </View>
    <LineLink label={restaurant ? restaurant.name : guideStudy?'Escolher no Guia':'Escolher restaurante'} icon="restaurant"
      hint={restaurant?.city} expanded={choosing} onPress={() => viewChoices(!choosing)} />
    {choosing && <View>
      <LineLink label={guideStudy?'Fora do Guia':'Outro lugar'} onPress={() => pickStore('')} />
      {visibleCatalog.map(item => <LineLink key={item.id} label={item.name} hint={item.city} onPress={() => pickStore(item.id)} />)}
    </View>}
    {!restaurant && <>
      <Field label="Nome do lugar" value={name} maxLength={100} onChangeText={setName} />
      <Field label="Cidade" value={town} maxLength={80} onChangeText={setTown} />
    </>}
    {!!restaurant?.menu.length && <Rail>
      <Action label="Outro prato" selected={!dish} onPress={() => { setDish(''); setDishName(''); }} />
      {restaurant.menu.map(item => <Action label={item.name} key={item.id} selected={dish === item.id} onPress={() => setDish(item.id)} />)}
    </Rail>}
    {!dish && <Field label="Prato (opcional)" value={dishName} maxLength={100} onChangeText={setDishName} />}
    <Copy kind="label">Sua nota · opcional</Copy>
    <View style={[design.wrap, { borderTopWidth: 1, borderBottomWidth: 1, borderColor: p.border, paddingVertical: 8 }]}>{[1, 2, 3, 4, 5].map(n =>
      <RatingStar key={n} n={n} rating={rating} onPress={() => rate(n === rating ? null : n)} />)}</View>
    <View style={{ gap: 4 }}>
      <Copy kind="label">Impressões</Copy>
      <View style={{ minHeight: 112, position: 'relative' }}>
        <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
          {[1,2,3,4].map(line => <View key={line} style={{ height: 28, borderBottomWidth: 1, borderColor: p.border }}/>)}
        </View>
        <TextInput accessibilityLabel="Impressões" value={note} multiline maxLength={400} onChangeText={setNote}
          placeholder="Que detalhe você quer lembrar?" placeholderTextColor={p.textMuted}
          style={{ minHeight: 112, fontSize: 16, lineHeight: 28, color: p.textPrimary, fontFamily: fonts ? 'Inter' : undefined, paddingVertical: 0, textAlignVertical: 'top' }}/>
      </View>
    </View>
    {!!info?.photo && info.photo !== failedPhoto && <View style={{ borderWidth: 1, borderColor: p.border, padding: 8, alignSelf: 'flex-start', width: '80%', maxWidth: 240, gap: 8 }}>
      <Image accessibilityLabel="Foto do registro" source={{ uri: info.photo }} onError={() => setFailedPhoto(info.photo)} style={{ width: '100%', aspectRatio: 4 / 3 }} />
      <Copy kind="meta">{restaurant?.name || name} · {date}</Copy>
    </View>}
    <Details label="Sabores e lembranças" hint={flavors.join(' · ')}>
    <View style={design.wrap}>{FLAVORS.map(value => <Action key={value} label={value} selected={flavors.includes(value)}
      onPress={() => tag(flavors.includes(value) ? flavors.filter(item => item !== value) : [...flavors, value])} />)}</View>
    <View style={design.wrap}>
      <Action label="Cozinha regional" selected={regional} onPress={() => setRegional(!regional)} />
      <Action label="Quero repetir" selected={repeat} onPress={() => setRepeat(!repeat)} />
    </View>
    </Details>
    {!!error && <Copy live>{error}</Copy>}
    <Action label="Salvar experiência" primary disabled={!restaurant && !name.trim()} onPress={submit} />
  </>;
}

function RatingStar({ n, rating, onPress }: { n: number; rating: number | null; onPress: () => void }) {
  const { p } = useStudio();
  const lit = !!rating && n <= rating;
  const selected = rating === n;
  const reduced = useReducedMotion();
  return <Pressable accessibilityRole="button" accessibilityLabel={String(n)} accessibilityHint="Toque de novo para retirar a nota."
    accessibilityState={{ selected: n === rating }} onPress={onPress}
    style={[design.touch, { backgroundColor: lit ? p.accentSoft : p.raised, borderRadius: 3, borderWidth: selected ? 2 : 1, borderColor: selected ? p.accentText : p.border }]}>
    <Animated.View key={selected ? 'stamp' : 'idle'} entering={selected && !reduced ? FadeIn.duration(190) : undefined}>
      <KomaIcon name="star" size={22} color={lit ? p.accentText : p.textSecondary} />
    </Animated.View>
  </Pressable>;
}

export function Taste() {
  const { identity, push, guideStudy } = useStudio();
  const taste = getTaste(identity);
  return <>
    <Copy kind="title">DNA gastronômico</Copy>
    <FlavorPage/>
    {!!taste.categories.length && <Copy kind="head">{guideStudy?'Cozinhas do Guia':'Cozinhas das visitas'}</Copy>}
    {taste.categories.map(entry => <Copy key={entry.name}>{entry.name} · {entry.count}</Copy>)}
    <Action label="Registrar experiência" icon="journal" onPress={() => push({ type: 'register' })} />
  </>;
}

export function Passport() {
  const { identity, explore, guideStudy, visibleCatalog, p, push } = useStudio();
  const taste = getTaste(identity);
  return <>
    <View style={[design.block, { backgroundColor: inks.ink }]}>
      <Stamp id="sail" size={100} />
      <Copy kind="title" color={inks.paper}>Passaporte</Copy>
      <Copy color={inks.paper}>{taste.places} lugares · {taste.cities.length} cidades</Copy>
    </View>
    <Copy kind="meta">As páginas guardam cidades do seu Diário. O piloto não representa cobertura comercial.</Copy>
    {passportPages(identity).map(page=><View key={page.city} style={{gap:8,padding:14,borderWidth:1,borderColor:p.border,backgroundColor:p.raised}}>
      <Copy kind="kicker">{page.pilot?'Cidade do piloto':'Memória pessoal'}</Copy><Copy kind="head">{page.city}</Copy>
      <View style={[design.line,{justifyContent:'center',padding:12,borderWidth:2,borderStyle:page.stamped?'solid':'dashed',borderColor:page.stamped?p.accentText:p.border}]}>
        <KomaIcon name={page.stamped?'verified':'pin'} color={page.stamped?p.accentText:p.textMuted}/>
        <Copy kind="label" color={page.stamped?p.accentText:p.textMuted}>{page.stamped?'Carimbo registrado':'Aguardando seu registro'}</Copy>
      </View>
      <Copy kind="meta">{page.stamped?'Cidade presente no seu Diário.':'Registre uma experiência nesta cidade.'}</Copy>
    </View>)}
    <Action label="Registrar experiência" primary onPress={()=>push({type:'register'})}/>
    <Copy kind="meta">{BADGES.find(b=>b.id==='sail')?.criteria}</Copy>
    {getVisitedStores(identity.entries).map(id => {
      const store = visibleCatalog.find(item => item.id === id);
      return store && <StoreRow store={store} key={id} />;
    })}
    {guideStudy && <Action label="Ver mapa do Guia" onPress={() => explore('Mapa')} />}
  </>;
}

export function Badges() {
  const { identity, push, p, navigate } = useStudio();
  const progress = badgeProgress(identity);
  const quarter = quarterChallenge(identity);
  const next=nextPersonalBadge(identity);
  return <>
    <Copy kind="kicker">Coleção permanente · {identity.awards.length}/{BADGES.length}</Copy>
    <Copy kind="title">{BADGE_SERIES}</Copy>
    {!!next&&<View accessibilityLabel="Sua próxima insígnia" style={{borderWidth:1,borderColor:p.border,backgroundColor:p.raised,padding:12,gap:8}}>
      <Copy kind="kicker">Sua próxima insígnia</Copy><View style={design.line}><Stamp id={next.id} size={84} locked/><View style={{flex:1,gap:5}}><Copy kind="head">{next.name}</Copy><Copy>{next.criteria}</Copy><Copy kind="meta">{progress[next.id]} de {next.target} · critério pessoal, sem prazo</Copy></View></View>
      <Action label={next.id==='fruit'?'Escolher favoritos':'Registrar próxima experiência'} primary onPress={()=>next.id==='fruit'?navigate('/perfil'):push({type:'register'})}/>
    </View>}
    <View style={[design.wrap, { justifyContent: 'space-between', rowGap: 20 }]}>
      {BADGES.map(badge => {
        const won = identity.awards.some(a => a.id === badge.id);
        return <Pressable key={badge.id} accessibilityRole="button" accessibilityLabel={badge.name + (won ? ', conquistada' : ', bloqueada')}
          style={{ width: '48%', alignItems: 'center', gap: 5 }} onPress={() => push({ type: 'badge', id: badge.id })}>
          <Stamp id={badge.id} size={118} locked={!won} />
          <Copy kind="label">{badge.name}</Copy>
          <Copy kind="meta" color={won ? p.accentText : p.textMuted}>{won ? 'Conquistada' : progress[badge.id] + '/' + badge.target}</Copy>
          {!won&&<Copy kind="meta" style={{textAlign:'center'}}>{badge.criteria}</Copy>}
        </Pressable>;
      })}
    </View>
    <Details label={CASHEW.name} hint={quarter.label}>
      <Image source={require('../../assets/renaissance/caju.png')} accessibilityLabel="Gravura de caju" style={{width:138,height:144,alignSelf:'center'}}/>
      <Copy>{CASHEW.criteria}</Copy>
      <Copy kind="meta">{quarter.award ? 'Conquistada em ' + formatVisitDate(quarter.award.date) :
        quarter.places + '/' + CASHEW.places + ' lugares · ' + quarter.flavors + '/' + CASHEW.flavors + ' sabores'}</Copy>
      {identity.seasons?.filter(a => a.edition !== quarter.edition).map(a =>
        <Copy kind="meta" key={a.edition}>{a.edition} · {formatVisitDate(a.date)} · regra v{a.version}</Copy>)}
    </Details>
  </>;
}

export function BadgeDetail({ id }: { id: BadgeId }) {
  const { identity, commit } = useStudio();
  const reduced = useReducedMotion();
  const badge = BADGES.find(b => b.id === id)!;
  const award = identity.awards.find(a => a.id === id);
  const selected = identity.showcase.includes(id);
  return <>
    <Animated.View style={[design.block, { backgroundColor: inks.ink, alignItems: 'center' }]}
      entering={!reduced && award ? FadeIn.duration(270) : undefined}>
      <Copy kind="kicker" color={inks.mint}>{BADGE_SERIES}</Copy>
      <Stamp id={id} size={212} locked={!award} />
      <Copy kind="head" color={inks.paper}>{badge.name}</Copy>
    </Animated.View>
    <Copy>{badge.criteria}</Copy>
    {award ? <>
      <Copy kind="meta">Conquistada em {formatVisitDate(award.date)} · regra v{award.version}</Copy>
      <Action label={selected ? 'Retirar da vitrine' : 'Destacar na vitrine'} primary
        disabled={!selected && identity.showcase.length >= SHOWCASE_LIMIT} onPress={() => commit({}, {
          ...identity, showcase: selected ? identity.showcase.filter(item => item !== id) : [...identity.showcase, id],
        })} />
      <Copy kind="meta">Vitrine · {identity.showcase.length}/{SHOWCASE_LIMIT}</Copy>
      <Action label="Compartilhar conquista" onPress={() => sharePublic(badge.name + ' · ' + BADGE_SERIES)} />
    </> : <Copy>Em progresso · {badgeProgress(identity)[id]}/{badge.target}</Copy>}
  </>;
}
