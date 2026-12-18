import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { RestaurantCampaign } from '@koma-b2c/domain/renaissance-home-campaigns';
import { campaignIndex, campaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { useKomi, useSession } from './context';
import { SHEET_CHANGE, StoreArt } from './common';
import { useExploreField } from './ExploreShared';
import { HOME_EDITORIAL_VIEWBOX } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { KOMI_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { RENAISSANCE_POSTER_ART } from '@koma-b2c/domain/renaissance-poster-art';
import { playCampaignTracks } from '@/components/ds/campaign-motion';

function useExposure() {
  const ref = useRef<HTMLDivElement>(null);
  const [exposed, setExposed] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const node = ref.current!;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let down = false;
    function refresh() {
      setReduced(media.matches);
      setExposed(visible && !down && document.hasFocus() && !document.hidden &&
        !document.querySelector('dialog[open]') && !node.closest('.kr-home')?.matches(':focus-within'));
    }
    function start() { down = true; refresh(); }
    function finish() { down = false; refresh(); }
    function blur() { down = false; setExposed(false); }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .5;
      refresh();
    }, { threshold: [.5], rootMargin: '-60px 0px -76px' });
    observer.observe(node);
    const events = ['visibilitychange', 'focusin', 'focusout', SHEET_CHANGE];
    events.forEach(name => document.addEventListener(name, refresh));
    window.addEventListener('focus', refresh);
    window.addEventListener('blur', blur);
    window.addEventListener('pointerdown', start, true);
    window.addEventListener('pointerup', finish, true);
    window.addEventListener('pointercancel', finish, true);
    media.addEventListener('change', refresh);
    refresh();
    return () => {
      observer.disconnect();
      events.forEach(name => document.removeEventListener(name, refresh));
      window.removeEventListener('focus', refresh);
      window.removeEventListener('blur', blur);
      window.removeEventListener('pointerdown', start, true);
      window.removeEventListener('pointerup', finish, true);
      window.removeEventListener('pointercancel', finish, true);
      media.removeEventListener('change', refresh);
    };
  }, []);
  return { ref, exposed, reduced };
}

export function RestaurantPosters({ campaigns }: { campaigns: RestaurantCampaign[] }) {
  const { go } = useKomi();
  const { data: { staticBanners } } = useSession();
  const { ref, exposed, reduced } = useExposure();
  const [selected, select] = useExploreField('poster', '');
  const [hover, setHover] = useState(false);
  const [failed, fail] = useState<string[]>([]);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const count = campaigns.length;
  const index = Math.max(0, campaigns.findIndex(c => c.store.id === selected));
  const { art, store, lines } = campaigns[index];
  const { geometry, tone, frame, photo, motion } = RENAISSANCE_POSTER_ART[art];
  const inks = KOMI_CAMPAIGN_INKS.tiles[tone];
  const stage = useRef<HTMLButtonElement>(null);
  const players = useRef<Animation[]>([]);
  const moving = exposed && !reduced && !staticBanners;
  const canPlay = useRef(false);
  useLayoutEffect(() => {
    canPlay.current = moving;
    players.current.forEach(player => {
      if (!moving && player.playState === 'running') player.pause();
      else if (moving && player.playState === 'paused') player.play();
    });
  }, [moving]);
  useLayoutEffect(() => {
    if (!stage.current || reduced || staticBanners) return;
    const active = playCampaignTracks(stage.current, motion.tracks, motion.duration);
    players.current = active;
    if (!canPlay.current) active.forEach(player => player.pause());
    return () => { active.forEach(player => player.cancel()); players.current = []; };
  }, [art, motion, reduced, staticBanners]);
  const palette = {
    '--poster-brand': inks.brand, '--poster-paper': inks.paper, '--poster-mint': inks.mint,
    '--poster-button': inks.button, '--poster-button-ink': inks.buttonText,
  } as CSSProperties;
  const running = count > 1 && exposed && !hover && !reduced && !staticBanners;
  const next = campaigns[campaignIndex(index, 1, count)].store.id;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => select(next), HOME_CAMPAIGN_HOLD_MS);
    return () => clearTimeout(timer);
  }, [running, next, select]);

  function turn(delta: number) {
    if (count > 1) select(campaigns[campaignIndex(index, delta, count)].store.id);
  }
  return <div ref={ref} className="kr-poster" role="region" aria-label="Restaurantes em destaque"
    data-running={running} onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }}
    onPointerLeave={() => setHover(false)}
    onKeyDown={e => {
      if (count > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        turn(e.key === 'ArrowRight' ? 1 : -1);
      }
    }}>
    <button ref={stage} className="kr-cover" data-theme={art} style={palette}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        swiped.current = false;
        drag.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => { drag.current = null; }}
      onPointerUp={e => {
        if (!drag.current || !e.isPrimary) return;
        const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
        drag.current = null;
        swiped.current = Math.max(Math.abs(dx), Math.abs(dy)) > 12;
        const direction = campaignSwipeDirection(dx, dy);
        if (direction) turn(direction);
      }}
      onClick={e => {
        if (swiped.current && e.detail) { swiped.current = false; return; }
        go('store', store.id);
      }}>
      <span className="kr-campaign-art" aria-hidden="true" key={art + '-art'}>
        {([
          ['backdrop', geometry.block, inks.panel, frame?.panelOpacity],
          ['arc', geometry.arc, inks.arc, frame?.arcOpacity],
        ] as const).map(([layer, path, fill, opacity]) =>
          <svg key={layer} data-motion-layer={layer} viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
            <path d={path} fill={fill} fillOpacity={opacity}/>
          </svg>)}
        <svg data-motion-layer="rule" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
          <path d={geometry.edge} stroke={inks.edge} strokeOpacity={frame?.lineOpacity ?? .7} strokeWidth={frame?.lineWidth ?? 1.2} fill="none"/>
        </svg>
        <span className="kr-campaign-shadow"/>
        {failed.includes(art) ? <StoreArt store={store}/> :
          <img alt="" data-motion-layer="food" draggable={false} fetchPriority="high" src={photo}
            onError={() => fail(old => [...old, art])}/>}
        <svg data-motion-layer="accent" viewBox={HOME_EDITORIAL_VIEWBOX} preserveAspectRatio="none" focusable="false">
          <path d={geometry.accent} stroke={inks.edge} strokeWidth="2" strokeLinecap="round" fill="none"/>
        </svg>
      </span>
      <span className="kr-cover-text" key={art + '-copy'}>
        <small data-motion-layer="benefit">{store.neighborhood}</small>
        <strong data-motion-layer="title">{lines[0]}{' '}<br/>{lines[1]}</strong>
        <span data-motion-layer="cta">Ver cardápio <ArrowRight size={16}/></span>
      </span>
    </button>
    {count > 1 && <div className="kr-cover-tools">
      <span className="kr-positions" aria-hidden>{campaigns.map((c, i) =>
        <i key={c.store.id} data-current={i === index}/>)}</span>
      <button onClick={() => turn(1)}>
        <span className="kr-read">Próximo cartaz, </span>
        <span aria-live={running ? 'off' : 'polite'}><span className="kr-read">{store.name} </span>{index + 1} / {count}</span>
        <ChevronRight size={17}/>
      </button>
    </div>}
  </div>;
}
