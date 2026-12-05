import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { selectKomiCity } from './support/komi-city';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`busca compartilhada, filtros e volta direta do produto (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: colorScheme === 'dark' ? 'reduce' : 'no-preference' });
    await page.goto('/app');
    await page.getByRole('searchbox', { name: 'Buscar restaurante' }).fill('  PÁPr   frit  ');
    const home = page.getByRole('region', { name: 'Restaurantes encontrados' });
    await expect(home.getByRole('article')).toHaveCount(1);
    await expect(home).toContainText('Brasa do Vale Burger');
    await expect(home).not.toContainText('Fritas Rústicas');
    await page.getByRole('button', { name: 'Buscar pratos no Guia' }).click();
    const term = page.getByRole('searchbox');
    await expect(term).toHaveValue('  PÁPr   frit  ');
    const mode = page.getByRole('group', { name: 'Tipo de resultado' });
    const dishes = mode.getByRole('button', { name: 'Pratos', exact: true });
    const stores = mode.getByRole('button', { name: 'Restaurantes', exact: true });
    await expect(dishes).toHaveAttribute('aria-pressed', 'true');
    await stores.click();
    const results = page.getByRole('region', { name: 'Restaurantes do guia' });
    await expect(results.locator('article.home-list-row')).toContainText('Brasa do Vale Burger');
    await dishes.click();
    await stores.click();
    await dishes.click();
    await expect(term).toHaveValue('  PÁPr   frit  ');

    const filter = page.getByRole('button', { name: 'Aceita pedidos agora', exact: true });
    await filter.click();
    const row = page.getByRole('button', { name: /Fritas Rústicas com Páprica.*Brasa do Vale Burger/ });
    await row.scrollIntoViewIfNeeded();
    const y = await row.evaluate(element => element.getBoundingClientRect().top);
    await row.click();
    await expect(page.getByRole('dialog', { name: 'Fritas Rústicas com Páprica' })).toBeVisible();
    await page.goBack();
    await expect(row).toBeFocused();
    await expect(row).toContainText(/R\$\s*\d/);
    await expect(row.locator('img')).toHaveAttribute('src', '/images/porcao-fritas.jpg');
    await expect(dishes).toHaveAttribute('aria-pressed', 'true');
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await expect(term).toHaveValue('  PÁPr   frit  ');
    await expect(page.getByRole('button', { name: /Cidade, Limoeiro do Norte/ })).toBeVisible();
    expect(Math.abs(await row.evaluate(element => element.getBoundingClientRect().top) - y)).toBeLessThanOrEqual(2);
    const audit = await new AxeBuilder({ page }).include('.komi-explore').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(audit.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) }))).toEqual([]);
  });
}

test('separa vazios, itens indisponíveis e restaurantes sem pedido', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  const term = page.getByRole('searchbox');
  const mode = page.getByRole('group', { name: 'Tipo de resultado' });
  await term.fill('porcao do dia');
  await expect(mode.getByRole('button', { name: 'Restaurantes' })).toHaveAttribute('aria-pressed', 'true');
  await mode.getByRole('button', { name: 'Pratos' }).click();
  await page.getByRole('button', { name: /Porção do dia.*Indisponível/ }).click();
  const dish = page.getByRole('dialog');
  await expect(dish.getByRole('button', { name: /Adicionar/ })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await term.fill('zz999');
  await expect(page.locator('.explore-empty')).toContainText('Nenhum prato encontrado.');
  await expect(page.getByRole('button', { name: 'Restaurantes em Quero Provar' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar à descoberta' }).click();
  await expect(term).toBeFocused();
  await expect(term).toHaveValue('');
  await expect(mode).toHaveCount(0);

  await selectKomiCity(page, 'Russas');
  await term.fill('sertão');
  await expect(page.getByRole('region', { name: 'Restaurantes do guia' })).toContainText(/Só no guia/i);
  await term.fill('  porCÂ  ');
  await mode.getByRole('button', { name: 'Pratos' }).click();
  await expect(page.getByRole('button', { name: /Porção da casa.*Restaurante fechado/ })).toBeVisible();
  await selectKomiCity(page, 'Tabuleiro do Norte');
  await expect(term).toHaveValue('');
  await term.fill('porção');
  await mode.getByRole('button', { name: 'Pratos' }).click();
  await expect(page.locator('.explore-empty')).toContainText('O guia desta cidade ainda está vazio.');
  await page.getByRole('button', { name: 'Escolher outra cidade' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
});
