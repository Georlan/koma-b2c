import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, Pause } from 'lucide-react';
import type { RestaurantCampaign } from '@koma-b2c/domain/restaurant-home';
import { campaignIndex, campaignSwipeDirection, HOME_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';
import { useKomi } from './context';
import { SHEET_CHANGE, StoreArt } from './common';
import { useExploreField } from './ExploreShared';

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
  const { ref, exposed, reduced } = useExposure();
  const [selected, select] = useExploreField('poster', '');
  const [paused, pause] = useExploreField('paused', false);
  const [hover, setHover] = useState(false);
  const [failed, fail] = useState<string[]>([]);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const count = campaigns.length;
  const index = Math.max(0, campaigns.findIndex(c => c.store.id === selected));
  const { art, store, lines } = campaigns[index];
  const running = count > 1 && exposed && !hover && !reduced && !paused;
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
    onFocus={e => {
      // A keyboard user may be reading a cartaz. Leaving focus must not restart the rotation.
      if (!e.currentTarget.contains(e.relatedTarget) && e.target.matches(':focus-visible')) pause(true);
    }}
    onKeyDown={e => {
      if (count > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        turn(e.key === 'ArrowRight' ? 1 : -1);
      }
    }}>
    <button className="kr-cover" data-theme={art}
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
      {failed.includes(art) ? <StoreArt store={store}/> :
        <img alt="" key={art} draggable={false} fetchPriority="high" src={'/renaissance/home/' + art + '.webp'}
          onError={() => fail(old => [...old, art])}/>}
      <span className="kr-cover-text">
        <small>{store.neighborhood}</small>
        <strong>{lines[0]}{' '}<br/>{lines[1]}</strong>
        <span>Ver cardápio <ArrowRight size={16}/></span>
      </span>
    </button>
    {count > 1 && <div className="kr-cover-tools">
      {!reduced && <button onClick={() => pause(!paused)}>
        {!paused && <Pause size={13} fill="currentColor"/>}{paused ? 'Retomar' : 'Pausar'} rotação
      </button>}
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
