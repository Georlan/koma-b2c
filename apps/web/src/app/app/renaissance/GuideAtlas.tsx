'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Crosshair, List, MapPin, Maximize, Minus, Plus } from 'lucide-react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { getStoreStatus } from '@koma-b2c/domain/prototype-explore';
import { komiAtlasCity, projectAtlas, type AtlasPoint, type AtlasShape } from './guide-atlas-data';
import { GuideArt, GuideClubBadge, useExploreField } from './ExploreShared';
import { Save, Status } from './common';
import { useKomi } from './context';
import { KomaIcon, komaCategoryIcon } from '@/components/ds/KomaIcon';
import { resolveBrowsePosition } from '@koma-b2c/domain/prototype-browse-location';

type Point = { x: number; y: number };
type Camera = Point & { zoom: number };
const pendingAtlases = new Map<string, Promise<AtlasShape>>();
function loadAtlas(file: string) {
  const previous = pendingAtlases.get(file);
  if (previous) return previous;
  const pending = fetch('/renaissance/atlas/' + file + '.json').then(r => {
    if (!r.ok) throw Error('Mapa indisponível');
    return r.json() as Promise<AtlasShape>;
  }).catch(error => {
    pendingAtlases.delete(file);
    throw error;
  });
  pendingAtlases.set(file, pending);
  return pending;
}
const initial: Camera = { x: 500, y: 500, zoom: 1 };
const bound = (value: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, value));
function move(camera: Camera, dx: number, dy: number): Camera {
  const half = 500 / camera.zoom;
  return { zoom: camera.zoom, x: bound(camera.x + dx, half, 1000 - half), y: bound(camera.y + dy, half, 1000 - half) };
}

