import { render, screen } from '@testing-library/react-native';
import { KOMI_TOKENS } from '@koma-b2c/design-tokens/komi-consumer';
import { NativeQaBuildInfo } from '../components/NativeQaBuildInfo';

const build = {
  EXPO_PUBLIC_KOMI_QA_VERSION: '1.1.0-qa.13',
  EXPO_PUBLIC_KOMI_QA_VERSION_CODE: '13',
  EXPO_PUBLIC_KOMI_QA_COMMIT: '709afdcf3dec8a14416308a9ec59063759a8663a',
  EXPO_PUBLIC_KOMI_QA_BUILT_AT: '2026-12-05T22:55:00Z',
};
const keys = [...Object.keys(build), 'EXPO_PUBLIC_KOMI_QA_BUILD'];
const original = new Map(keys.map(key => [key, process.env[key]]));

afterEach(() => {
  for (const [key, value] of original) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test('não revela metadados sem a flag explícita do APK de QA', async () => {
  Object.assign(process.env, build);
  delete process.env.EXPO_PUBLIC_KOMI_QA_BUILD;
  await render(<NativeQaBuildInfo palette={KOMI_TOKENS.dark} />);
  expect(screen.queryByTestId('qa-build-info')).toBeNull();
});

test('mostra versão, versão Android, commit inteiro e data UTC do candidato', async () => {
  Object.assign(process.env, build, { EXPO_PUBLIC_KOMI_QA_BUILD: '1' });
  await render(<NativeQaBuildInfo palette={KOMI_TOKENS.light} />);
  expect(screen.getByText('Versão 1.1.0-qa.13 · build 13')).toBeOnTheScreen();
  expect(screen.getByText(`Commit ${build.EXPO_PUBLIC_KOMI_QA_COMMIT}`)).toBeOnTheScreen();
  expect(screen.getByText('Compilado em 2026-12-05 às 22:55:00 UTC')).toBeOnTheScreen();
});

test('oculta identificação incompleta em vez de exibir um commit errado', async () => {
  Object.assign(process.env, build, { EXPO_PUBLIC_KOMI_QA_BUILD: '1', EXPO_PUBLIC_KOMI_QA_COMMIT: 'latest' });
  await render(<NativeQaBuildInfo palette={KOMI_TOKENS.dark} />);
  expect(screen.queryByTestId('qa-build-info')).toBeNull();
});
