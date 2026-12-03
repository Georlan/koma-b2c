'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function LocalDialog({ label, onClose, children, sheet = false }: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  sheet?: boolean;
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
      className={`local-dialog koma-sheet-in${sheet ? ' local-dialog-sheet' : ''}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {children}
    </dialog>
  );
}
