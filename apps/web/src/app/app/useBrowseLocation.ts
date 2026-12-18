'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LOCATION_MESSAGES, browseChoiceKey, gpsBrowseChoice, distanceMeters, recordBrowseChoice, resolveBrowsePosition, type BrowseChoice, type BrowsePosition } from '@koma-b2c/domain/prototype-browse-location';

export function useBrowseLocation({ active, enabled, city, onUse, monitor = false }: {
  active: boolean; enabled: boolean; city: string; monitor?: boolean; onUse: (location: BrowsePosition) => void;
}) {
  const [choice, setChoice] = useState<BrowseChoice>();
  const [history, setHistory] = useState<BrowseChoice[]>([]);
  const [position, setPosition] = useState<BrowsePosition>();
  const [suggestion, setSuggestion] = useState<BrowsePosition>();
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const request = useRef(0);
  const lastCheck = useRef(0);
  const current = useRef({ active, enabled, city, onUse });
  const gpsAnchor = useRef<BrowsePosition | undefined>(undefined);
  current.current = { active, enabled, city, onUse };

  const clear = useCallback(() => {
    request.current++;
    gpsAnchor.current = undefined;
    setChoice(undefined); setPosition(undefined); setSuggestion(undefined); setMessage(''); setPending(false);
  }, []);

  const locate = useCallback(async (manual: boolean) => {
    if (!current.current.active || document.hidden) return;
    if (!navigator.geolocation) {
      if (manual) setMessage(LOCATION_MESSAGES.unavailable);
      return;
    }
    if (!manual) {
      if (!current.current.enabled || Date.now() - lastCheck.current < 20_000 || !navigator.permissions) return;
      const observedRequest = request.current;
      try {
        const permission = await navigator.permissions.query({ name: 'geolocation' });
        if (permission.state !== 'granted') {
          if (request.current === observedRequest) clear();
          return;
        }
      } catch { return; }
      if (request.current !== observedRequest || !current.current.active || !current.current.enabled || document.hidden ||
          Date.now() - lastCheck.current < 20_000) return;
    }
    const id = ++request.current;
    lastCheck.current = Date.now();
    if (manual) { setPending(true); setMessage(''); }
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (request.current !== id) return;
      setPending(false);
      if (!current.current.active || document.hidden) return;
      const result = resolveBrowsePosition(coords);
      if (result.state !== 'found') {
        setPosition(undefined); setSuggestion(undefined);
        setMessage(LOCATION_MESSAGES[result.state]);
        return;
      }
      setMessage('');
      const next = result.location;
      if (manual) {
        gpsAnchor.current = next;
        setPosition(next); setSuggestion(undefined);
        const pick = gpsBrowseChoice(next);
        setChoice(pick); setHistory(previous => recordBrowseChoice(previous, pick));
        current.current.onUse(next);
      } else if (next.city !== current.current.city || (monitor && gpsAnchor.current && distanceMeters(gpsAnchor.current.point, next.point) >= 350)) {
        setSuggestion(next);
        setPosition(undefined);
      } else {
        setPosition(next); setSuggestion(undefined); setChoice(gpsBrowseChoice(next));
      }
    }, reason => {
      if (request.current !== id) return;
      setPending(false); setPosition(undefined); setSuggestion(undefined);
      if (manual) setMessage(LOCATION_MESSAGES[reason.code === 1 ? 'denied' : reason.code === 3 ? 'timeout' : 'unavailable']);
    }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 0 });
  }, [clear, monitor]);

  useEffect(() => {
    if (!active || !enabled) return;
    const refresh = () => { if (!document.hidden) void locate(false); };
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    const timer = monitor ? window.setInterval(refresh, 30_000) : undefined;
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [active, enabled, locate, monitor]);
  useEffect(() => {
    if (!active) { request.current++; setPending(false); }
  }, [active]);

  const accept = () => {
    if (!suggestion) return;
    gpsAnchor.current = suggestion;
    setPosition(suggestion); setSuggestion(undefined);
    const pick = gpsBrowseChoice(suggestion);
    setChoice(pick); setHistory(previous => recordBrowseChoice(previous, pick));
    current.current.onUse(suggestion);
  };

  function useAddress(address: BrowseChoice) {
    request.current++;
    setChoice(address); setHistory(previous => recordBrowseChoice(previous, address));
    setPosition(address.location); setSuggestion(undefined); setMessage(''); setPending(false);
  }
  const currentChoice = position && choice?.location.city === position.city ? choice : undefined;
  const recent = currentChoice ? history.filter(item => browseChoiceKey(item) !== browseChoiceKey(currentChoice)) : history;
  return { position, currentChoice, recent, clearRecent: () => setHistory(currentChoice ? [currentChoice] : []),
    suggestion, message, pending, useAddress, cancel: () => { if (pending) { request.current++; setPending(false); } }, locate: () => void locate(true), clear, accept };
}

export type BrowseLocationControls = {
  enabled: boolean; pending: boolean; message: string; locate: () => void; onManual: () => void; onAddress: (address: BrowseChoice) => void;
  current?: BrowseChoice; recent: readonly BrowseChoice[]; onClearRecent: () => void;
};
