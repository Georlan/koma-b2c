import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00Z'));
  await page.goto('/app');
});

test('scopes campaigns, categories and discovery across the three prototype cities', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /Restaurantes da cidade|Restaurantes mais próximos/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Hambúrguer da semana/ })).toHaveCount(1);
  await expect(page.locator('.komi-discovery')).toHaveCount(0);
  await page.getByRole('button', { name: 'Abrir atalhos' }).click();
  await page.getByRole('button', { name: 'Preferências gastronômicas' }).click();
  await expect(page.getByRole('dialog', { name: 'Preferências gastronômicas' })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar preferências' }).click();
  await selectKomiCity(page, 'Russas');
  await expect(page.getByRole('heading', { name: /Restaurantes da cidade|Restaurantes mais próximos/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Hambúrguer da semana/ })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Categorias gastronômicas' }).getByText('Hamburguerias')).toHaveCount(0);
  const section = page.getByRole('region', { name: 'Para o almoço' });
  await expect(section.getByText('No guia · Não aceita pedidos pelo app')).toBeVisible();
  await expect(section.locator('img')).toHaveCount(0); // no store-authorized cover in this fixture
  await expect(section.locator('[data-rail]')).toHaveCount(0);
  await selectKomiCity(page, 'Tabuleiro do Norte');
  await expect(page.getByRole('heading', { name: 'Ainda não chegamos a Tabuleiro do Norte' })).toBeVisible();
  await expect(page.locator('.komi-discovery,.local-categories')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Hambúrguer da semana/ })).toHaveCount(0);
});

test('keeps the full commercial list and never fills the shelf with repeated restaurants', async ({ page }) => {
  await selectKomiCity(page, 'Todas as cidades');
  const shelf = page.getByRole('region', { name: 'Para o almoço' });
  await expect(shelf.locator('article')).toHaveCount(1);
  await expect(shelf.locator('.komi-discovery-location')).toHaveText('Russas');
  await expect(page.locator('.home-restaurant-list').getByText('Cozinha da Praça')).toBeVisible();
  await expect(page.locator('.home-restaurant-list').getByText('Cantina do Sertão')).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Escolha pela ocasião' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Personalizar' })).toHaveCount(0);
  await shelf.getByRole('button', { name: 'Ver Cantina do Sertão' }).click();
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await expect(shelf.getByRole('button', { name: 'Ver Cantina do Sertão' })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});
