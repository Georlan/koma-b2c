import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

test('Home usa Examinar sem repetir por tecla e preserva o mascote da cidade sem catálogo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    const original = Element.prototype.animate;
    (window as Window & { symbolLayers?: number }).symbolLayers = 0;
    Element.prototype.animate = function (...args) {
      if (this.closest('[data-komi-symbol="busca"]')) {
        const probe = window as Window & { symbolLayers?: number };
        probe.symbolLayers = (probe.symbolLayers ?? 0) + 1;
      }
      return original.apply(this, args);
    };
  });
  const count = () => page.evaluate(() => (window as Window & { symbolLayers?: number }).symbolLayers);
  await page.goto('/app');
  const search = page.getByRole('searchbox', { name: 'Buscar restaurante' });
  await search.fill('zz-ausente-qa');
  const results = page.getByRole('region', { name: 'Restaurantes encontrados' });
  const symbol = results.locator('[data-komi-symbol="busca"]');
  await expect(symbol).toBeVisible();
  await expect(results.locator('.local-mascot')).toHaveCount(0);
  await expect.poll(count).toBe(3);
  await search.fill('zz-ausente-qax');
  await expect(results.getByRole('status')).toContainText('Nenhum restaurante');
  expect(await count()).toBe(3);
  await results.getByRole('button', { name: 'Limpar busca' }).click();
  await expect(search).toHaveValue('');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await search.fill('zz-ausente-qa');
  await expect(symbol).toBeVisible();
  await expect(symbol.locator('g')).toHaveCount(3);
  expect(await count()).toBe(3);
  await selectKomiCity(page, 'Tabuleiro do Norte');
  const city = page.getByRole('region', { name: 'Ainda não chegamos a Tabuleiro do Norte' });
  const stamp = city.locator('.komi-city-postmark');
  await expect(stamp.locator('img')).toHaveCount(2);
  await expect(stamp.locator('.komi-city-postmark-face')).toHaveAttribute('src', '/brand/entry-v2/face.png');
  await expect(stamp.locator('.komi-city-postmark-steam')).toHaveAttribute('src', '/brand/entry-v2/smoke.png');
  await expect.poll(() => stamp.locator('img').evaluateAll(images => images.every(img => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await expect(stamp.locator('.komi-city-postmark-face')).toHaveCSS('animation-name', 'none');
});
