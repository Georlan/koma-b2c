'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ENTRY_V1_CANVAS, ENTRY_V1_DEFAULTS, ENTRY_V1_FRAMES, entryV1FrameAt, entryV1Timeline, type EntryV1Settings } from '@koma-b2c/domain/entry-v1';
import './entry-opening-v1.css';

const ROOT = '/brand/entry-v1/';
export const ENTRY_V1_WEB_FRAMES = ENTRY_V1_FRAMES.map(name => ROOT + name);
export const ENTRY_V1_WEB_STILL = ENTRY_V1_WEB_FRAMES[ENTRY_V1_WEB_FRAMES.length - 1];
const STILLS = [ENTRY_V1_WEB_STILL];
const STATIC_MS = 250;
const DECODE_BUDGET_MS = 280;

type Source = { frames: readonly string[]; width: number; height: number; durations?: readonly number[] };
export const ENTRY_V1_WEB_SOURCE: Source = { frames: ENTRY_V1_WEB_FRAMES, ...ENTRY_V1_CANVAS };

function decodeFrames(frames: readonly string[]) {
  if (!frames.length) return Promise.reject(new Error('Animação sem quadros.'));
  return Promise.all(frames.map(src => {
    const image = new Image();
    image.src = src;
    return image.decode();
  }));
}

/** Use the canonical clock for the approved master. Imported studies retain their original cadence. */
function sourceFrameAt(ms: number, settings: EntryV1Settings, source: Source) {
  const frame = entryV1FrameAt(ms, settings);
  const sourceDurations = source.durations;
  if (!sourceDurations) return frame;
  const movingDurations = sourceDurations.slice(0, -1);
  const frameTotal = movingDurations.reduce((total, duration) => total + duration, 0);
  const playback = entryV1Timeline(settings).frameMs * (ENTRY_V1_FRAMES.length - 1);
  if (ms >= playback || frameTotal <= 0) return { ...frame, index: source.frames.length - 1 };
  const nativeTime = ms / Math.max(1, playback) * frameTotal;
  let end = 0;
  const index = movingDurations.findIndex(duration => (end += duration) > nativeTime);
  return { ...frame, index: index < 0 ? source.frames.length - 1 : index };
}

