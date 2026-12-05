'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LOCATION_MESSAGES, resolveBrowsePosition, type BrowsePosition } from '@koma-b2c/domain/prototype-browse-location';

export function useBrowseLocation({ active, enabled, city, onUse }: {
  active: boolean; enabled: boolean; city: string; onUse: (location: BrowsePosition) => void;
}) {
  const [position, setPosition] = useState<BrowsePosition>();
  const [suggestion, setSuggestion] = useState<BrowsePosition>();
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const request = useRef(0);
  const lastCheck = useRef(0);
  const current = useRef({ active, enabled, city, onUse });
  current.current = { active, enabled, city, onUse };

  const clear = useCallback(() => {
    request.current++;
    setPosition(undefined); setSuggestion(undefined); setMessage(''); setPending(false);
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
        setPosition(next); setSuggestion(undefined);
        current.current.onUse(next);
      } else if (next.city !== current.current.city) {
        setSuggestion(next);
        setPosition(undefined);
      } else {
        setPosition(next); setSuggestion(undefined);
      }
    }, reason => {
      if (request.current !== id) return;
      setPending(false); setPosition(undefined); setSuggestion(undefined);
      if (manual) setMessage(LOCATION_MESSAGES[reason.code === 1 ? 'denied' : reason.code === 3 ? 'timeout' : 'unavailable']);
    }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 0 });
  }, [clear]);

  useEffect(() => {
    if (!active || !enabled) return;
    const refresh = () => { if (!document.hidden) void locate(false); };
    refresh();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [active, enabled, locate]);
  useEffect(() => {
    if (!active) { request.current++; setPending(false); }
  }, [active]);

  const accept = () => {
    if (!suggestion) return;
    setPosition(suggestion); setSuggestion(undefined);
    current.current.onUse(suggestion);
  };

  function useAddress(address: BrowsePosition) {
    request.current++;
    setPosition(address); setSuggestion(undefined); setMessage(''); setPending(false);
  }
  return { position, suggestion, message, pending, useAddress, cancel: () => { if (pending) { request.current++; setPending(false); } }, locate: () => void locate(true), clear, accept };
}

export type BrowseLocationControls = {
  enabled: boolean; pending: boolean; message: string; locate: () => void; onManual: () => void; onAddress: (address: BrowsePosition) => void;
};
