'use client';

import { useEffect, useRef, useState } from 'react';
import { EMPTY_HOME_PERSONAL, HOME_PERSONAL_KEY, readHomePersonal, type HomePersonal } from '@koma-b2c/domain/prototype-home-personal';

export function useHomePersonal() {
  const [personal, setPersonal] = useState(EMPTY_HOME_PERSONAL);
  const current = useRef(personal);
  const memoryOnly = useRef(false);

  useEffect(() => {
    function sync() {
      if (memoryOnly.current) return;
      try {
        current.current = readHomePersonal(JSON.parse(localStorage.getItem(HOME_PERSONAL_KEY) ?? 'null'));
        setPersonal(current.current);
      } catch { /* Keep the current session usable. */ }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === HOME_PERSONAL_KEY || event.key === null) sync();
    }
    sync();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  function updatePersonal(change: (previous: HomePersonal) => HomePersonal) {
    let previous = current.current;
    if (!memoryOnly.current) {
      try {
        const saved = localStorage.getItem(HOME_PERSONAL_KEY);
        if (saved) previous = readHomePersonal(JSON.parse(saved));
      } catch { /* Continue with the current state. */ }
    }
    const next = change(previous);
    current.current = next;
    setPersonal(next);
    try {
      localStorage.setItem(HOME_PERSONAL_KEY, JSON.stringify(next));
      memoryOnly.current = false;
    } catch {
      memoryOnly.current = true;
    }
  }
  return { personal, updatePersonal };
}