export function EntryV1Player({
  settings, source = ENTRY_V1_WEB_SOURCE, fullScreen = false, onDone,
}: { settings: EntryV1Settings; source?: Source; fullScreen?: boolean; onDone: () => void }) {
  const [image, setImage] = useState<null | { src: string; index: number; mode: 'motion' | 'static' }>(null);
  const [exiting, setExiting] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { exitMs } = entryV1Timeline(settings);
  useEffect(() => {
    if (!settings.enabled) { onDone(); return; }
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = preference.matches || settings.reducedMotion;
    if (fullScreen && document.hidden) { onDone(); return; }
    let open = true;
    let decodeTimeout = 0;
    let finalTimeout = 0;
    let animationFrame = 0;
    let fading = false;
    let last = -1;
    let siblings: Array<[HTMLElement, boolean]> = [];
    if (fullScreen) {
      siblings = Array.from(root.current?.parentElement?.children ?? [])
        .filter((el): el is HTMLElement => el instanceof HTMLElement && el !== root.current && el.tagName !== 'SCRIPT')
        .map(el => [el, el.inert]);
      siblings.forEach(([el]) => { el.inert = true; });
    }
    function finish() {
      if (!open) return;
      open = false;
      onDone();
    }
    const skipOnUserInput = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Tab') finish();
    };
    const skipOnHidden = () => { if (document.hidden) finish(); };
    const skipOnReducedMotion = () => { if (preference.matches) finish(); };
    if (fullScreen) {
      window.addEventListener('keydown', skipOnUserInput);
      window.addEventListener('popstate', finish);
      window.addEventListener('hashchange', finish);
      document.addEventListener('visibilitychange', skipOnHidden);
      preference.addEventListener('change', skipOnReducedMotion);
      document.documentElement.removeAttribute('data-komi-entry-v1-pending');
    }
    function showStill(selectedSource = ENTRY_V1_WEB_SOURCE) {
      if (!open) return;
      const index = selectedSource.frames.length - 1;
      setImage({src: selectedSource.frames[index] ?? ENTRY_V1_WEB_STILL, index, mode: 'static'});
      finalTimeout = window.setTimeout(finish, STATIC_MS);
    }
    if (reduced) {
      showStill(source);
    } else {
      // Keep a static fallback warm even if one early frame fails; never wait indefinitely.
      void decodeFrames(STILLS).catch(() => {});
      let settled = false;
      function fallback() {
        if (!open || settled) return;
        settled = true;
        window.clearTimeout(decodeTimeout);
        showStill();
      }
      decodeTimeout = window.setTimeout(fallback, DECODE_BUDGET_MS);
      void decodeFrames(source.frames).then(() => {
        if (!open || settled) return;
        settled = true;
        window.clearTimeout(decodeTimeout);
        const start = performance.now();
        const timeline = entryV1Timeline(settings);
        function update(now: number) {
          if (!open) return;
          const current = sourceFrameAt(Math.max(0, now - start), settings, source);
          if (current.done) { finish(); return; }
          if (current.index !== last) {
            last = current.index;
            setImage({src: source.frames[last] ?? ENTRY_V1_WEB_STILL, index: last, mode: 'motion'});
          }
          if (!fading && current.opacity < 1) { fading = true; setExiting(true); }
          animationFrame = requestAnimationFrame(update);
        }
        update(start);
        finalTimeout = window.setTimeout(finish, timeline.totalMs + 40);
      }, fallback);
    }
    return () => {
      open = false;
      window.clearTimeout(decodeTimeout);
      window.clearTimeout(finalTimeout);
      cancelAnimationFrame(animationFrame);
      siblings.forEach(([el, inert]) => { el.inert = inert; });
      if (fullScreen) {
        window.removeEventListener('keydown', skipOnUserInput);
        window.removeEventListener('popstate', finish);
        window.removeEventListener('hashchange', finish);
        document.removeEventListener('visibilitychange', skipOnHidden);
        preference.removeEventListener('change', skipOnReducedMotion);
      }
    };
  }, [fullScreen, onDone, settings, source]);

  const style = {
    '--koma-entry-v1-bg': settings.background,
    '--koma-entry-v1-scale': settings.scale,
    '--koma-entry-v1-x': `${settings.offsetX * 100}%`,
    '--koma-entry-v1-y': `${settings.offsetY * 100}%`,
    '--koma-entry-v1-exit': `${exitMs}ms`,
  } as CSSProperties;
  return (
    <div ref={root} className="entry-v1" data-entry-fullscreen={fullScreen || undefined}
      data-testid="entry-v1" data-entry-frame={image?.index} data-entry-mode={image?.mode ?? 'loading'}
      data-entry-exiting={exiting || undefined} style={style}
      onPointerDown={fullScreen ? onDone : undefined} aria-hidden="true">
      {image && (
        // The approved whole frame is decorative. Do not transform its proportions.
        // eslint-disable-next-line @next/next/no-img-element
        <img className="entry-v1__art" alt="" width={source.width} height={source.height}
          draggable={false} src={image.src} onError={() => {
            if (image.src === ENTRY_V1_WEB_STILL) { onDone(); return; }
            setImage({src: ENTRY_V1_WEB_STILL, index: ENTRY_V1_WEB_FRAMES.length - 1, mode: 'static'});
          }} />
      )}
    </div>
  );
}

export function EntryOpeningV1({ onDone }: { onDone: () => void }) {
  const finish = useCallback(() => onDone(), [onDone]);
  return <EntryV1Player settings={ENTRY_V1_DEFAULTS} fullScreen onDone={finish} />;
}
