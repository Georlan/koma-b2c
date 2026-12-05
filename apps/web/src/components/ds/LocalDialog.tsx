'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function LocalDialog({ label, onClose, children, sheet = false, className, id, dismissOnBackdrop = false }: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  sheet?: boolean; className?: string; id?: string; dismissOnBackdrop?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      id={id}
      onClick={dismissOnBackdrop ? (event) => {
        if (event.target !== event.currentTarget) return;
        const r = event.currentTarget.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onClose();
      } : undefined}
      className={`local-dialog koma-sheet-in${sheet ? ' local-dialog-sheet' : ''}${className ? ' ' + className : ''}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}
