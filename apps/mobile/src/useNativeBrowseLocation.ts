import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Location from 'expo-location';
import { LOCATION_MESSAGES, resolveBrowsePosition, type BrowsePosition } from '@koma-b2c/domain/prototype-browse-location';

export function useNativeBrowseLocation({ active, enabled, city, onUse }: {
  active: boolean; enabled: boolean; city: string; onUse: (location: BrowsePosition) => void;
}) {
  const [position, setPosition] = useState<BrowsePosition>();
  const [suggestion, setSuggestion] = useState<BrowsePosition>();
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const sequence = useRef(0);
  const checkedAt = useRef(0);
  const current = useRef({ active, enabled, city, onUse });
  current.current = { active, enabled, city, onUse };

  const clear = useCallback(() => {
    sequence.current++;
    setPosition(undefined); setSuggestion(undefined); setMessage(''); setPending(false);
  }, []);

  const lookup = useCallback(async (manual: boolean) => {
    if (!current.current.active || AppState.currentState !== 'active') return;
    if (!manual && (!current.current.enabled || Date.now() - checkedAt.current < 20_000)) return;
    checkedAt.current = Date.now();
    const id = ++sequence.current;
    if (manual) { setPending(true); setMessage(''); }
    let timeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const permission = manual ? await Location.requestForegroundPermissionsAsync() : await Location.getForegroundPermissionsAsync();
      if (id !== sequence.current || !current.current.active) return;
      if (!permission.granted) {
        setPosition(undefined); setSuggestion(undefined);
        if (manual) setMessage(LOCATION_MESSAGES.denied);
        return;
      }
      const sample = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
        new Promise<null>(resolve => { timeout = setTimeout(() => resolve(null), 9000); }),
      ]);
      if (id !== sequence.current || !current.current.active || AppState.currentState !== 'active') return;
      if (!sample) {
        setPosition(undefined); setSuggestion(undefined);
        if (manual) setMessage(LOCATION_MESSAGES.timeout);
        return;
      }
      const result = resolveBrowsePosition(sample.coords);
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
        setPosition(undefined); setSuggestion(next);
      } else {
        setPosition(next); setSuggestion(undefined);
      }
    } catch {
      if (id !== sequence.current) return;
      setPosition(undefined); setSuggestion(undefined);
      if (manual) setMessage(LOCATION_MESSAGES.unavailable);
    } finally {
      if (timeout) clearTimeout(timeout);
      if (id === sequence.current) setPending(false);
    }
  }, []);

  useEffect(() => {
    if (!active || !enabled) return;
    void lookup(false);
    const i = AppState.addEventListener('change', state => { if (state === 'active') void lookup(false); });
    return () => i.remove();
  }, [active, enabled, lookup]);
  useEffect(() => {
    if (!active) { sequence.current++; setPending(false); }
  }, [active]);

  function accept() {
    if (!suggestion) return;
    setPosition(suggestion); setSuggestion(undefined);
    current.current.onUse(suggestion);
  }
  function useAddress(address: BrowsePosition) {
    sequence.current++;
    setPosition(address); setSuggestion(undefined); setMessage(''); setPending(false);
  }
  return { position, suggestion, message, pending, useAddress, cancel: () => { if (pending) { sequence.current++; setPending(false); } }, locate: () => void lookup(true), accept, clear };
}
export type NativeLocationControls = {
  enabled: boolean; pending: boolean; message: string; locate: () => void; onManual: () => void; onAddress: (address: BrowsePosition) => void;
};
