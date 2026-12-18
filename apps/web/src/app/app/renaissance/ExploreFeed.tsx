'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronUp, Ban, Bookmark, BookPlus, Captions, Ellipsis, Flag, MapPin, Pause, Play, Plus, RefreshCw, RotateCcw, Share2, Volume2, VolumeOff } from 'lucide-react';
import { DISCOVERY_CREATORS, discoveryFeed, type DiscoveryReel } from '@koma-b2c/domain/discovery-feed';
import { REPORT_REASONS } from '@koma-b2c/domain/discovery-state';
import { KomaIcon } from '@/components/ds/KomaIcon';
import { LinkRow, Sheet, SHEET_CHANGE } from './common';
import { useExploreField } from './ExploreShared';
import { useKomi } from './context';
import { CoverArt } from './ExploreArt';
import { CollectionForm } from './ExplorePlaces';

function Signature({ id }: { id:string }) {
  return <span className="kr-x-signature" data-author={id}><CoverArt snack={id === 'cozinha'}/></span>;
}

function StoryOptions({ reel, close }: { reel: DiscoveryReel; close: () => void }) {
  const { discovery, setDiscovery, notify, go, catalog } = useKomi();
  const [panel, setPanel] = useState<'report'|'lists'|'new'>();
  const creator = reel.creatorId;
  const store = catalog.find(s => s.id === reel.restaurantId)!;
  const reported = discovery.reports.find(r => r.reelId === reel.id);
  const following = discovery.following.includes(creator);
  function block() {
    if (setDiscovery({ ...discovery, blocked: [...discovery.blocked, creator], following: discovery.following.filter(id => id !== creator) })) {
      notify('Criador bloqueado neste perfil.');
      close();
    }
  }
  if (panel === 'new') return <CollectionForm initialStops={[store.id]} done={close}/>;
  if (panel === 'lists') return <Sheet key="lists" title="Adicionar à coleção" close={close}>
    <div>
      <LinkRow icon={<Plus size={19}/>} onClick={() => setPanel('new')}>Nova coleção</LinkRow>
      {discovery.collections.map(list => {
        const included = list.storeIds.includes(store.id);
        return <button className="kr-row kr-linkrow" key={list.id} disabled={included} onClick={() => {
          const collections = discovery.collections.map(c => c.id !== list.id ? c : { ...c, storeIds: [...c.storeIds, store.id] });
          if (setDiscovery({ ...discovery, collections })) {
            close();
            notify('Lugar adicionado à coleção.');
          }
        }}>
          <Bookmark fill={included ? 'currentColor' : 'none'} size={19}/>
          <span>{list.name}{included && <small>Já incluído</small>}</span>
        </button>;
      })}
    </div>
  </Sheet>;
  if (panel === 'report') return <Sheet key="report" title="Denunciar vídeo" close={close}>
    <p>Simulação neste aparelho, sem envio para análise.</p>
    {REPORT_REASONS.map(reason => <LinkRow key={reason} onClick={() => {
      if (setDiscovery({ ...discovery, reports: [...discovery.reports, { reelId: reel.id, reason }] })) {
        notify('Denúncia registrada somente neste aparelho.');
        close();
      }
    }}>{reason}</LinkRow>)}
  </Sheet>;
  return <Sheet title={reel.title} close={close}>
    <p>{reel.caption}</p>
    <div>
      <LinkRow icon={<BookPlus size={21}/>} onClick={() => setPanel(discovery.collections.length ? 'lists' : 'new')}>Adicionar à coleção</LinkRow>
      <LinkRow icon={<KomaIcon name="journal"/>} onClick={() => go('register', store.id, reel.itemId)}>Registrar no Diário</LinkRow>
      <LinkRow icon={<KomaIcon name="profile"/>} onClick={() => {
        if (setDiscovery({ ...discovery, following: following ? discovery.following.filter(id => id !== creator) : [...discovery.following, creator] })) {
          notify(following ? 'Deixou de seguir.' : 'Seguindo neste perfil.');
          close();
        }
      }}>{following ? 'Deixar de seguir' : 'Seguir'} {DISCOVERY_CREATORS[creator].name}</LinkRow>
      <LinkRow icon={<Ban size={21}/>} onClick={block}>Bloquear criador</LinkRow>
      {reported ? <p className="kr-muted">Denúncia local · {reported.reason}</p> :
        <LinkRow icon={<Flag size={21}/>} onClick={() => setPanel('report')}>Denunciar vídeo</LinkRow>}
    </div>
    <p className="kr-muted">Demonstração por cidade, sem usar seu histórico.</p>
  </Sheet>;
}

