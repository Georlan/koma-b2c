import { expect, test } from '@playwright/test';

test('home keeps restaurants in the first fold and the bar fixed', async ({ page }) => {
  await page.goto('/app');
  await expect(page.getByRole('complementary', { name: 'Destaque editorial da cidade' })).toBeVisible();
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

test('row is compact in both themes and bookmark does not open the restaurant', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-360', 'the accepted review size is 360 × 800');
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/app');
    const row = page.getByRole('article').filter({ hasText: 'Brasa do Vale Burger' });
    const art = await row.locator('.home-list-art').boundingBox();
    const bounds = await row.boundingBox();
    expect(art?.width).toBe(48);
    expect(art?.height).toBe(48);
    await expect(row.locator('.home-list-art')).toHaveCSS('border-top-left-radius', '50%');
    expect(bounds!.width).toBeGreaterThan(290);
    expect(bounds!.height).toBeLessThanOrEqual(72);
    await expect(row.getByText('Ver cardápio', { exact: true })).toHaveCount(0);
    await expect(row).toContainText('Entrega');
    await expect(row).not.toContainText(/min|R\$|grátis|Smash Duplo/);
    await row.getByRole('button', { name: 'Salvar Brasa do Vale Burger em Quero Provar' }).click();
    await expect(page.getByRole('heading', { name: 'Restaurantes próximos' })).toBeVisible();
    await expect(row.getByRole('button', { name: 'Salvar Brasa do Vale Burger em Quero Provar' })).toHaveAttribute('aria-pressed', 'false');
    await row.locator('.home-list-open').click({ position: { x: 132, y: 40 } });
    await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger', level: 1 })).toBeVisible();
  }
});

test('banner compacto é editorial e não abre prato, promoções ou compra', async ({ page }) => {
  await page.goto('/app');
  const editorial = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  await expect(editorial.getByRole('heading', { name: 'Sabores da terra.' })).toBeVisible();
  await expect(editorial.locator('img')).toHaveAttribute('src', '/images/sabores-da-terra-recorte.webp');
  const height = (await editorial.boundingBox())!.height;
  expect(height).toBeGreaterThanOrEqual(120);
  expect(height).toBeLessThanOrEqual(150);
  await expect(editorial).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const contours = editorial.locator('.local-home-banner-contours path');
  await expect(contours).toHaveCount(2);
  for (const path of await contours.all()) {
    await expect(path).toHaveAttribute('d', /^M.+ C.+ Z$/);
  }
  await expect(editorial.locator('img')).toHaveCSS('animation-name', 'none');
  expect((await editorial.getByRole('button').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(editorial.getByRole('button')).toHaveCount(1);
  await expect(editorial).not.toContainText(/R\$|desconto|oferta|disponível/i);
  await editorial.getByRole('button', { name: 'Explorar lojas da cidade' }).click();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
});
