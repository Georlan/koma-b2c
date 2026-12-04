'use client';

import { useRef, type PointerEvent } from 'react';

export function LocalSheetHandle({ onDismiss }: { onDismiss: () => void }) {
  const gesture = useRef<{ id: number; start: number; panel: HTMLDialogElement } | null>(null);
  function start(event: PointerEvent<HTMLDivElement>) {
    const panel = event.currentTarget.closest('dialog');
    if (!event.isPrimary || event.button !== 0 || !panel) return;
    panel.getAnimations().filter(a => a instanceof CSSAnimation).forEach(a => a.finish());
    panel.style.transition = 'none';
    gesture.current = { id: event.pointerId, start: event.clientY, panel };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (g?.id === event.pointerId) g.panel.style.translate = `0 ${Math.max(0, event.clientY - g.start)}px`;
  }
  function end(event: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (g?.id !== event.pointerId) return;
    gesture.current = null;
    if (event.type === 'pointerup' && event.clientY - g.start > 80) { onDismiss(); return; }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    g.panel.style.transition = reduce ? 'none' : 'translate 180ms cubic-bezier(.22,1,.36,1)';
    g.panel.style.translate = '';
  }
  return <div className="komi-preferences-grab" aria-hidden="true" onPointerDown={start} onPointerMove={move}
    onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}><span /></div>;
}