function CreatorControls({ id }: { id: string }) {
  const { discovery, setDiscovery, notify } = useKomi();
  const blocked = discovery.blocked.includes(id);
  const following = discovery.following.includes(id);
  function toggle() {
    const next = blocked ? { ...discovery, blocked: discovery.blocked.filter(key => key !== id) } :
      { ...discovery, following: following ? discovery.following.filter(key => key !== id) : [...discovery.following, id] };
    if (setDiscovery(next)) notify(blocked ? 'Criador desbloqueado.' : following ? 'Deixou de seguir.' : 'Seguindo neste perfil.');
  }
  return <button className="kr-btn" onClick={toggle}>{blocked ? 'Desbloquear' : following ? 'Deixar de seguir' : 'Seguir'}</button>;
}

export function Creator() {
  const { route, catalog, city, go, discovery, share } = useKomi();
  const id = route.id || '';
  const author = Object.hasOwn(DISCOVERY_CREATORS, id) && DISCOVERY_CREATORS[id];
  if (!author) return <div className="kr-page kr-stack">
    <h1 className="kr-title">Quem cria</h1>
    <span className="kr-label">Perfis de demonstração</span>
    {Object.entries(DISCOVERY_CREATORS).map(([key, person]) => <LinkRow key={key} icon={<Signature id={key}/>}
      onClick={() => go('creator', key)} detail={discovery.blocked.includes(key) ? 'Bloqueado' : discovery.following.includes(key) ? 'Seguindo' : undefined}>
      {person.name}
    </LinkRow>)}
  </div>;
  const reels = discoveryFeed(catalog, city, discovery.blocked).filter(r => r.creatorId === id);
  return <div className="kr-page kr-stack">
    <div className="kr-x-creator">
      <div className="kr-row">
        <Signature id={id}/>
        <div><span className="kr-label">Perfil de demonstração</span><h1 className="kr-title">{author.name}</h1></div>
      </div>
      <p>{author.bio}</p>
      <div className="kr-row">
        <CreatorControls id={id}/>
        <button className="kr-icon" aria-label="Compartilhar criador" onClick={() => share(author.name, 'Criador de demonstração no KÔMI', route)}><Share2 size={20}/></button>
      </div>
    </div>
    {reels.length > 0 && <h2>Vídeos</h2>}
    {reels.length ? <div className="kr-x-posters">
      {reels.map(r => <button key={r.id} onClick={() => go('explore', r.id)}>
        <img src={r.poster} alt=""/><strong><Play size={15} fill="currentColor"/>{r.title}</strong>
      </button>)}
    </div> : <p className="kr-muted">{discovery.blocked.includes(id) ? 'Vídeos ocultos neste perfil.' : 'Nenhum vídeo disponível.'}</p>}
  </div>;
}

