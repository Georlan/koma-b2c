import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { homeBannerDestination, homeBannerSlides, RENAISSANCE_HOME_BANNER_ART, type HomeBannerArt, type HomeBannerSlide, type RestaurantCampaign } from '@koma-b2c/domain/renaissance-home-campaigns';
import { campaignIndex, campaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { useKomi, useSession } from './context';
import { SHEET_CHANGE, StoreArt } from './common';
import { useExploreField } from './ExploreShared';
import { HOME_EDITORIAL_VIEWBOX } from '@koma-b2c/domain/prototype-home-editorial-geometry';
import { KOMI_CAMPAIGN_INKS } from '@koma-b2c/design-tokens/komi-consumer';
import { RENAISSANCE_POSTER_ART } from '@koma-b2c/domain/renaissance-poster-art';
import { playCampaignTracks } from '@/components/ds/campaign-motion';

function useExposure(ready: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [exposed, setExposed] = useState(false);
  const [canRotate, setCanRotate] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    if (!ready || !ref.current) return;
    const node = ref.current;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const pointers = new Set<number>();
    let frame = 0;
    function refresh() {
      setReduced(media.matches);
      const active = document.activeElement;
      // Focus and a held pointer pause automatic navigation, not the artwork of a manually chosen card.
      const reading = active?.matches(':focus-visible') && active.closest('.kr-home') && !active.closest('.kr-header');
      const exposed = visible && document.hasFocus() && !document.hidden && !document.querySelector('dialog[open]');
      setExposed(exposed);
      setCanRotate(exposed && pointers.size === 0 && !reading);
    }
    function afterFocus() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(refresh);
    }
    function start(event: PointerEvent) { pointers.add(event.pointerId); refresh(); }
    function finish(event: PointerEvent) { pointers.delete(event.pointerId); refresh(); afterFocus(); }
    function blur() {
      window.cancelAnimationFrame(frame);
      pointers.clear();
      setExposed(false);
      setCanRotate(false);
    }
    function visibility() {
      if (document.hidden) pointers.clear();
      refresh();
    }
    const filters=node.closest('.kr-home')?.querySelector<HTMLElement>('.kr-home-filters');
    let observer:IntersectionObserver|undefined;
    let occluded=-1;
    function observe(){
      const inset=filters ? filters.offsetHeight+(parseFloat(getComputedStyle(filters).top)||0) : 0;
      if(inset===occluded)return;
      occluded=inset;
      observer?.disconnect();
      observer=new IntersectionObserver(([entry])=>{
        visible=entry.intersectionRatio>=.5;
        refresh();
      },{threshold:[.5],rootMargin:`-${inset}px 0px -76px`});
      observer.observe(node.querySelector('.kr-cover-window') ?? node);
    }
    observe();
    const resize=new ResizeObserver(observe);
    if(filters)resize.observe(filters);
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener(SHEET_CHANGE, refresh);
    const focusEvents = ['focusin', 'focusout', 'keydown'];
    focusEvents.forEach(name => document.addEventListener(name, afterFocus));
    window.addEventListener('focus', refresh);
    window.addEventListener('blur', blur);
    window.addEventListener('pointerdown', start, true);
    window.addEventListener('pointerup', finish, true);
    window.addEventListener('pointercancel', finish, true);
    window.addEventListener('lostpointercapture', finish, true);
    media.addEventListener('change', refresh);
    refresh();
    return () => {
      observer?.disconnect();
      resize.disconnect();
      window.cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', visibility);
      document.removeEventListener(SHEET_CHANGE, refresh);
      focusEvents.forEach(name => document.removeEventListener(name, afterFocus));
      window.removeEventListener('focus', refresh);
      window.removeEventListener('blur', blur);
      window.removeEventListener('pointerdown', start, true);
      window.removeEventListener('pointerup', finish, true);
      window.removeEventListener('pointercancel', finish, true);
      window.removeEventListener('lostpointercapture', finish, true);
      media.removeEventListener('change', refresh);
    };
  }, [ready]);
  return { ref, exposed, canRotate, reduced };
}

function Peek({ slide, side }: { slide: HomeBannerSlide; side: 'left' | 'right' }) {
  const recipe = 'editorial' in slide ? RENAISSANCE_POSTER_ART[slide.editorial.art] : null;
  return <span aria-hidden="true" className="kr-cover-peek" data-side={side}
    style={{backgroundColor: recipe ? KOMI_CAMPAIGN_INKS.tiles[recipe.tone].brand : undefined}}>
    <img src={'artwork' in slide ? slide.artwork.image : recipe?.photo} alt="" draggable={false}/>
  </span>;
}

