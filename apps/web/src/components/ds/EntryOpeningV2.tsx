'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { ENTRY_V2_ART, ENTRY_V2_BG, ENTRY_V2_DURATION_MS, ENTRY_V2_LAYERS, entryV2At } from '@koma-b2c/domain/entry-v2';
import './entry-opening-v2.css';

export const ENTRY_V2_WEB_DARK = '/brand/komi/komi-wordmark-dark.png';
export const ENTRY_V2_WEB_LIGHT = '/brand/komi/komi-wordmark-light.png';
export const ENTRY_V2_WEB_LAYERS = ENTRY_V2_LAYERS.map(id => '/brand/entry-v2/' + id + '.png');

const DECODE_LIMIT_MS = 270;
const STATIC_LIMIT_MS = 230;
const HANDOFF_START_MS = 1920;
function makeSamples() {
  const intervalCount = Math.ceil(ENTRY_V2_DURATION_MS / 1000 * 60);
  return Array.from({ length: intervalCount + 1 }, (_, index) => {
    const offset = index / intervalCount;
    const time = offset * ENTRY_V2_DURATION_MS;
    return { offset, time, ...entryV2At(time) };
  });
}

type Rect = { left: number; top: number; width: number; height: number };
type Tone = 'light' | 'dark';

function phase(t: number, start: number, end: number) {
  const p = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return p * p * (3 - 2 * p);
}

async function decode(src: string) {
  const image = new Image();
  image.src = src;
  return image.decode();
}

function translate(x: number, y: number, scale: number, rotate?: number) {
  return `translate3d(${x.toFixed(3)}px,${y.toFixed(3)}px,0) scale(${scale.toFixed(5)})${rotate === undefined ? '' : ` rotate(${rotate.toFixed(3)}deg)`}`;
}

