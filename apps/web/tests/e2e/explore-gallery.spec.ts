import { expect, test } from '@playwright/test';
import AxeBuilder from "@axe-core/playwright";

test('coleções e Salvos filtram a mesma galeria sem abrir o prato ao salvar', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  const groups = page.getByRole('group', { name: 'Coleções' });
  await expect(groups.getByRole('button', { name: 'Cafés e doces' })).toHaveCount(0);
  await groups.getByRole('button', { name: 'Para beliscar' }).click();
  const gallery = page.getByRole('region', { name: 'Galeria de pratos' });
  await expect(gallery.getByRole('article')).toHaveCount(1);
  await gallery.getByRole('button', { name: 'Salvar prato: Fritas Rústicas com Páprica' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await groups.getByRole('button', { name: 'Salvos' }).click();
  await expect(gallery.getByRole('article')).toHaveCount(1);
  await gallery.getByRole('button', { name: /Fritas Rústicas com Páprica.*Brasa do Vale Burger/ }).click();
  await expect(page.getByRole('dialog')).toContainText('Fritas Rústicas com Páprica');
});

test('Ver todos mantém o guia; busca em Pratos não esconde cidades nem usa foto falsa', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('button', { name: 'Ver todos' }).click();
  const modes = page.getByRole('group', { name: 'O que explorar' });
  await expect(modes.getByRole('button', { name: 'Restaurantes' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Restaurantes próximos' }).getByRole('article')).toHaveCount(2);
  await modes.getByRole('button', { name: 'Pratos' }).click();
  await page.getByRole('searchbox').fill('marmita');
  const entry = page.getByRole('article').filter({ hasText: 'Marmitaria Raiz' });
  await expect(entry).toHaveCount(1);
  await expect(entry.locator('.explore-art img')).toHaveCount(0);
  await page.getByLabel('Cidade', { exact: true }).selectOption('Russas');
  await expect(entry).toHaveCount(0);
  await expect(page.getByText('Nenhum prato encontrado.')).toBeVisible();
});

test('Explorar mantém contraste e largura em claro e escuro', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/app');
    await page.getByRole('tab', { name: 'Explorar' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', colorScheme);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    const dimensions = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, screen: window.innerWidth }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.screen);
  }
});
