import { selectKomiCity } from './support/komi-city';
import { expect, test } from '@playwright/test';

test('keeps guide-only stores discoverable but out of the orderable filter', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  const list = page.getByRole('region', { name: 'Restaurantes do guia' });
  await selectKomiCity(page, 'Russas');
  const guide = list.getByRole('article').filter({ hasText: 'Cantina do Sertão' });
  await expect(guide).toContainText('Só no guia');
  await expect(guide.getByRole('button', { name: 'Ver cardápio' })).toHaveCount(0);
  await expect(list.getByText('Fechado', { exact: true })).toBeVisible();
  await expect(list.getByRole('button', { name: 'Aceita pedidos agora' })).toHaveCount(0);
  await list.getByRole('button', { name: 'Só no guia', exact: true }).click();
  await expect(list.getByRole('article')).toHaveCount(1);
  await guide.getByRole('button', { name: 'Ver detalhes' }).click();
  await expect(page.getByText(/não recebe pedidos pelo KÔMI/)).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByRole('tab', { name: 'Explorar' })).toHaveAttribute('aria-selected', 'true');
  await expect(guide).toBeVisible();
});

test('returns to the same orderable results after opening a store menu', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  const list = page.getByRole('region', { name: 'Restaurantes do guia' });
  await list.getByRole('button', { name: 'Aceita pedidos agora' }).click();
  await list.getByRole('button', { name: 'Ver cardápio' }).first().click();
  await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(list.getByRole('button', { name: 'Aceita pedidos agora' })).toHaveAttribute('aria-pressed', 'true');
  await expect(list.getByRole('article')).toHaveCount(2);
});

test('shows only local categories and opens stores by tapping the photo without stealing favorites', async ({ page }) => {
  await page.goto('/app');
  const cats = page.getByRole('group', { name: 'Categorias gastronômicas' });
  await expect(cats.getByRole('button', { name: 'Hamburguerias' })).toBeVisible();
  await expect(cats.getByRole('button', { name: 'Cafeterias' })).toHaveCount(0);
  await expect(cats.getByRole('button', { name: 'Pizzarias' })).toHaveCount(0);
  await expect(cats.getByRole('button', { name: 'Docerias' })).toHaveCount(0);
  await expect(cats.getByRole('button', { name: 'Ofertas' })).toHaveCount(0);
  const icon = cats.getByRole('button', { name: 'Hamburguerias' }).locator('img');
  await expect(icon).toHaveAttribute('src', /^data:image\/svg/);
  await expect.poll(() => icon.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const restaurant = page.getByRole('article').filter({ hasText: 'Brasa do Vale Burger' }).first();
  const remove = restaurant.getByRole('button', { name: 'Remover Brasa do Vale Burger de Quero Provar', pressed: true });
  await remove.click();
  await expect(restaurant.getByRole('button', { name: 'Salvar Brasa do Vale Burger em Quero Provar', pressed: false })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
  const cover = restaurant.locator('.local-restaurant-art');
  await cover.scrollIntoViewIfNeeded();
  const box = await cover.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height * .76);
  await expect(page.getByRole('heading', { level: 1, name: 'Brasa do Vale Burger' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await selectKomiCity(page, 'Russas');
  await expect(cats.getByRole('button', { name: 'Cozinha regional' })).toBeVisible();
  await expect(cats.getByRole('button', { name: 'Hamburguerias' })).toHaveCount(0);
});

test('marketplace shows restaurant metadata and never renders item shortcuts', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00Z'));
  await page.goto('/app');
  const list = page.getByRole('region', { name: 'Restaurantes da cidade' });
  await expect(list.getByText(/42 avaliações verificadas/)).toHaveCount(1);
  await expect(list.getByText(/Prato da casa|Smash Duplo da Casa|R\$/)).toHaveCount(0);
  await expect(list.locator('img[src^="/images/"]')).toHaveCount(0);
  await expect(page.getByRole('complementary', { name: 'Destaque editorial da cidade' }).locator('img')).toHaveAttribute('src', '/images/sabores-da-terra-recorte.webp');
  await expect(list.getByRole('button', { name: /Pedir|Adicionar|Ver prato|Oferta de demonstração/ })).toHaveCount(0);
  await selectKomiCity(page, 'Russas');
  await expect(list.getByText('Só no guia')).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Para o almoço' })).toContainText('No guia');
});
