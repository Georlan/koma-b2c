import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`painel preserva o rascunho, contagem, busca e atalhos (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: colorScheme === 'dark' ? 'reduce' : 'no-preference' });
    await page.goto('/app');
    await page.getByRole('tab', { name: 'Explorar' }).click();
    const trigger = page.locator('[data-guide-filters]');
    const guide = page.getByRole('region', { name: 'Restaurantes do guia' });
    const panel = page.getByRole('dialog', { name: 'Filtros do Guia' });
    await expect(guide.getByRole('article')).toHaveCount(2);
    await trigger.click();
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('button', { name: 'Cancelar filtros' })).toBeFocused();
    await expect(panel.getByRole('radio', { name: 'Avaliação verificada' })).toBeVisible();
    await panel.getByRole('checkbox', { name: 'Hamburguerias' }).check();
    await panel.getByRole('checkbox', { name: 'Marmitarias' }).check();
    await panel.getByRole('checkbox', { name: 'Entrega' }).check();
    await panel.getByRole('radio', { name: 'Aceita pedidos agora' }).check();
    await expect(panel.getByRole('status')).toHaveText('2 restaurantes');
    let audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(audit.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
    await panel.getByRole('checkbox', { name: 'Marmitarias' }).uncheck();
    await expect(panel.getByRole('status')).toHaveText('1 restaurante');
    await panel.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAccessibleName(/Filtros 3 filtros ativos/);
    await expect(guide.getByRole('article')).toHaveCount(1);
    const orderable = guide.getByRole('button', { name: 'Aceita pedidos agora', exact: true });
    await expect(orderable).toHaveAttribute('aria-pressed', 'true');

    const term = page.getByRole('searchbox');
    await term.fill('frango grelhado');
    await page.getByRole('button', { name: 'Pratos', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Pratos encontrados' }).getByRole('status')).toHaveText(/Nenhum prato encontrado/);
    await trigger.click();
    await panel.getByRole('button', { name: 'Limpar', exact: true }).click();
    await expect(panel.getByRole('status')).toHaveText('1 prato');
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAccessibleName(/3 filtros ativos/);

    await trigger.click();
    await panel.getByRole('button', { name: 'Limpar', exact: true }).click();
    await page.goBack();
    await expect(panel).toHaveCount(0);
    await expect(trigger).toHaveAccessibleName(/3 filtros ativos/);
    await page.getByRole('button', { name: 'Remover filtros' }).click();
    await expect(term).toHaveValue('frango grelhado');
    await expect(trigger).toHaveAccessibleName('Filtros');
    await expect(page.getByRole('region', { name: 'Pratos encontrados' }).getByRole('status')).toHaveText('1 prato');
    await expect(page.getByRole('button', { name: /Marmita M Frango Grelhado/ })).toBeVisible();

    await selectKomiCity(page, 'Russas');
    await trigger.click();
    await expect(panel.getByRole('radio', { name: 'Avaliação verificada' })).toHaveCount(0);
    await expect(panel.getByRole('checkbox', { name: 'Entrega' })).toHaveCount(0);
    await expect(panel.getByRole('radio', { name: 'Aceita pedidos agora' })).toHaveCount(0);
    await panel.getByRole('radio', { name: 'Só no guia' }).check();
    await expect(panel.getByRole('status')).toHaveText('1 restaurante');
    await panel.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(guide.getByRole('article')).toHaveCount(1);
    await expect(guide.getByRole('article')).toContainText('Cantina do Sertão');
    await selectKomiCity(page, 'Tabuleiro do Norte');
    await expect(trigger).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Escolher outra cidade' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    audit = await new AxeBuilder({ page }).include('.komi-explore').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(audit.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  });
}

test('arrastar o painel fecha sem aplicar e devolve foco', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  const trigger = page.locator('[data-guide-filters]');
  await trigger.click();
  const panel = page.getByRole('dialog', { name: 'Filtros do Guia' });
  await panel.getByRole('checkbox', { name: 'Hamburguerias' }).check();
  const handle = panel.locator('.komi-preferences-grab');
  const position = await handle.boundingBox();
  expect(position).not.toBeNull();
  const x = position!.x + position!.width / 2, y = position!.y + position!.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 98, { steps: 5 });
  await page.mouse.up();
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAccessibleName('Filtros');
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`resume filtros no painel, remove individualmente e preserva foco (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app');
    const homeOpen = page.locator('.home-list-row .komi-availability[data-state="pedidos"]').first();
    const openColor = await homeOpen.evaluate(element => getComputedStyle(element).color);
    await page.getByRole('tab', { name: 'Explorar' }).click();
    const results = page.getByRole('region', { name: 'Restaurantes do guia' });
    await expect(results.locator('.local-restaurant--guide')).toHaveCount(2);
    await expect(results.locator('.local-restaurant--guide .komi-availability[data-state="pedidos"]').first()).toHaveCSS('color', openColor);

    const open = page.locator('[data-guide-filters]');
    const panel = page.getByRole('dialog', { name: 'Filtros do Guia' });
    await open.click();
    await expect(panel.getByRole('radio', { name: 'Todas as situações' })).toBeChecked();
    await expect(panel.getByRole('radio', { name: 'Sem filtro pessoal' })).toBeChecked();
    const category = panel.getByRole('checkbox', { name: 'Hamburguerias' });
    const chipStyle = await category.evaluate(el => ({
      input: getComputedStyle(el).getPropertyValue('-webkit-tap-highlight-color'),
      label: getComputedStyle(el.parentElement!).getPropertyValue('-webkit-tap-highlight-color')
    }));
    expect(chipStyle).toEqual({ input: 'rgba(0, 0, 0, 0)', label: 'rgba(0, 0, 0, 0)' });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(category).toBeFocused();
    await expect(category.locator('xpath=following-sibling::span')).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press('Space');
    await expect(category).toBeChecked();
    await panel.getByRole('checkbox', { name: 'Entrega' }).check();
    await panel.getByRole('button', { name: 'Aplicar filtros' }).click();

    await expect(open).toHaveAccessibleName(/2 filtros ativos/);
    await expect(results.locator('.explore-filters')).toHaveCount(1);
    const compact = results.locator('.home-list-row');
    await expect(compact).toHaveCount(1);
    await expect(compact).toContainText('Brasa do Vale Burger');
    await expect(compact.getByRole('button', { name: /Ver cardápio/ })).toBeVisible();

    await open.click();
    const removeCategory = panel.getByRole('button', { name: 'Remover filtro: Hamburguerias' });
    const removeDelivery = panel.getByRole('button', { name: 'Remover filtro: Entrega' });
    await removeCategory.focus();
    await expect(removeCategory).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(removeDelivery).toBeFocused();
    await expect(removeCategory).toHaveCount(0);
    await expect(panel.getByRole('status')).toHaveText('2 restaurantes');
    await page.keyboard.press('Escape');
    await expect(open).toHaveAccessibleName(/2 filtros ativos/);
    await expect(compact).toHaveCount(1);

    await open.click();
    await removeCategory.click();
    const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(audit.violations.map(({ id }) => id)).toEqual([]);
    await panel.getByRole('button', { name: 'Aplicar filtros' }).click();
    await expect(open).toHaveAccessibleName(/1 filtro ativo/);
    await expect(results.locator('.local-restaurant--guide')).toHaveCount(2);
    await page.getByRole('searchbox').fill('pizza inexistente');
    await expect(results.getByRole('status')).toHaveText(/Nenhum restaurante encontrado.*Tente outro termo ou ajuste os filtros/);
    await expect(results.locator('.komi-guide-empty-mark [data-komi-symbol="busca"]')).toBeVisible();
    await results.getByRole('button', { name: 'Remover filtros' }).click();
    await expect(page.getByRole('searchbox')).toHaveValue('pizza inexistente');
    await expect(open).toHaveAccessibleName('Filtros');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
}
