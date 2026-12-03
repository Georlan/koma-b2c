import { expect, test } from '@playwright/test';

test('keeps guide-only stores discoverable but out of the orderable filter', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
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
  const list = page.getByRole('region', { name: 'Restaurantes próximos' });
  await list.getByRole('button', { name: 'Aceita pedidos agora' }).click();
  await list.getByRole('button', { name: 'Ver cardápio' }).first().click();
  await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(list.getByRole('button', { name: 'Aceita pedidos agora' })).toHaveAttribute('aria-pressed', 'true');
  await expect(list.getByRole('article')).toHaveCount(2);
});
