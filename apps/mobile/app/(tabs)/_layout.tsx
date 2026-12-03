import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { KOMA_TOKENS } from '@koma-b2c/design-tokens';

export default function TabsLayout() {
  const scheme = useColorScheme() === 'light' ? 'light' : 'dark';
  const palette = KOMA_TOKENS[scheme];

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: palette.panel },
        headerTintColor: palette.textPrimary,
        tabBarStyle: { backgroundColor: palette.panel, borderTopColor: palette.border },
        tabBarActiveTintColor: palette.actionBg,
        tabBarInactiveTintColor: palette.textMuted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início' }} />
      <Tabs.Screen name="explorar" options={{ title: 'Explorar' }} />
      <Tabs.Screen name="registrar" options={{ title: 'Registrar' }} />
      <Tabs.Screen name="pedidos" options={{ title: 'Pedidos' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
