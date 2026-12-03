import { expect, test } from '@playwright/test';

test('shows one optional animated demo offer and opens its actual dish', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app');
  const promo = page.getByRole('button', { name: /Oferta de demonstração.*Ver prato/ });
  await expect(promo).toBeVisible();
  const art = promo.locator('.local-promo-art');
  await expect(art).toHaveCSS('animation-iteration-count', '1');
  await expect(art).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(art).toHaveCSS('animation-name', 'none');
  await promo.click();
  await expect(page.getByRole('dialog')).toContainText('Smash Duplo da Casa');
});

test('has no promotional placeholder when no local offer matches', async ({ page }) => {
  await page.goto('/app');
  const promo = page.getByRole('button', { name: /Oferta de demonstração.*Ver prato/ });
  await expect(promo).toBeVisible();
  await page.getByLabel('Cidade', { exact: true }).selectOption('Russas');
  await expect(promo).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Restaurantes próximos' })).toBeVisible();
});
