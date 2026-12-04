'use client';

import { useEffect, useRef, useState } from 'react';
import {
  createJournalEntry, EMPTY_JOURNAL, JOURNAL_KEY, readJournal, toggleJournalFavorite,
  type JournalDraft, type JournalState,
} from '@koma-b2c/domain/prototype-journal';

export function useConsumerJournal() {
  const [journal, setJournal] = useState<JournalState>(EMPTY_JOURNAL);
  const current = useRef(journal);
  const pendingLocalWrite = useRef(false);

  useEffect(() => {
    function sync() {
      if (pendingLocalWrite.current) return;
      try {
        current.current = readJournal(JSON.parse(localStorage.getItem(JOURNAL_KEY) ?? 'null'));
        setJournal(current.current);
      } catch { /* The journal still works in the current session. */ }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === JOURNAL_KEY || event.key === null) sync();
    }
    sync();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  function update(mutate: (previous: JournalState) => JournalState) {
    let previous = current.current;
    if (!pendingLocalWrite.current) {
      try {
        const saved = localStorage.getItem(JOURNAL_KEY);
        if (saved) previous = readJournal(JSON.parse(saved));
      } catch { /* Retain in-memory records. */ }
    }
    current.current = mutate(previous);
    setJournal(current.current);
    try {
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(current.current));
      pendingLocalWrite.current = false;
    } catch {
      pendingLocalWrite.current = true;
    }
  }

  function addVisit(draft: JournalDraft) {
    const entry = createJournalEntry(draft, globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36));
    if (!entry) return false;
    update(previous => ({ ...previous, entries: [entry, ...previous.entries] }));
    return true;
  }

  function toggleFavorite(kind: 'favoriteStores' | 'favoriteDishes', key: string) {
    if (!key) return;
    update(previous => ({ ...previous, [kind]: toggleJournalFavorite(previous[kind], key) }));
  }

  return { journal, addVisit, toggleFavorite };
}
