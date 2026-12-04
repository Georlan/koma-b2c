import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { Stack, useGlobalSearchParams, usePathname } from 'expo-router';
import { PrototypeProvider } from '../src/PrototypeContext';

function OpeningGate() {
  const query = useGlobalSearchParams();
  const path = usePathname();
  const eligible = path === '/' && query.abertura === 'preview' && Object.keys(query).length === 1;
  const seen = useRef(false);
  const [visible, setVisible] = useState(false);
  const done = useCallback(() => setVisible(false), []);
  useEffect(() => {
    if (!eligible) { done(); return; }
    if (!seen.current) { seen.current = true; setVisible(true); }
  }, [eligible, done]);
  if (!eligible || !visible) return null;
  const Opening = require('../src/components/LocalOpeningPreview').default as ComponentType<{ onDone: () => void }>;
  return <Opening onDone={done} />;
}

export default function RootLayout() {
  return (
    <PrototypeProvider>
      <Stack screenOptions={{ headerShown: false }} />
      <OpeningGate />
    </PrototypeProvider>
  );
}
