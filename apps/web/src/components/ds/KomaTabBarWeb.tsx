'use client';

import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { DOCK, dockContour, dockGlyphFrame, dockSpring } from '@koma-b2c/domain/prototype-dock-motion';
import { KomaIcon, type KomaIconName } from './KomaIcon';

export interface KomaTabItem {
  id: string;
  label: string;
  badgeCount?: number;
  icon: KomaIconName;
}

export function KomaTabBarWeb({ items, activeId, onSelect }: {
  items: KomaTabItem[]; activeId: string; onSelect: (id: string) => void;
}) {
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === activeId));
  const count = items.length || 5;
  const nav = useRef<HTMLElement>(null);
  const position = useRef(activeIndex);
  const journey = useRef({ source: activeIndex, target: activeIndex });
  const draw = useRef<(value: number) => void>(() => {});

  useLayoutEffect(() => {
    const root = nav.current;
    if (!root) return;
    const circle = root.querySelector<SVGCircleElement>('[data-dock-indicator]')!;
    const fill = root.querySelector<SVGPathElement>('[data-dock-fill]')!;
    const cut = root.querySelector<SVGPathElement>('[data-dock-cut]')!;
    const bar = root.querySelector<HTMLElement>('.komi-dock-grid')!;
    const icons = Array.from(root.querySelectorAll<HTMLElement>('.komi-dock-icon'));
    let width = 0, trackWidth = 0;
    draw.current = (value) => {
      position.current = value;
      if (!width) return;
      root.dataset.dockMeasured = 'true';
      const x = (width - trackWidth) / 2 + (value + .5) * trackWidth / count;
      const top = dockContour(width, x);
      circle.setAttribute('cx', String(x));
      cut.setAttribute('d', top);
      fill.setAttribute('d', `${top}V${DOCK.row}H0Z`);
      for (const [index, icon] of icons.entries()) {
        const { source, target } = journey.current;
        const { lift, opacity } = dockGlyphFrame(index, value, source, target, trackWidth / count);
        icon.style.opacity = String(opacity);
        icon.style.transform = `translate3d(0,${-DOCK.rise * lift}px,0)`;
        icon.toggleAttribute('data-on-disc', lift > .88);
      }
    };
    const measure = () => {
      width = root.clientWidth;
      trackWidth = bar.clientWidth;
      draw.current(position.current);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [count]);

  useLayoutEffect(() => {
    journey.current = { source: journey.current.target, target: activeIndex };
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function snap() { cancelAnimationFrame(frame); draw.current(activeIndex); }
    const change = () => { if (media.matches) snap(); };
    media.addEventListener('change', change);
    const from = position.current;
    if (media.matches || Math.abs(from - activeIndex) < .001) snap();
    else {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / DOCK.duration);
        draw.current(from + (activeIndex - from) * dockSpring(t));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    return () => { cancelAnimationFrame(frame); media.removeEventListener('change', change); };
  }, [activeIndex]);

  return <nav ref={nav} className="komi-dock" aria-label="Navegação principal do aplicativo">
    <div className="komi-dock-panel" aria-hidden="true">
      <svg width="100%" height={DOCK.row + DOCK.rise} className="komi-dock-contour" focusable="false">
        <g transform={`translate(0 ${DOCK.rise})`}>
          <path data-dock-fill fill="var(--koma-surface-panel)" />
          <path data-dock-cut fill="none" stroke="var(--koma-border-default)" />
        </g>
        <circle className="komi-dock-disc" data-dock-indicator r={DOCK.size / 2} cy={DOCK.rise} />
      </svg>
    </div>
    <div className="komi-dock-grid" role="tablist" aria-label="Seções do aplicativo"
      style={{ '--komi-dock-count': count } as CSSProperties}>
      {items.map((item) => {
        const selected = item.id === activeId;
        return <button key={item.id} type="button" role="tab" className="komi-dock-tab" id={`local-tab-${item.id}`}
          aria-controls={selected ? `local-panel-${item.id}` : undefined} tabIndex={selected ? 0 : -1}
          aria-selected={selected} aria-label={item.badgeCount ? `${item.label} (${item.badgeCount})` : item.label}
          onClick={() => onSelect(item.id)}
          onKeyDown={(event) => {
            const target = event.key === 'ArrowRight' ? (activeIndex + 1) % count
              : event.key === 'ArrowLeft' ? (activeIndex + count - 1) % count
              : event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : undefined;
            if (target === undefined) return;
            event.preventDefault();
            onSelect(items[target].id);
            document.getElementById(`local-tab-${items[target].id}`)?.focus();
          }}>
          <span className="komi-dock-icon"><KomaIcon name={item.icon} size={22} treatment="outline" /></span>
          <span className="komi-dock-label koma-num">
            {item.label}{item.badgeCount ? ` (${item.badgeCount})` : ''}
          </span>
        </button>;
      })}
    </div>
    <div className="komi-dock-safe" aria-hidden="true" />
  </nav>;
}