export function GuideAtlas({ city, points, selected, select, onList }: {
  city: string; points: AtlasPoint[]; selected?: string; select: (id: string) => void; onList: () => void;
}) {
  const asset = komiAtlasCity(city);
  const [atlas, setAtlas] = useState<AtlasShape>();
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
  const [camera, setCamera] = useExploreField<Camera>('atlasCamera', initial);
  const [position, positionAt] = useState<Point>();
  const [location, setLocation] = useState('');
  const drag = useRef<{ id: number; x: number; y: number; width: number; height: number; camera: Camera } | null>(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    if (!asset) return;
    let active = true;
    loadAtlas(asset.file).then(data => { if (active) setAtlas(data); })
      .catch(() => { if (active) fail(true); });
    return () => { active = false; };
  }, [asset, attempt]);
  const scale = 1000 / camera.zoom;
  const left = camera.x - scale / 2;
  const top = camera.y - scale / 2;
  const screen = (p: Point) => ({ left: (p.x - left) * 100 / scale + '%', top: (p.y - top) * 100 / scale + '%' });
  const inFrame = ({ x, y }: Point, margin = 0) => x >= left + margin && x <= left + scale - margin && y >= top + margin && y <= top + scale - margin;
  const visiblePoints = points.filter(p => inFrame(p, scale * .08));
  function zoom(by: number) {
    setCamera(move({ ...camera, zoom: bound(camera.zoom + by, 1, 2.8) }, 0, 0));
  }
  function locate() {
    if (!asset || !navigator.geolocation) return setLocation('Localização indisponível. O mapa continua na cidade escolhida.');
    setLocation('Buscando sua localização…');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (!mounted.current) return;
      const result = resolveBrowsePosition(coords);
      if (result.state !== 'found' || result.location.city !== city) {
        setLocation('O GPS não encontrou um ponto preciso nesta cidade.'); return;
      }
      const p = projectAtlas(result.location.point, asset.bounds);
      if (!p) { setLocation('Você está fora da área deste mapa.'); return; }
      positionAt(p);
      setCamera(move({ ...p, zoom: 1.9 }, 0, 0));
      setLocation('Sua posição foi marcada no mapa.');
    }, () => { if (mounted.current) setLocation('Não foi possível usar o GPS. O mapa continua na cidade escolhida.'); },
    { timeout: 7000, maximumAge: 60000 });
  }
  function start(e: PointerEvent<SVGSVGElement>) {
    if (camera.zoom <= 1 || e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, width: rect.width, height: rect.height, camera };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  return <section className="kr-atlas" aria-label="Mapa de restaurantes" tabIndex={atlas ? 0 : undefined}
    aria-description="Use as setas para mover o mapa depois de aproximar."
    onKeyDown={e => {
      if (e.target !== e.currentTarget || camera.zoom <= 1) return;
      const delta = { ArrowLeft: [-55,0], ArrowRight: [55,0], ArrowUp: [0,-55], ArrowDown: [0,55] }[e.key];
      if (delta) { e.preventDefault(); setCamera(move(camera, delta[0]!, delta[1]!)); }
    }}>
    <div className="kr-atlas-surface">
      {atlas && <svg aria-hidden="true" viewBox={`${left} ${top} ${scale} ${scale}`} preserveAspectRatio="none"
        data-zoomed={camera.zoom > 1 || undefined} onPointerDown={start}
        onPointerMove={e => {
          const p = drag.current;
          if (p?.id === e.pointerId) setCamera(move(p.camera, (p.x - e.clientX) * scale / p.width, (p.y - e.clientY) * scale / p.height));
        }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
        <path className="kr-atlas-water" d={atlas.water}/>
        <path className="kr-atlas-lanes" d={atlas.lanes}/>
        <path className="kr-atlas-roads" d={atlas.roads}/>
        {camera.zoom >= 1.5 && atlas.labels.filter(([x, y]) => inFrame({x,y}, 25)).map(([x,y,name]) =>
          <text key={name} className="kr-atlas-road-name" x={x} y={y} fontSize={29 / camera.zoom}>{name}</text>)}
      </svg>}
      {atlas && <div className="kr-atlas-pins" role="group" aria-label="Restaurantes no mapa">
        {visiblePoints.map(({ store, ...p }) => <button key={store.id} style={screen(p)} type="button"
          aria-label={store.name} aria-pressed={store.id === selected} onClick={() => select(store.id)}
          data-available={getStoreStatus(store) === 'pedidos' || undefined}>
          <span><KomaIcon name={komaCategoryIcon(store.category)} size={18} treatment="outline"/></span>
        </button>)}
        {position && inFrame(position) && <i className="kr-atlas-you" style={screen(position)} aria-hidden="true"/>}
      </div>}
      {!atlas && <div className="kr-atlas-unavailable">
        <MapPin size={26} aria-hidden="true"/>
        <p role="status">{failed ? 'Não foi possível carregar o mapa.' : 'Carregando mapa…'}</p>
        {failed && <div className="kr-row"><button className="kr-btn secondary" onClick={() => { fail(false); retry(attempt + 1); }}>Tentar de novo</button>
          <button className="kr-btn secondary" onClick={onList}>Abrir Guia</button></div>}
      </div>}
      {atlas && <>
        <span className="kr-atlas-demo">Pinos de teste</span>
        <div className="kr-atlas-controls" role="group" aria-label="Controles do mapa">
          <button aria-label="Aproximar mapa" disabled={camera.zoom >= 2.8} onClick={() => zoom(.45)}><Plus size={19}/></button>
          <button aria-label="Afastar mapa" disabled={camera.zoom <= 1} onClick={() => zoom(-.45)}><Minus size={19}/></button>
          <button aria-label="Centralizar na cidade" title="Centralizar na cidade" onClick={() => { setCamera(initial); setLocation(''); }}><Maximize size={18}/></button>
          <button aria-label="Mostrar minha posição" title="Mostrar minha posição" onClick={locate}><Crosshair size={18}/></button>
        </div>
        <a className="kr-atlas-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
      </>}
    </div>
    {location && <p className="kr-atlas-location" role="status">{location}</p>}
  </section>;
}

export function GuideDrawer({ store, expanded, total, toggle, club }: {
  store?: PrototypeRestaurant; expanded: boolean; total: number; toggle: () => void; club?: boolean;
}) {
  const { go } = useKomi();
  const gesture = useRef<number | null>(null);
  const dragged = useRef(false);
  return <section className="kr-atlas-drawer" aria-label="Lugares no Guia">
    <button className="kr-atlas-handle" aria-expanded={expanded} aria-controls="kr-atlas-guide-list"
      onPointerDown={e => { gesture.current = e.clientY; dragged.current = false; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerUp={e => {
        const dy = gesture.current === null ? 0 : e.clientY - gesture.current;
        gesture.current = null;
        if ((!expanded && dy < -26) || (expanded && dy > 26)) { dragged.current = true; toggle(); }
      }} onPointerCancel={() => { gesture.current = null; }}
      onClick={() => { if (dragged.current) dragged.current = false; else toggle(); }}>
      <List size={18} aria-hidden="true"/>{expanded ? 'Recolher lista do Guia' : 'Ver lista do Guia'}<small>{total} {total === 1 ? 'lugar' : 'lugares'}</small>
    </button>
    {!expanded && store && <div className="kr-atlas-venue">
      <button className="kr-atlas-ficha" onClick={() => go('store', store.id)}>
        <GuideArt store={store} eager/>
        <span><strong>{store.name}</strong><small>{store.neighborhood} · {store.category}</small>
          <Status store={store}/>{club && <GuideClubBadge/>}<small className="kr-atlas-ver-ficha">Ver ficha <span aria-hidden="true">↗</span></small></span>
      </button>
      <Save store={store}/>
    </div>}
  </section>;
}
