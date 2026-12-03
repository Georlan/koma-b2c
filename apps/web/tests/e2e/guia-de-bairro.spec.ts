import { expect, test } from '@playwright/test';

test('loads the original headline face and animates the mascot just once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const font = page.waitForResponse((response) => response.url().endsWith('/fonts/koma-fachada.woff2'));
  await page.goto('/app');
  expect((await font).ok()).toBe(true);
  const directory = page.getByRole('region', { name: 'Restaurantes próximos' });
  await expect(directory.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.local-mascot')).toHaveCount(0);
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((face) => face.family.includes('KÔMA Fachada') && face.status === 'loaded');
  })).toBe(true);
  await page.getByLabel('Buscar pratos ou restaurantes').fill('categoria inexistente');
  await expect(page.getByText(/Nenhum restaurante encontrado/)).toBeVisible();
  const hand = page.locator('.local-mascot-hand');
  await expect(hand).toHaveCSS('animation-iteration-count', '1');
  await expect(hand).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(hand).toHaveCSS('animation-name', 'none');
});
