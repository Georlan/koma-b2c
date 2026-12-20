import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia local com catálogo sintético');

test('a Home longa alterna contextos sem duplicar lojas nem vender pratos na vitrine', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime(new Date('2026-12-18T19:00:00Z'));
  await page.goto('/app/renaissance?estudo-guia=1#home');
  const main = page.getByRole('main');
  const storefronts = main.locator('.kr-venue > button:first-child');
  await expect(storefronts).toHaveCount(7);
  const labels = await storefronts.locator('strong').allTextContents();
  expect(new Set(labels).size).toBe(labels.length);
  await expect(main.getByRole('heading', { name: 'Hora do lanche' })).toBeVisible();
  const dinner = main.getByRole('region', { name: 'Para o jantar' });
  await dinner.scrollIntoViewIfNeeded();
  await expect(dinner.getByText('Só no Guia').first()).toBeVisible();
  await expect(dinner).not.toContainText(/Aceita pedidos|Adicionar/);
  await expect(main.getByRole('searchbox')).toBeInViewport();
  await dinner.getByRole('button', { name: /^Luar Pizzaria/ }).click();
  await expect(page).toHaveURL(/#store\/guia-luar$/);
  await expect(main).not.toContainText(/Adicionar|Peça agora/);
  await page.goBack();
  await main.getByRole('searchbox').fill('Luar');
  await expect(main.getByRole('heading', { name: 'Resultados' })).toBeVisible();
  await expect(storefronts).toHaveCount(1);
  await expect(dinner).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
