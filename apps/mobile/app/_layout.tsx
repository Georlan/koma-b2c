import { Stack } from 'expo-router';
import { PrototypeProvider } from '../src/PrototypeContext';

export default function RootLayout() {
  return (
    <PrototypeProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </PrototypeProvider>
  );
}
