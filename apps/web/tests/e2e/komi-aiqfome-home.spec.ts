import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Home de restaurantes: filtros, fechamento e retorno (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app');
    const catalog = page.locator('.home-restaurant-list').first();
    const banner = page.locator('.local-campaign-stage').first();
    await expect(catalog.locator('[data-availability=pedidos]')).toHaveCount(2);
    const club = page.getByRole('region', { name: 'Clube KÔMI' });
    await expect(club).toHaveCount(1);
    const y = (await banner.boundingBox())!.y + await page.evaluate(() => scrollY);
    const toggles = page.getByRole('group', { name: 'Filtros de restaurantes' });
    for (const label of ['Abertos', 'Entrega', 'Retirada']) {
      const toggle = toggles.getByRole('button', { name: label, exact: true });
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    }
    expect((await banner.boundingBox())!.y + await page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
    await expect(catalog.getByText('Entrega grátis')).toHaveCount(0);
    await expect(catalog.getByText('Salão')).toBeVisible();
    await toggles.getByRole('button', { name: 'Limpar filtros' }).click();

    await selectKomiCity(page, 'Russas');
    const closed = catalog.locator('[data-availability=fechada]');
    await expect(closed).toContainText('Fechado');
    await expect.poll(() => closed.locator('.home-list-art').evaluate(el => getComputedStyle(el, '::after').content)).not.toBe('none');
    await expect(closed.locator('.home-list-art > :is(img,svg)').first()).toHaveCSS('opacity', '0.32');
    await expect(closed.getByRole('heading')).toHaveCSS('opacity', '1');
    await expect(closed).toContainText('Horário não informado');
    await expect(closed).not.toContainText('Abre');
    const route = closed.getByRole('button', { name: 'Ver cardápio de Cozinha da Praça' });
    const save = closed.getByRole('button', { name: /Salvar Cozinha da Praça/ });
    await save.click();
    await expect(closed.getByRole('button', { name: /Remover Cozinha da Praça/ })).toHaveAttribute('aria-pressed', 'true');
    await route.scrollIntoViewIfNeeded();
    const beforeOpen = await page.evaluate(() => scrollY);
    await route.click();
    await expect(page.getByRole('heading', { name: 'Cozinha da Praça' })).toBeVisible();
    await expect(page.getByRole('button', { name: /adicionar/i })).toHaveCount(0);
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await expect(route).toBeFocused();
    expect(Math.abs(await page.evaluate(() => scrollY) - beforeOpen)).toBeLessThanOrEqual(2);

    await page.getByRole('searchbox', { name: 'Buscar restaurante' }).fill('Cantina');
    await expect(catalog.locator('[data-availability=guia]')).toContainText('Sem pedidos pelo app');
    await page.getByRole('searchbox', { name: 'Buscar restaurante' }).clear();
    await selectKomiCity(page, 'Tabuleiro do Norte');
    await expect(page.getByRole('heading', { name: /Ainda não chegamos/ })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Ofertas da cidade' })).toHaveCount(0);
    await expect(club).toHaveAttribute('data-club-state', 'uncovered');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}

test('tocar de novo em uma categoria restaura a lista sem mover a campanha', async ({ page }) => {
  await page.goto('/app');
  const categories = page.getByRole('group', { name: 'Categorias gastronômicas' });
  const bakery = categories.getByRole('button', { name: 'Hamburguerias' });
  const catalog = page.locator('.home-restaurant-list').first();
  const campaign = page.locator('.local-campaign-stage').first();
  const original = await catalog.getByRole('article').count();
  const y = await campaign.evaluate(el => el.getBoundingClientRect().top + scrollY);
  await bakery.click();
  await expect(bakery).toHaveAttribute('aria-pressed', 'true');
  await expect(catalog.getByRole('article')).toHaveCount(1);
  await bakery.click();
  await expect(bakery).toHaveAttribute('aria-pressed', 'false');
  await expect(catalog.getByRole('article')).toHaveCount(original);
  expect(await campaign.evaluate(el => el.getBoundingClientRect().top + scrollY)).toBe(y);
});