export function RestaurantPosters({ campaigns, artwork = RENAISSANCE_HOME_BANNER_ART, suspended = false }: {
  campaigns: readonly RestaurantCampaign[]; artwork?: readonly HomeBannerArt[]; suspended?: boolean;
}) {
  const { go, catalog, city, guideStudy } = useKomi();
  const { data: { staticBanners } } = useSession();
  const [selected, select] = useExploreField('poster', '');
  const [hover, setHover] = useState(false);
  const [failed, fail] = useState<string[]>([]);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const filtered = homeBannerSlides(campaigns, guideStudy ? artwork : artwork.filter(art=>art.link!=='#guide'), catalog, city).filter(c => !('artwork' in c) || !failed.includes(c.key));
  const slides = filtered.length ? filtered : homeBannerSlides(campaigns, [], catalog, city);
  const count = slides.length;
  const { ref, exposed, canRotate, reduced } = useExposure(count > 0);
  const index = Math.max(0, slides.findIndex(c => c.key === selected));
  const slide = slides[index];
  const { art, store, lines } = slide && 'editorial' in slide ? slide.editorial : {};
  const flat = slide && 'artwork' in slide ? slide.artwork : null;
  const { geometry, tone, frame, photo, motion } = RENAISSANCE_POSTER_ART[art ?? 'brasa'];
  const inks = KOMI_CAMPAIGN_INKS.tiles[tone];
  const stage = useRef<HTMLButtonElement>(null);
  const players = useRef<Animation[]>([]);
  const moving = !suspended && exposed && !reduced && !staticBanners;
  const canPlay = useRef(false);
  useLayoutEffect(() => {
    canPlay.current = moving;
    players.current.forEach(player => {
      if (!moving && player.playState === 'running') player.pause();
      else if (moving && player.playState === 'paused') player.play();
    });
  }, [moving]);
  useLayoutEffect(() => {
    if (!stage.current || !art || reduced || staticBanners) return;
    const active = playCampaignTracks(stage.current, motion.tracks, motion.duration);
    players.current = active;
    if (!canPlay.current) active.forEach(player => player.pause());
    return () => { active.forEach(player => player.cancel()); players.current = []; };
  }, [art, motion, reduced, staticBanners]);
  const palette = {
    '--poster-brand': inks.brand, '--poster-paper': inks.paper, '--poster-mint': inks.mint,
    '--poster-button': inks.button, '--poster-button-ink': inks.buttonText,
  } as CSSProperties;
  const running = !suspended && count > 1 && canRotate && !hover && !reduced && !staticBanners;
  const next = slides[campaignIndex(index, 1, count)]?.key;
  useEffect(() => {
    if (!running || !next) return;
    const timer = setTimeout(() => select(next), HOME_CAMPAIGN_HOLD_MS);
    return () => clearTimeout(timer);
  }, [running, next, select]);

  function turn(delta: number) {
    if (count > 1) select(slides[campaignIndex(index, delta, count)].key);
  }
  if (!slide) return null;
  return <div ref={ref} className="kr-poster" role="region" aria-label={flat ? "Campanhas do KÔMI" : "Restaurantes em destaque"}
    data-running={running} data-animate={moving} onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }}
    onPointerLeave={() => setHover(false)}
    onKeyDown={e => {
      if (count > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        turn(e.key === 'ArrowRight' ? 1 : -1);
      }
    }}>
    <div className="kr-cover-window" data-peek={count > 1}>
      {count > 1 && (['left','right'] as const).map(side => {
        const adjacent = slides[campaignIndex(index, side === 'left' ? -1 : 1, count)];
        return <Peek key={side + adjacent.key} slide={adjacent} side={side}/>;
      })}
      <button ref={stage} className="kr-cover" data-theme={art} data-full-art={!!flat} style={palette}
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        swiped.current = false;
        drag.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => { drag.current = null; }}
      onLostPointerCapture={() => { drag.current = null; }}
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
        if (store) go('store', store.id);
        else if (flat) {
          const target = homeBannerDestination(flat.link);
          if (target?.to === 'store') go('store', target.id);
          else if (target) go(target.to);
        }
      }}>
      {flat ? <span key={slide.key} className="kr-cover-full">
        <img alt={flat.alt} src={flat.image} draggable={false} onError={() => fail(old => [...old, slide.key])}/>
      </span> : store && art && lines && <>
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
      </>}
      </button>
    </div>
    {count > 1 && <div className="kr-cover-tools">
      <span className="kr-positions" aria-hidden>{slides.map((c, i) =>
        <i key={c.key} data-current={i === index}/>)}</span>
      <button onClick={() => turn(1)}>
        <span className="kr-read">Próximo cartaz, </span>
        <span aria-live={running ? 'off' : 'polite'}><span className="kr-read">{flat?.alt ?? store?.name} </span>{index + 1} / {count}</span>
        <ChevronRight size={17}/>
      </button>
    </div>}
  </div>;
}
