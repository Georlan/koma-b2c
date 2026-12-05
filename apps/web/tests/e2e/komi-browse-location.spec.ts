import { expect, test } from '@playwright/test';

const marmitaria = { latitude: -5.1512, longitude: -38.1054, accuracy: 25 };
const russas = { latitude: -4.943, longitude: -37.976, accuracy: 35 };

test('location is opt-in, orders nearby stores and suggests a different city without switching the checkout', async ({ page, context }) => {
  await page.clock.install({ time: new Date('2026-12-04T15:00:00Z') });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(marmitaria);
  await page.goto('/app');
  await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Endereço de entrega' })).toHaveCount(0);
  const trigger = page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' });
  await trigger.click();
  const picker = page.getByRole('dialog', { name: 'Localização para explorar' });
  await picker.getByRole('button', { name: 'Usar minha localização' }).click();
  const list = page.getByRole('region', { name: 'Restaurantes mais próximos' });
  await expect(list.getByRole('article').first()).toContainText('Marmitaria Raiz');
  await expect(list).toContainText('Por distância em linha reta');
  await expect(trigger).toBeFocused();

  await context.setGeolocation(russas);
  await page.clock.fastForward(25_000);
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  const suggestion = page.getByRole('button', { name: 'Ver restaurantes de Russas' });
  await expect(suggestion).toBeVisible();
  await expect(trigger).toBeVisible();
  await suggestion.click();
  await expect(page.getByRole('button', { name: 'Cidade, Russas' })).toBeVisible();
  await expect(list).toContainText('Cozinha da Praça');
  const saved = await page.evaluate(() => ({
    city: localStorage.getItem('komi-consumer-city'),
    personal: localStorage.getItem('komi-home-personal-v1'),
  }));
  expect(saved.personal).toContain('"browseByLocation":true');
  expect(saved.personal).not.toMatch(/latitude|longitude|-4\.943|-37\.976/);
});

test('denial preserves city choice and never adds an address to the Home', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', { value: {
      getCurrentPosition: (_: unknown, onError: (error: { code: number }) => void) => onError({ code: 1 }),
    } });
  });
  await page.goto('/app');
  await page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' }).click();
  const picker = page.getByRole('dialog', { name: 'Localização para explorar' });
  await picker.getByRole('button', { name: 'Usar minha localização' }).click();
  await expect(picker.getByRole('status')).toContainText('A localização não foi permitida.');
  await picker.getByRole('button', { name: 'Fechar seletor de localização' }).click();
  await expect(page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
});

test('rejects an approximate GPS fix rather than claiming nearby stores', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ ...russas, accuracy: 450 });
  await page.goto('/app');
  const trigger = page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' });
  await trigger.click();
  const picker = page.getByRole('dialog', { name: 'Localização para explorar' });
  await picker.getByRole('button', { name: 'Usar minha localização' }).click();
  await expect(picker.getByRole('status')).toContainText('O GPS não encontrou um ponto preciso');
  await expect(page.getByRole('heading', { name: 'Restaurantes mais próximos' })).toHaveCount(0);
});
