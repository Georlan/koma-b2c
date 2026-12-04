import { expect, test } from '@playwright/test';

test('vitrine editorial compacta preserva lojas e navegação no primeiro quadro', async ({ page }) => {
  await page.goto('/app');
  const home = page.getByRole('complementary', { name: 'Sabores da terra' });
  const firstShop = page.getByRole('heading', { name: 'Brasa do Vale Burger' });
  await expect(home.getByRole('heading', { name: 'O melhor daqui.' })).toBeVisible();
  await expect(firstShop).toBeInViewport();
  const tabs = page.getByRole('tablist');
  await expect(tabs).toBeInViewport();
  const original = await tabs.boundingBox();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(tabs).toBeInViewport();
  expect((await tabs.boundingBox())?.y).toBe(original?.y);
  await home.getByRole('button', { name: 'Explorar os sabores da cidade' }).click();
  await expect(page.getByRole('tab', { name: 'Explorar' })).toHaveAttribute('aria-selected', 'true');
});

test('busca e cidade sem catálogo não inserem banner vazio nem inventam categorias', async ({ page }) => {
  await page.goto('/app');
  const editorial = page.getByRole('complementary', { name: 'Sabores da terra' });
  const search = page.getByRole('searchbox');
  await search.fill('smash');
  await expect(editorial).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Restaurantes encontrados' })).toBeVisible();
  await search.clear();
  await page.getByRole('combobox', { name: 'Cidade' }).selectOption('Tabuleiro do Norte');
  await expect(editorial).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Categorias gastronômicas' })).toHaveCount(0);
});
