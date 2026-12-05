import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`cardápio compacto e retorno aos filtros (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app');
    const row = page.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' });
    await row.click();
    const header = page.locator('.komi-store-head');
    await expect(header).toContainText('Brasa do Vale Burger');
    await expect(header).toContainText('Aberto');
    const info = header.getByRole('button', { name: 'Informações da loja' });
    await info.click();
    const panel = page.getByRole('dialog', { name: 'Informações da loja' });
    await expect(panel).toContainText('Horários por dia não informados');
    await expect(panel).not.toContainText('Pedido mínimo');
    await panel.getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(info).toBeFocused();
    const search = page.getByRole('searchbox', { name: 'Buscar no cardápio' });
    await search.fill('nao existe 324');
    await expect(page.getByText('Nenhum item encontrado no cardápio.')).toBeVisible();
    await search.fill('smash duplo');
    const dish = page.getByRole('button', { name: 'Ver detalhes de Smash Duplo da Casa' });
    await dish.click();
    const detail = page.getByRole('dialog', { name: 'Smash Duplo da Casa' });
    await expect(detail).toBeVisible();
    await detail.getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(search).toHaveValue('smash duplo');
    await expect(dish).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await expect(row).toBeFocused();

    await selectKomiCity(page, 'Russas');
    await page.getByRole('button', { name: 'Ver cardápio de Cozinha da Praça' }).click();
    await expect(header).toContainText('Fechado');
    await expect(header).toContainText('Horário não informado');
    await expect(page.getByRole('button', { name: /^Adicionar/ })).toHaveCount(0);
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await page.getByRole('searchbox', { name: 'Buscar restaurante' }).fill('Cantina');
    await page.getByRole('button', { name: 'Ver detalhes de Cantina do Sertão' }).click();
    await expect(header).toContainText('Sem pedidos pelo app');
    await expect(page.getByRole('searchbox', { name: 'Buscar no cardápio' })).toHaveCount(0);
  });
}

test('alcança a última categoria e produto, inclusive com a sacola fixa', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  await page.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' }).click();
  const rails = page.getByRole('group', { name: 'Categorias do cardápio' });
  await page.getByRole('button', { name: 'Adicionar Fritas Rústicas com Páprica' }).click();
  await rails.getByRole('button', { name: 'Bebidas', exact: true }).click();
  await expect(rails.getByRole('button', { name: 'Bebidas', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const last = page.getByRole('button', { name: 'Ver detalhes de Limonada com Hortelã' });
  await last.click();
  await expect(page.getByRole('dialog', { name: 'Limonada com Hortelã' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(last).toBeFocused();
  await expect(page.getByRole('button', { name: /1 item na sacola/ })).toBeVisible();
});