function Story({ reel, sound, setSound, captions, setCaptions, index, count, move }: {
  reel: DiscoveryReel; sound: boolean; setSound: (next: boolean) => void;
  captions: boolean; setCaptions: (next: boolean) => void;
  index: number; count: number; move: (next: number) => void;
}) {
  const { saved, toggleSaved, go, dataSaver, catalog, share, city } = useKomi();
  const video = useRef<HTMLVideoElement>(null);
  const store = catalog.find(s => s.id === reel.restaurantId)!;
  const selected = saved.includes(store.id);
  const [options, setOptions] = useState(false);
  const optionsTrigger = useRef<HTMLButtonElement>(null);
  function closeOptions() {
    setOptions(false);
    // Dialog content can switch from actions to a form before it closes.
    requestAnimationFrame(() => optionsTrigger.current?.focus({ preventScroll:true }));
  }
  const manualPause = useRef(false);
  const [paused, setPaused] = useState(true);
  const [failure, setFailure] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [caption, setCaption] = useState('');
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const player = video.current!;
    const track = player.textTracks[0];
    const updateCaption = () => setCaption((track?.activeCues?.[0] as VTTCue | undefined)?.text || '');
    if (track) {
      track.mode = 'hidden';
      track.addEventListener('cuechange', updateCaption);
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let resume = !reduced.matches && !dataSaver && !manualPause.current;
    function update() {
      if (document.hidden || !visible || document.querySelector('.kr-sheet[open]')) {
        if (!player.paused) resume = true;
        player.pause();
      } else if (resume) {
        resume = false;
        setStarted(true);
        void player.play().catch(() => setPaused(true));
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio > .62;
      update();
    }, { threshold: [.62] });
    observer.observe(player);
    const reduce = () => { if (reduced.matches) { resume = false; player.pause(); } };
    reduced.addEventListener('change', reduce);
    document.addEventListener('visibilitychange', update);
    document.addEventListener(SHEET_CHANGE, update);
    return () => {
      observer.disconnect();
      track?.removeEventListener('cuechange', updateCaption);
      reduced.removeEventListener('change', reduce);
      document.removeEventListener('visibilitychange', update);
      document.removeEventListener(SHEET_CHANGE, update);
      player.pause();
    };
  }, [dataSaver]);

  function togglePlayback() {
    const player = video.current!;
    if (failure) { setFailure(false); player.load(); }
    manualPause.current = !player.paused;
    if (player.paused) {
      setStarted(true);
      void player.play().catch(() => setPaused(true));
    } else player.pause();
  }

  return <>
    <video ref={video} aria-label={reel.caption} preload="none" src={reel.video} muted={!sound} playsInline
      style={{ opacity: ready ? 1 : 0 }} onLoadedData={() => setReady(true)}
      onError={() => { setReady(false); setLoading(false); setFailure(true); }}
      onPause={() => { setPaused(true); setLoading(false); }}
      onWaiting={() => setLoading(true)} onPlaying={() => { setPaused(false); setLoading(false); }}
      onTimeUpdate={e => setProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 8))}>
      <track kind="captions" srcLang="pt-BR" label="Português" src={reel.video.replace('.mp4','.vtt')}/>
    </video>
    {!failure && <button className="kr-x-play" aria-label={paused ? 'Reproduzir vídeo' : 'Pausar vídeo'} onClick={togglePlayback}>
      <span hidden={!paused && !loading}>
        {paused ? <Play size={23} fill="currentColor"/> : <Pause size={22} fill="currentColor"/>}
      </span>
    </button>}
    <div className="kr-x-bar">
      {count > 1 && <button className="kr-x-step" onClick={() => move((index + 1) % count)}
        aria-label={`${index + 1} / ${count} · ${index + 1 < count ? 'Avançar' : 'Recomeçar'}`}>
        <span>{index + 1} / {count}{index + 1 < count ? <ChevronUp size={16}/> : <RotateCcw size={14}/>}</span>
      </button>}
      <button aria-label={captions ? 'Ocultar legendas' : 'Mostrar legendas'} aria-pressed={captions}
        onClick={() => setCaptions(!captions)}><Captions size={21}/></button>
      <button aria-label={sound ? 'Desligar som' : 'Ligar som'} aria-pressed={sound}
        onClick={() => setSound(!sound)}>{sound ? <Volume2 size={20}/> : <VolumeOff size={20}/>}</button>
    </div>
    {captions && caption && <span className="kr-x-cc">{caption}</span>}
    <div className="kr-x-paging">
      {index > 0 && <button aria-label="Vídeo anterior" onClick={() => move(index - 1)}><ArrowUp size={21}/></button>}
      {index + 1 < count && <button aria-label="Próximo vídeo" onClick={() => move(index + 1)}><ArrowDown size={21}/></button>}
    </div>
    {failure ? <button className="kr-x-buffer" onClick={togglePlayback}><RefreshCw size={16}/>Vídeo indisponível. Tentar de novo</button>
      : loading ? <span className="kr-x-buffer" role="status">Carregando vídeo…</span>
      : paused && !started && dataSaver && <span className="kr-x-buffer">Economia de dados</span>}
    <div className="kr-x-copy">
      <button className="kr-row kr-x-byline" onClick={() => go('creator', reel.creatorId)}>
        <Signature id={reel.creatorId}/>{DISCOVERY_CREATORS[reel.creatorId].name}
      </button>
      <div className="kr-x-open">
        <h2 id="kr-x-dish-title">{reel.title}</h2>
        <button aria-label="Ver prato" aria-describedby="kr-x-dish-title" onClick={() => go('dish', store.id, reel.itemId)}>
          <span><ArrowUpRight size={20} strokeWidth={2.4}/></span>
        </button>
      </div>
      <button className="kr-row kr-x-store" onClick={() => go('store', store.id)}>
        <MapPin size={16}/>{store.name}{city !== store.city && ' · ' + store.city}
      </button>
    </div>
    <div className="kr-x-actions">
      <button aria-pressed={selected} onClick={() => toggleSaved(store.id)}
        aria-label={selected ? 'Salvo · Remover ' + store.name + ' de Quero Provar' : 'Quero Provar · ' + store.name}>
        <Bookmark size={23} fill={selected ? 'currentColor' : 'none'}/>
      </button>
      <button aria-label="Compartilhar vídeo" onClick={() => {
        video.current?.pause();
        share(reel.title, store.name + ' · ' + store.city, { screen: 'explore', id: reel.id });
      }}><Share2 size={20}/></button>
      <button ref={optionsTrigger} aria-label="Mais opções do vídeo" aria-haspopup="dialog" onClick={() => setOptions(true)}><Ellipsis/></button>
    </div>
    <div className="kr-x-progress">{Array.from({ length:count }, (_,i) =>
      <span key={i}><i style={{ transform: 'scaleX(' + (i === index ? progress : Number(i < index)) + ')' }}/></span>)}
    </div>
    {options && <StoryOptions reel={reel} close={closeOptions}/>}
  </>;
}