export function EntryOpeningV2({
  onDone, fullScreen = true, labTheme = 'light', reduceMotion = false, speed = 1, seekMs,
}: { onDone: () => void; fullScreen?: boolean; labTheme?: Tone; reduceMotion?: boolean; speed?: number; seekMs?: number }) {
  const root = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const aura = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement>(null);
  const arrival = useRef<HTMLDivElement>(null);
  const fallback = useRef<HTMLImageElement>(null);
  const imageNodes = useRef<Map<string, HTMLImageElement>>(new Map());
  const playhead = useRef<number | undefined>(seekMs);
  const seekTracks = useRef<Animation[]>([]);
  useLayoutEffect(() => {
    playhead.current = seekMs;
    if (seekMs === undefined) return;
    seekTracks.current.forEach(animation => { animation.currentTime = seekMs / speed; });
  }, [seekMs, speed]);

  useLayoutEffect(() => {
    const stage = root.current;
    const mark = hero.current;
    const ground = backdrop.current;
    const glow = aura.current;
    const assembly = layers.current;
    const themed = arrival.current;
    const still = fallback.current;
    if (!stage || !mark || !ground || !glow || !assembly || !themed || !still) { onDone(); return; }

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduce = preference.matches || reduceMotion;
    const actual = fullScreen ? stage.parentElement?.querySelector<HTMLElement>('.local-header .komi-wordmark') : null;
    let siblings: Array<[HTMLElement, boolean]> = [];
    if (fullScreen) {
      if (document.hidden) { onDone(); return; }
      siblings = Array.from(stage.parentElement?.children ?? [])
        .filter((element): element is HTMLElement => element instanceof HTMLElement && element !== stage && element.tagName !== 'SCRIPT')
        .map(element => [element, element.inert]);
      siblings.forEach(([element]) => { element.inert = true; });
      document.documentElement.removeAttribute('data-komi-entry-v2-pending');
    }
    const stageBox = stage.getBoundingClientRect();
    const baseW = Math.min(stageBox.width * .72, 360);
    const baseH = baseW * ENTRY_V2_ART.height / ENTRY_V2_ART.width;
    const centerX = (stageBox.width - baseW) / 2;
    const centerY = stageBox.height * .47 - baseH / 2;
    const destination: Rect | undefined = actual?.getBoundingClientRect();
    const exactDestination = destination && destination.width > 0 && destination.height > 0 ? destination : undefined;
    const theme: Tone = fullScreen
      ? document.documentElement.getAttribute('data-koma-theme') === 'dark' ? 'dark' : 'light'
      : labTheme;
    const arrivalSrc = theme === 'dark' ? ENTRY_V2_WEB_DARK : ENTRY_V2_WEB_LIGHT;
    // Read the live asset for continuity. It already exists in this mounted header.
    themed.style.backgroundImage = actual ? getComputedStyle(actual).backgroundImage : `url("${arrivalSrc}")`;
    mark.style.width = `${baseW}px`;
    mark.style.height = `${baseH}px`;
    mark.style.transform = translate(centerX, centerY, 1);
    stage.dataset.entryV2Mode = 'loading';
    let alive = true;
    let started = false;
    let decodeLimit = 0;
    let deadline = 0;
    let activeTracks: Animation[] = [];

    function finish() {
      if (!alive) return;
      alive = false;
      onDone();
    }
    const changeVisibility = () => { if (document.hidden) finish(); };
    const changeMotion = () => { if (preference.matches) finish(); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape' || event.key === 'Tab') finish(); };
    const holdScroll = (event: WheelEvent) => { if (event.cancelable) event.preventDefault(); };
    const cancelOnExtentChange = () => {
      if (Math.abs(stageBox.width - stage.getBoundingClientRect().width) > 8 ||
        Math.abs(stageBox.height - stage.getBoundingClientRect().height) > 16) finish();
    };
    if (fullScreen) {
      window.addEventListener('keydown', key);
      window.addEventListener('popstate', finish);
      window.addEventListener('hashchange', finish);
      window.addEventListener('resize', cancelOnExtentChange);
      stage.addEventListener('wheel', holdScroll, { passive: false });
      document.addEventListener('visibilitychange', changeVisibility);
    }
    preference.addEventListener('change', changeMotion);

    function showStatic() {
      if (!alive || started) return;
      started = true;
      window.clearTimeout(decodeLimit);
      still!.src = ENTRY_V2_WEB_DARK;
      stage!.dataset.entryV2Mode = 'static';
      if (playhead.current === undefined) deadline = window.setTimeout(finish, STATIC_LIMIT_MS);
    }

    function start() {
      if (!alive || started) return;
      if (!mark || !ground || !glow || !assembly || !themed || !stage ||
        typeof mark.animate !== 'function' || (fullScreen && !exactDestination)) {
        showStatic(); return;
      }
      started = true;
      window.clearTimeout(decodeLimit);
      const dock = exactDestination;
      const relativeLeft = dock ? dock.left - stageBox.left : centerX;
      const relativeTop = dock ? dock.top - stageBox.top : centerY;
      const endScale = dock ? dock.width / baseW : 1;
      const alpha = dock && theme === 'light';
      const samples = makeSamples();
      const options: KeyframeAnimationOptions = { duration: ENTRY_V2_DURATION_MS / speed, fill: 'both' };
      const track = (element: HTMLElement, build: (sample: typeof samples[number]) => Keyframe) => {
        const animation = element.animate(samples.map(sample => ({ offset: sample.offset, ...build(sample) })), options);
        activeTracks.push(animation);
        return animation;
      };
      try {
        for (const id of ENTRY_V2_LAYERS) {
          const element = imageNodes.current.get(id);
          if (!element || !element.dataset.src) throw new Error('Missing opening layer');
          element.src = element.dataset.src;
          track(element, sample => {
            const item = sample.layers[id];
            return { opacity: item.opacity, transform: translate(item.x * baseW, item.y * baseH, item.scale, item.rotate) };
          });
        }
        const fade = (sample: typeof samples[number]) => dock ? phase(sample.time, HANDOFF_START_MS, ENTRY_V2_DURATION_MS) : sample.reveal;
        track(mark, sample => {
          const p = dock ? sample.dock : 0;
          const bend = Math.sin(Math.PI * p);
          return {
            transform: translate(
              centerX + (relativeLeft - centerX) * p + 15 * bend,
              centerY + (relativeTop - centerY) * p - Math.min(50, stageBox.height * .075) * bend,
              1 + (endScale - 1) * p,
            ),
            opacity: 1 - fade(sample),
          };
        });
        track(assembly, sample => ({ opacity: alpha ? 1 - sample.handoff : 1 }));
        track(themed, sample => ({ opacity: alpha ? sample.handoff : 0 }));
        track(glow, sample => ({ opacity: sample.glow * (1 - sample.reveal), transform: translate(0, 0, .84 + .34 * sample.glow) }));
        const veil = track(ground, sample => ({ opacity: 1 - sample.reveal }));
        if (actual) track(actual, sample => ({ opacity: fade(sample) }));
        const position = playhead.current;
        if (position !== undefined) {
          // Seeking applies to the already compiled tracks instead of rebuilding keyframes.
          seekTracks.current = activeTracks;
          activeTracks.forEach(animation => { animation.pause(); animation.currentTime = position / speed; });
        } else {
          const commonStart = document.timeline?.currentTime;
          if (typeof commonStart === 'number') activeTracks.forEach(animation => { animation.startTime = commonStart + 14; });
          void veil.finished.then(finish, () => {});
          deadline = window.setTimeout(finish, ENTRY_V2_DURATION_MS / speed + 90);
        }
        stage.dataset.entryV2Mode = 'motion';
      } catch {
        activeTracks.forEach(animation => animation.cancel());
        activeTracks = [];
        started = false;
        showStatic();
      }
    }

    if (reduce) showStatic();
    else {
      // Preflight warms these exact URLs. The independent fallback budget covers failures
      // after JS has loaded without ever delaying an ordinary, non-QA entry.
      decodeLimit = window.setTimeout(showStatic, DECODE_LIMIT_MS);
      const required = theme === 'light' && exactDestination ? [...ENTRY_V2_WEB_LAYERS, arrivalSrc] : ENTRY_V2_WEB_LAYERS;
      void Promise.all(required.map(decode)).then(start, showStatic);
    }

    return () => {
      alive = false;
      window.clearTimeout(decodeLimit);
      window.clearTimeout(deadline);
      activeTracks.forEach(animation => animation.cancel());
      seekTracks.current = [];
      siblings.forEach(([element, inert]) => { element.inert = inert; });
      preference.removeEventListener('change', changeMotion);
      if (fullScreen) {
        window.removeEventListener('keydown', key);
        window.removeEventListener('popstate', finish);
        window.removeEventListener('hashchange', finish);
        window.removeEventListener('resize', cancelOnExtentChange);
        stage.removeEventListener('wheel', holdScroll);
        document.removeEventListener('visibilitychange', changeVisibility);
      }
    };
  }, [fullScreen, labTheme, onDone, reduceMotion, speed]);

  return (
    <div ref={root} className="entry-v2" data-entry-v2-fullscreen={fullScreen || undefined}
      data-testid="entry-v2" style={{ '--koma-entry-v2-background': ENTRY_V2_BG } as CSSProperties}
      onPointerDown={fullScreen ? onDone : undefined} aria-hidden="true">
      <div ref={backdrop} className="entry-v2__backdrop" />
      <div ref={aura} className="entry-v2__aura" />
      <div ref={hero} className="entry-v2__hero">
        <div ref={layers} className="entry-v2__layers">
          {ENTRY_V2_LAYERS.map((id, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={id} ref={image => { if (image) imageNodes.current.set(id, image); else imageNodes.current.delete(id); }}
              alt="" draggable={false} className="entry-v2__layer" data-entry-v2-layer={id}
              data-src={ENTRY_V2_WEB_LAYERS[index]} />
          ))}
        </div>
        <div ref={arrival} className="entry-v2__arrival" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={fallback} className="entry-v2__still" alt="" onError={onDone} />
      </div>
    </div>
  );
}
