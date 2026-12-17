import { expect, test } from '@playwright/test';

test.describe('abertura padrão do KÔMI', () => {
  test.skip(process.env.PLAYWRIGHT_KOMI_ENTRY_DEFAULT !== '1', 'Usa um build com a abertura padrão habilitada.');

  test('não abre a experiência isolada Renaissance no build normal', async ({ page }) => {
    const response = await page.goto('/app/renaissance?qa=1#home');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toHaveCount(0);
  });

  for (const colorScheme of ['light', 'dark'] as const) {
    test(`mostra a abertura V2.1 sem parâmetro em ${colorScheme} e entrega a Home`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
      await page.goto('/app', { waitUntil: 'domcontentloaded' });
      const overlay = page.getByTestId('entry-v21');
      await expect(overlay).toHaveAttribute('data-entry-v2-mode', 'motion');
      await expect(overlay).toHaveCount(0, { timeout: 4500 });
      const home = page.getByRole('searchbox', { name: 'Buscar restaurante' });
      await expect(home).toBeVisible();
      await page.getByRole('tab', { name: 'Perfil' }).click();
      await page.getByRole('tab', { name: 'Início' }).click();
      await expect(home).toBeVisible();
      await expect(overlay).toHaveCount(0);
    });
  }

  test('não intercepta links, redução de movimento e falha de arte', async ({ page }) => {
    for (const path of ['/app?qr=synthetic', '/app#perfil']) {
      await page.goto(path);
      await expect(page.getByTestId('entry-v21')).toHaveCount(0);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/app');
    await expect(page.getByTestId('entry-v21')).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.route('**/brand/entry-v2/**', route => route.abort());
    await page.goto('/app');
    await expect(page.getByTestId('entry-v21')).toHaveCount(0, { timeout: 4500 });
    await expect(page.getByRole('searchbox', { name: 'Buscar restaurante' })).toBeVisible();
  });
});
