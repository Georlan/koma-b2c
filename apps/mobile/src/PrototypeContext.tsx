import React, { createContext, useContext, useState } from 'react';

interface CartItem {
  id: string;
  name: string;
  priceCents: number;
  restName: string;
  qty: number;
}

interface PrototypeState {
  savedIds: string[];
  toggleSaved: (id: string) => void;
  cart: CartItem[];
  addToCart: (item: { id: string; name: string; priceCents: number }, restName: string) => void;
  clearCart: () => void;
  diaryLogs: string[];
  addDiaryLog: (note: string) => void;
}

const PrototypeContext = createContext<PrototypeState | null>(null);

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>(['rest-01']);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [diaryLogs, setDiaryLogs] = useState<string[]>([
    'Brasa do Vale Burger — Smash Duplo · Verificado · 5,0',
  ]);

  function toggleSaved(id: string) {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function addToCart(item: { id: string; name: string; priceCents: number }, restName: string) {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => (c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...item, restName, qty: 1 }];
    });
  }

  function clearCart() {
    setCart([]);
  }

  function addDiaryLog(note: string) {
    if (!note.trim()) return;
    setDiaryLogs((prev) => [`${note.trim()} · Registro pessoal`, ...prev]);
  }

  return (
    <PrototypeContext.Provider value={{ savedIds, toggleSaved, cart, addToCart, clearCart, diaryLogs, addDiaryLog }}>
      {children}
    </PrototypeContext.Provider>
  );
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) throw new Error('usePrototype must be used inside PrototypeProvider');
  return ctx;
}
