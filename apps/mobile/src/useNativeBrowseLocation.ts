import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Location from 'expo-location';
import { LOCATION_MESSAGES, browseChoiceKey, gpsBrowseChoice, distanceMeters, recordBrowseChoice, resolveBrowsePosition, type BrowseChoice, type BrowsePosition } from '@koma-b2c/domain/prototype-browse-location';

export function useNativeBrowseLocation({ active, enabled, city, onUse, monitor = false }: {
  active: boolean; enabled: boolean; city: string; monitor?: boolean; onUse: (location: BrowsePosition) => void;
}) {
  const [choice, setChoice] = useState<BrowseChoice>();
  const [history, setHistory] = useState<BrowseChoice[]>([]);
  const [position, setPosition] = useState<BrowsePosition>();
  const [suggestion, setSuggestion] = useState<BrowsePosition>();
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const sequence = useRef(0);
  const checkedAt = useRef(0);
  const current = useRef({ active, enabled, city, onUse });
  const gpsAnchor = useRef<BrowsePosition | undefined>(undefined);
  current.current = { active, enabled, city, onUse };

  const clear = useCallback(() => {
    sequence.current++;
    gpsAnchor.current = undefined;
    setChoice(undefined); setPosition(undefined); setSuggestion(undefined); setMessage(''); setPending(false);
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
        gpsAnchor.current = next;
        setPosition(next); setSuggestion(undefined);
        const pick = gpsBrowseChoice(next);
        setChoice(pick); setHistory(previous => recordBrowseChoice(previous, pick));
        current.current.onUse(next);
      } else if (next.city !== current.current.city || (monitor && gpsAnchor.current && distanceMeters(gpsAnchor.current.point, next.point) >= 350)) {
        setPosition(undefined); setSuggestion(next);
      } else {
        setPosition(next); setSuggestion(undefined); setChoice(gpsBrowseChoice(next));
      }
    } catch {
      if (id !== sequence.current) return;
      setPosition(undefined); setSuggestion(undefined);
      if (manual) setMessage(LOCATION_MESSAGES.unavailable);
    } finally {
      if (timeout) clearTimeout(timeout);
      if (id === sequence.current) setPending(false);
    }
  }, [monitor]);

  useEffect(() => {
    if (!active || !enabled) return;
    void lookup(false);
    const i = AppState.addEventListener('change', state => { if (state === 'active') void lookup(false); });
    const timer = monitor ? setInterval(() => void lookup(false), 30_000) : undefined;
    return () => { i.remove(); clearInterval(timer); };
  }, [active, enabled, lookup, monitor]);
  useEffect(() => {
    if (!active) { sequence.current++; setPending(false); }
  }, [active]);

  function accept() {
    if (!suggestion) return;
    gpsAnchor.current = suggestion;
    setPosition(suggestion); setSuggestion(undefined);
    const pick = gpsBrowseChoice(suggestion);
    setChoice(pick); setHistory(previous => recordBrowseChoice(previous, pick));
    current.current.onUse(suggestion);
  }
  function useAddress(address: BrowseChoice) {
    sequence.current++;
    setChoice(address); setHistory(previous => recordBrowseChoice(previous, address));
    setPosition(address.location); setSuggestion(undefined); setMessage(''); setPending(false);
  }
  const currentChoice = position && choice?.location.city === position.city ? choice : undefined;
  const recent = currentChoice ? history.filter(item => browseChoiceKey(item) !== browseChoiceKey(currentChoice)) : history;
  return { position, currentChoice, recent, clearRecent: () => setHistory(currentChoice ? [currentChoice] : []),
    suggestion, message, pending, useAddress, cancel: () => { if (pending) { sequence.current++; setPending(false); } }, locate: () => void lookup(true), accept, clear };
}
export type NativeLocationControls = {
  enabled: boolean; pending: boolean; message: string; locate: () => void; onManual: () => void; onAddress: (address: BrowseChoice) => void;
  current?: BrowseChoice; recent: readonly BrowseChoice[]; onClearRecent: () => void;
};
