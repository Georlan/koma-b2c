import { render, screen } from '@testing-library/react-native';
import type { ClubHomeView } from '@koma-b2c/domain/prototype-club-home';
import { NativeClubStrip } from '../components/NativeClubStrip';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View },
  FadeIn: { duration: jest.fn() },
  useReducedMotion: () => false,
}));

jest.mock('../components/NativeKomiSymbol', () => ({
  NativeKomiSymbol: ({ name, signal }: { name: string; signal?: string }) => {
    const { Text } = require('react-native');
    return <Text testID={name}>{signal ?? 'Estático'}</Text>;
  },
}));

test('mantém a prévia parada e arma apenas membro sintético explícito e visível', async () => {
  const previous = process.env.EXPO_PUBLIC_KOMI_CLUB_DEMO;
  delete process.env.EXPO_PUBLIC_KOMI_CLUB_DEMO;

  const preview: ClubHomeView = { state: 'not-homologated', demonstration: false, benefits: [] };
  const member: ClubHomeView = {
    state: 'member', demonstration: true, benefits: [{
      id: 'qa-benefit', restaurantId: 'qa-restaurant', itemId: 'qa-item',
      city: 'Limoeiro do Norte', restaurant: 'Restaurante sintético', dish: 'Prato sintético',
      price: { normalCents: 3000, memberCents: 2400, discountPercent: 20 },
      conditions: 'Somente bancada', eligibility: 'active-member',
    }],
  };
  const strip = (view: ClubHomeView, visible: boolean) => <NativeClubStrip compact={view.state === 'not-homologated'}
    compactVisible={visible} view={view} theme="light" onLearnMore={() => {}} />;
  const symbol = () => screen.getByTestId('servir-pouso');
  try {
    const app = await render(strip(preview, true));
    expect(symbol()).toHaveTextContent('Estático');
    expect(screen.getByText('Em preparação')).toBeOnTheScreen();
    await app.rerender(strip(member, true));
    expect(symbol()).toHaveTextContent('Estático');
    expect(screen.getByText(/Demonstração/)).toBeOnTheScreen();
    process.env.EXPO_PUBLIC_KOMI_CLUB_DEMO = '1';
    await app.rerender(strip(member, false));
    expect(symbol()).toHaveTextContent('Estático');
    await app.rerender(strip(member, true));
    expect(symbol()).toHaveTextContent('qa-benefit');
    await app.rerender(strip(preview, true));
    expect(symbol()).toHaveTextContent('Estático');
  } finally {
    if (previous === undefined) delete process.env.EXPO_PUBLIC_KOMI_CLUB_DEMO;
    else process.env.EXPO_PUBLIC_KOMI_CLUB_DEMO = previous;
  }
});
