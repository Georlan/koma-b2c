import { expect, test } from '@playwright/test';

test.describe('prévia da abertura do KÔMA Local', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'mobile-360', 'viewport da abertura'));

  test('faz a transição para a Home sem reenfileirar a abertura', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/app?abertura=preview');
    const splash = page.getByTestId('local-opening');
    await expect(splash).toBeVisible();
    await expect(splash.getByRole('button', { name: 'Pular abertura' })).toBeVisible();
    await expect(splash.locator('image.local-opening-sprite')).toHaveAttribute('href', /^\/brand\/abertura\/.*\.png$/);
    await expect(splash).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
  });

  test('pode ser pulada sem esperar a timeline', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.clock.install();
    await page.goto('/app?abertura=preview');
    await page.getByRole('button', { name: 'Pular abertura' }).click();
    await expect(page.getByTestId('local-opening')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
  });

  test('não se impõe na entrada normal nem com movimento reduzido', async ({ page }) => {
    await page.goto('/app');
    await expect(page.getByTestId('local-opening')).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/app?abertura=preview');
    await expect(page.getByTestId('local-opening')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
  });
  test('preserva QR/deep link e não prende a Home se o sprite falhar', async ({ page }) => {
    await page.goto('/app?abertura=preview&restaurante=demo');
    await expect(page.getByTestId('local-opening')).toHaveCount(0);
    await page.route('**/brand/abertura/*.png', route => route.abort());
    await page.goto('/app?abertura=preview');
    await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
    await expect(page.getByTestId('local-opening')).toHaveCount(0);
  });

});
