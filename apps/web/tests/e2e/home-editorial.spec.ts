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

test('vitrine editorial gira sob comando, tem três CTAs válidos e não cria oferta real', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  const editorial = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const pages = editorial.getByRole('group', { name: 'Escolher campanha' });
  const dots = pages.getByRole('button');
  const stage = editorial.locator('.local-campaign-stage');
  await expect(dots).toHaveCount(3);
  await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  await expect(stage).toHaveCSS('animation-name', 'none');
  await expect(stage.getByRole('heading', { name: 'Sabores da terra.' })).toBeVisible();
  await expect(stage.locator('img')).toHaveAttribute('src', '/images/sabores-da-terra-recorte.webp');
  await expect(stage.locator('svg path[d^="M5 127"], svg path[d^="M42 147"]')).toHaveCount(3);
  const visited = [];
  for (const [index, title, image] of [[0, 'Sabores da terra.', 'sabores-da-terra-recorte'], [1, 'Burger em oferta.', 'koma-campanha-burger'], [2, 'Clube KÔMA.', 'koma-campanha-cafe']] as const) {
    await dots.nth(index).click();
    await expect(stage.getByRole('heading', { name: title })).toBeVisible();
    await expect(dots.nth(index)).toHaveAttribute('aria-current', 'true');
    await expect(stage.locator('img')).toHaveAttribute('src', `/images/${image}.webp`);
    await expect.poll(() => stage.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(stage.getByRole('button')).toHaveCount(1);
    expect((await stage.getByRole('button').boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await dots.nth(index).boundingBox())!.width).toBeGreaterThanOrEqual(44);
    visited.push((await editorial.boundingBox())!.height);
  }
  expect(Math.max(...visited) - Math.min(...visited)).toBeLessThanOrEqual(3);
  await expect(stage).toContainText('Prévia do Clube');
  await stage.getByRole('button', { name: 'Conhecer o Clube' }).click();
  await expect(page.locator('#koma-clube')).toBeFocused();
  await page.getByRole('tab', { name: 'Início' }).click();
  await dots.first().focus();
  await dots.first().press('ArrowRight');
  await expect(dots.nth(1)).toBeFocused();
  await expect(stage).toContainText('Campanha-modelo');
  await expect(stage).not.toContainText(/R\$|%|grátis/i);
  await stage.getByRole('button', { name: 'Ver restaurantes' }).click();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
  await page.getByRole('tab', { name: 'Início' }).click();
  await stage.getByRole('button', { name: 'Explorar lojas' }).click();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
});
