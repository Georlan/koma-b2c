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
    await expect(saved).toContainText('Brasa do Vale Burger');
    await saved.getByRole('button', { name: 'Voltar ao início' }).click();
    await avatar.click();
    await drawer.getByRole('button', { name: 'Clube KÔMI' }).click();
    const club = page.getByRole('dialog', { name: 'Clube KÔMI' });
    await expect(club).toBeVisible();
    await club.getByRole('button', { name: 'Fechar' }).click();
    await expect(avatar).toBeFocused();
    await avatar.click();
    await drawer.getByRole('button', { name: /Configurações/ }).click();
    await expect(page.locator('#local-appearance')).toBeFocused();
  }
});

test('filtros rápidos combinam categoria e modalidade e omitem opções sem dados', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00Z'));
  await page.goto('/app');
  const chips = page.getByRole('group', { name: 'Filtros de restaurantes' });
  const list = page.getByRole('region', { name: /Restaurantes da cidade|Restaurantes mais próximos/ });
  await selectKomiCity(page, 'Russas');
  const campaign = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  await expect(campaign).toBeVisible();
  const y = (await chips.boundingBox())!.y;
  await chips.getByRole('button', { name: 'Retirada' }).click();
  await expect(campaign).toBeVisible();
  expect((await chips.boundingBox())!.y).toBe(y);
  await expect(list.getByRole('article')).toHaveCount(1);
  await expect(list).toContainText('Cozinha da Praça');
  await expect(chips.getByRole('button', { name: 'Entrega' })).toHaveCount(0);
  await expect(chips.getByRole('button', { name: 'Abertos' })).toHaveCount(0);
  await page.getByRole('group', { name: 'Categorias gastronômicas' })
    .getByRole('button', { name: 'Cozinha regional' }).click();
  await expect(chips.getByRole('button', { name: 'Retirada' })).toHaveAttribute('aria-pressed', 'true');
  await expect(list.getByRole('article')).toHaveCount(0);
  const reset = page.getByRole('button', { name: 'Limpar filtros' });
  await expect(reset).toHaveCount(1);
  await expect(list.getByRole('status')).toHaveText('Nenhum restaurante com esses filtros.');
  await reset.click();
  await expect(chips.getByRole('button', { name: 'Limpar filtros' })).toHaveCount(0);
  await expect(chips.getByRole('button', { name: 'Todos', exact: true })).toHaveCount(0);
  await expect(list.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Para o almoço' })).toContainText('Cantina do Sertão');
  await expect(page.getByRole('searchbox')).toHaveAccessibleName('Buscar restaurante');
});
