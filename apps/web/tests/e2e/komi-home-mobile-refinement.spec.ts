import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

test('clarifies restaurant modalities and saves without opening the menu', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("komi-home-saved-v1", "[]"));
  await page.goto('/app');
  await selectKomiCity(page, 'Todas as cidades');
  const row = page.locator('.home-list-row').filter({ hasText: 'Brasa do Vale Burger' });
  await expect(row).toContainText('Limoeiro do Norte');
  await expect(row).toContainText(/Aberto.*Entrega.*Retirada/);
  await expect(row).not.toContainText(/\d+ min|R\$/);
  const save = row.getByRole('button', { name: 'Salvar Brasa do Vale Burger em Quero Provar' });
  await expect(save).toBeVisible();
  const target = await save.boundingBox();
  expect(target!.width).toBeGreaterThanOrEqual(44);
  expect(target!.height).toBeGreaterThanOrEqual(44);
  await save.click();
  const remove = row.getByRole('button', { name: 'Remover Brasa do Vale Burger de Quero Provar' });
  await expect(remove).toHaveAttribute('aria-pressed', 'true');
  await remove.click();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  await row.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' }).click();
  await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(row).toBeInViewport();
});

test('preserves the banner and controls while filtering and explains Clube coverage', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const filters = page.getByRole('group', { name: 'Filtros de restaurantes' });
  const categories = page.getByRole('group', { name: 'Categorias gastronômicas' });
  const before = await Promise.all([banner.boundingBox(), categories.boundingBox(), filters.boundingBox()]);
  await filters.getByRole('button', { name: 'Retirada' }).click();
  const after = await Promise.all([banner.boundingBox(), categories.boundingBox(), filters.boundingBox()]);
  expect(before.map(v => v?.y)).toEqual(after.map(v => v?.y));
  await expect(banner.getByRole('button', { name: 'Pausar rotação', exact: true })).toHaveCount(0);
  await selectKomiCity(page, 'Tabuleiro do Norte');
  const club = page.getByRole('region', { name: 'Clube KÔMI' });
  await expect(club).toContainText(/Sem cobertura.*Tabuleiro do Norte/);
  await club.getByRole('button', { name: 'Ver cobertura do Clube KÔMI' }).click();
  const dialog = page.getByRole('dialog', { name: 'Clube KÔMI' });
  await expect(dialog).toContainText('Tabuleiro do Norte');
  await expect(dialog.getByRole('button', { name: /assinar|contratar/i })).toHaveCount(0);
});

test('settles the campaign layers while stepping manually with rotation paused', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  test.skip(process.env.NEXT_PUBLIC_KOMI_QA_CAMPAIGNS !== '1', 'build explícita para testar rotação');
  await page.goto('/app?qa-campanhas=1');
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  await page.getByRole('button', { name: 'Abrir atalhos' }).click();
  const rotation = page.getByRole('switch', { name: /Rotação automática dos banners/ });
  await rotation.click();
  await expect(rotation).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('button', { name: 'Fechar atalhos' }).click();
  const pages = banner.locator('button[data-page]');
  await pages.nth(1).click();
  await expect(pages.nth(1)).toHaveAttribute('aria-current', 'true');
  await expect(banner.getByRole('heading')).toHaveCSS('opacity', '1');
  await pages.nth(0).click();
  await expect(pages.nth(0)).toHaveAttribute('aria-current', 'true');
  await expect(banner.getByRole('heading')).toHaveCSS('opacity', '1');
  await expect(banner.getByRole('button', { name: /Pausar|Retomar rotação/ })).toHaveCount(0);
  await expect(banner.locator('[data-motion-layer="progress"]')).toHaveCount(0);
});
