import { expect, test } from '@playwright/test';

test('home keeps restaurants in the first fold and the bar fixed', async ({ page }) => {
  await page.goto('/app');
  await expect(page.getByRole('complementary', { name: 'Comércio local' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger' })).toBeInViewport();
  const tabs = page.getByRole('tablist');
  const before = await tabs.boundingBox();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(tabs).toBeInViewport();
  expect((await tabs.boundingBox())?.y).toBe(before?.y);
  await page.getByRole('button', { name: 'Ver todos', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
});

test('home search matches stores, not menu items', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('searchbox').fill('smash');
  const list = page.getByRole('region', { name: 'Restaurantes encontrados' });
  await expect(list.getByRole('article')).toHaveCount(0);
  await expect(page.getByText('Smash Duplo da Casa', { exact: true })).toHaveCount(0);
  await page.getByRole('searchbox').fill('hamburguerias');
  await expect(list.getByRole('article')).toHaveCount(1);
  await expect(list).toContainText('Brasa do Vale Burger');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await list.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' }).click();
  await expect(page.getByText('Smash Duplo da Casa', { exact: true })).toBeVisible();
});
