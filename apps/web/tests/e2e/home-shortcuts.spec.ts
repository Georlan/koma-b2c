import { selectKomiCity } from './support/komi-city';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('at 360×800 the avatar drawer closes outside, on Escape, Back and after choosing a working shortcut', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-360', 'design target');
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app');
    const avatar = page.getByRole('button', { name: 'Abrir atalhos' });
    const drawer = page.getByRole('dialog', { name: 'Seus atalhos' });
    await avatar.click();
    await expect(drawer).toBeVisible();
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(axe.violations.map(({id, nodes}) => ({id, targets: nodes.map(({target}) => target)}))).toEqual([]);
    const bounds = await drawer.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.x).toBeGreaterThan(0);
    await expect(drawer.getByText('Modo visitante')).toBeVisible();
    await page.mouse.click(10, 450);
    await expect(drawer).toHaveCount(0);
    await expect(avatar).toBeFocused();
    await avatar.click();
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    await avatar.click();
    await page.goBack();
    await expect(drawer).toHaveCount(0);
    await avatar.click();
    await drawer.getByRole('button', { name: /Quero Provar/ }).click();
    await expect(drawer).toHaveCount(0);
    const saved = page.getByRole('region', { name: 'Quero Provar' });
    await expect(saved.getByRole('article')).toHaveCount(1);
    await saved.getByRole('button', { name: 'Limpar filtros' }).click();
    await avatar.click();
    await drawer.getByRole('button', { name: 'Clube KÔMI' }).click();
    await expect(page.locator('#koma-clube')).toBeFocused();
    await page.getByRole('tab', { name: 'Início' }).click();
    await avatar.click();
    await drawer.getByRole('button', { name: /Configurações/ }).click();
    await expect(page.locator('#local-appearance')).toBeFocused();
  }
});

test('filtros combinam estado e modalidades e Limpar aparece só com seleção', async ({ page }) => {
  await page.goto('/app');
  const chips = page.getByRole('group', { name: 'Filtros de restaurantes' });
  const list = page.getByRole('region', { name: 'Restaurantes da cidade' });
  await selectKomiCity(page, 'Russas');
  await chips.getByRole('button', { name: 'Retirada' }).click();
  await expect(list.getByRole('article')).toHaveCount(1);
  await expect(list).toContainText('Cozinha da Praça');
  await chips.getByRole('button', { name: 'Entrega' }).click();
  await expect(list.getByRole('article')).toHaveCount(0);
  await chips.getByRole('button', { name: 'Entrega' }).click();
  await expect(list.getByRole('article')).toHaveCount(1);
  await chips.getByRole('button', { name: 'Abertos' }).click();
  await expect(chips.getByRole('button', { name: 'Retirada' })).toHaveAttribute('aria-pressed', 'true');
  await expect(list.getByRole('article')).toHaveCount(0);
  await chips.getByRole('button', { name: 'Limpar filtros' }).click();
  await expect(chips.getByRole('button', { name: 'Limpar filtros' })).toHaveCount(0);
  await expect(chips.getByRole('button', { name: 'Todos', exact: true })).toHaveCount(0);
  await expect(list.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Seu próximo favorito' })).toContainText('Cantina do Sertão');
  await expect(page.getByRole('searchbox')).toHaveAccessibleName('Buscar restaurante');
});
