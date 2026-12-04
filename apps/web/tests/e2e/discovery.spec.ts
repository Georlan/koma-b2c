import { expect, test } from '@playwright/test';

test('keeps guide-only stores discoverable but out of the orderable filter', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  await page.getByRole('group', { name: 'O que explorar' }).getByRole('button', { name: 'Restaurantes' }).click();
  const list = page.getByRole('region', { name: 'Restaurantes próximos' });
  const city = page.getByLabel(/cidade/i).first();
  await city.selectOption('Russas');
  const guide = list.getByRole('article').filter({ hasText: 'Cantina do Sertão' });
  await expect(guide).toContainText('Só no guia');
  await expect(guide.getByRole('button', { name: 'Ver cardápio' })).toHaveCount(0);
  await expect(list.getByText('Fechado', { exact: true })).toBeVisible();
  await list.getByRole('button', { name: 'Aceita pedidos agora' }).click();
  await expect(list.getByRole('article')).toHaveCount(0);
  await list.getByRole('button', { name: 'Mostrar todos os restaurantes' }).click();
  await guide.getByRole('button', { name: 'Ver detalhes' }).click();
  await expect(page.getByText(/não recebe pedidos pelo KÔMA Local/)).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByRole('tab', { name: 'Explorar' })).toHaveAttribute('aria-selected', 'true');
  await expect(guide).toBeVisible();
});

test('returns to the same orderable results after opening a store menu', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  await page.getByRole('group', { name: 'O que explorar' }).getByRole('button', { name: 'Restaurantes' }).click();
  const list = page.getByRole('region', { name: 'Restaurantes próximos' });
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
  await expect(cats.getByRole('button', { name: 'Burgers' })).toBeVisible();
  await expect(cats.getByRole('button', { name: 'Cafés' })).toHaveCount(0);
  await expect(cats.getByRole('button', { name: 'Pizzas' })).toHaveCount(0);
  await expect(cats.getByRole('button', { name: 'Doces' })).toHaveCount(0);
  await expect(cats.getByRole('button', { name: 'Ofertas' })).toHaveCount(0);
  const icon = cats.getByRole('button', { name: 'Burgers' }).locator('img');
  await expect(icon).toHaveAttribute('src', /^data:image\/svg/);
  await expect.poll(() => icon.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  const restaurant = page.getByRole('article').filter({ hasText: 'Brasa do Vale Burger' }).first();
  await restaurant.getByRole('button', { name: /Salvar Brasa/ }).click();
  await expect(page.getByRole('heading', { name: 'Restaurantes próximos' })).toBeVisible();
  const cover = restaurant.locator('.local-restaurant-art');
  await cover.scrollIntoViewIfNeeded();
  const box = await cover.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x + 12, box!.y + 24);
  await expect(page.getByRole('heading', { level: 1, name: 'Brasa do Vale Burger' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await page.getByLabel('Cidade', { exact: true }).selectOption('Russas');
  await expect(cats.getByRole('button', { name: 'Regional' })).toBeVisible();
  await expect(cats.getByRole('button', { name: 'Burgers' })).toHaveCount(0);
});

test('puts stores ahead of promotions and shares only configured signature dishes', async ({ page }) => {
  await page.goto('/app');
  const list = page.getByRole('region', { name: 'Restaurantes próximos' });
  const dish = list.locator('.local-signature').first();
  await expect(dish).toContainText('Smash Duplo da Casa');
  await expect(dish).toContainText(/30,00/);
  await expect(list.getByText(/42 avaliações verificadas/)).toHaveCount(1);
  const order = await page.locator('.local-restaurant-grid').evaluate((grid) =>
    Boolean(grid.compareDocumentPosition(document.querySelector('.local-promo')!) & Node.DOCUMENT_POSITION_FOLLOWING));
  expect(order).toBe(true);
  await expect(page.getByRole('heading', { name: 'Da cozinha local' })).toHaveCount(0);
  await page.getByLabel('Cidade', { exact: true }).selectOption('Russas');
  await expect(list.locator('.local-signature')).toHaveCount(0);
  await expect(list.getByText('Só no guia')).toBeVisible();
});
