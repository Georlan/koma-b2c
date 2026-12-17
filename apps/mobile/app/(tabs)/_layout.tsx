import { renaissanceQA } from '../../src/renaissance/gate';
import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { KOMI_TOKENS as KOMA_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { KomaTabBar } from '../../src/components/KomaTabBar';

export default function TabsLayout() {
  if (renaissanceQA) {
    const { RenaissanceTabs } = require('../../src/renaissance/shell') as typeof import('../../src/renaissance/shell');
    return <RenaissanceTabs />;
  }
  return <StandardTabs />;
}

function StandardTabs() {
  const scheme = useColorScheme() === 'light' ? 'light' : 'dark';
  const palette = KOMA_TOKENS[scheme];

  return (
    <Tabs
      tabBar={(props) => <KomaTabBar {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: palette.panel },
        headerTintColor: palette.textPrimary,
        animation: 'none',
        sceneStyle: { backgroundColor: palette.page },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início' }} />
      <Tabs.Screen name="explorar" options={{ title: 'Explorar', headerShown: false }} />
      <Tabs.Protected guard={false}><Tabs.Screen name="clube" /></Tabs.Protected>
      <Tabs.Screen name="registrar" options={{ title: 'Registrar' }} />
      <Tabs.Screen name="pedidos" options={{ title: 'Pedidos' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
