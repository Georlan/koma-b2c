import { selectKomiCity } from './support/komi-city';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Quero Provar reúne restaurantes salvos sem abrir cardápio ao salvar', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  const guide = page.getByRole('region', { name: 'Restaurantes do guia' });
  await guide.getByRole('button', { name: 'Salvar Marmitaria Raiz em Quero Provar' }).click();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
  await guide.getByRole('button', { name: 'Quero Provar', exact: true }).click();
  const saved = page.getByRole('region', { name: 'Quero Provar' });
  await expect(saved.getByRole('heading')).toBeFocused();
  await expect(saved).toContainText('Marmitaria Raiz');
  await expect(saved).toContainText('Limoeiro do Norte');
  await saved.getByRole('button', { name: /Marmitaria Raiz, Limoeiro/ }).click();
  await expect(page.getByRole('heading', { name: 'Marmitaria Raiz' })).toBeVisible();
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await saved.getByRole('button', { name: 'Voltar ao Guia' }).click();
  await expect(guide.getByRole('button', { name: 'Quero Provar', exact: true })).toBeVisible();
});

test('a busca apresenta pratos à parte e a troca de cidade limpa a seleção', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  await page.getByRole('searchbox').fill('frango grelhado');
  const guide = page.getByRole('region', { name: 'Restaurantes do guia' });
  await expect(guide.getByRole('article')).toHaveCount(1);
  await expect(guide).toContainText('Marmitaria Raiz');
  await expect(guide).not.toContainText('Frango Grelhado');
  await page.getByRole('button', { name: 'Pratos', exact: true }).click();
  const dishes = page.getByRole('region', { name: 'Pratos encontrados' });
  await dishes.getByRole('button', { name: /Marmita M Frango Grelhado/ }).click();
  const detail = page.getByRole('dialog', { name: 'Marmita M Frango Grelhado' });
  await expect(detail).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dishes).toBeVisible();
  await selectKomiCity(page, 'Russas');
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(guide.getByRole('article')).toHaveCount(2);
  await expect(guide).not.toContainText('Marmitaria Raiz');
});

test('guia mantém contraste e largura em claro e escuro', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/app');
    await page.getByRole('tab', { name: 'Explorar' }).click();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    const dimensions = await page.evaluate(() => ({ content: document.documentElement.scrollWidth, screen: window.innerWidth }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.screen);
  }
});