export function ExploreFeed({ following }: { following: boolean }) {
  const { catalog, route, discovery, city, go, sound: preference } = useKomi();
  const available = discoveryFeed(catalog, city, discovery.blocked);
  const reels = following ? available.filter(reel => discovery.following.includes(reel.creatorId)) : available;
  const [cursor, setCursor] = useExploreField('cursor', route.id || '');
  const startAt = useRef(cursor);
  const index = Math.max(0, reels.findIndex(r => r.id === cursor));
  const [sound, setSound] = useState(preference);
  const [captions, setCaptions] = useState(false);
  const feed = useRef<HTMLDivElement>(null);
  const ids = reels.map(r => r.id).join(',');
  useLayoutEffect(() => {
    const list = feed.current;
    if (!list) return;
    const start = Math.max(0, ids.split(',').indexOf(route.id || (following ? cursor : startAt.current)));
    setCursor(ids.split(',')[start]);
    list.scrollTop = list.clientHeight * start;
  }, [ids, route.id]);

  function move(next: number) {
    const list = feed.current;
    if (!list || next < 0 || next >= reels.length) return;
    list.focus({ preventScroll: true });
    list.scrollTo({ top: next * list.clientHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  if (!reels.length) return <div className="kr-page kr-stack kr-x-end">
    <h1 className="kr-title">{following ? 'Sem vídeos de quem você segue' : 'Sem vídeos por aqui'}</h1>
    {following ? <button className="kr-btn" onClick={() => go('creator')}>Encontrar criadores</button> : discovery.blocked.length ? <button className="kr-btn" onClick={() => go('creator')}>Ver criadores bloqueados</button> :
      <button className="kr-btn" onClick={() => go('journal')}>Abrir meu Diário</button>}
  </div>;
  return <div className="kr-x-feed" aria-label="Vídeos de demonstração" role="region" ref={feed} tabIndex={0}
    onKeyDown={e => {
      if (!(e.target as Element).closest('dialog') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); move(index + (e.key === 'ArrowDown' ? 1 : -1)); }
    }}
    onScroll={e => {
      const list = e.currentTarget;
      const reel = reels[Math.round(list.scrollTop / list.clientHeight)];
      if (reel) setCursor(reel.id);
    }}>
    {reels.map((reel, i) => <article key={reel.id} inert={i !== index} aria-label={reel.title}>
      <img src={reel.poster} alt="" loading={i === index ? 'eager' : 'lazy'}/>
      {i === index && <Story reel={reel} sound={sound} setSound={setSound} captions={captions} setCaptions={setCaptions}
        move={move} index={index} count={reels.length}/>}
    </article>)}
  </div>;
}
