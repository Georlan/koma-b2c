import { expect, test, type Locator } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

async function expectPanelFits(panel: Locator, close: Locator) {
  await expect(panel).toBeVisible();
  await expect(close).toBeVisible();
  const dimensions = await close.evaluate(button => {
    const panel = button.closest('dialog')!;
    const rect = panel.getBoundingClientRect();
    const target = button.getBoundingClientRect();
    return {
      panelLeft: rect.left, panelRight: rect.right, panelBottom: rect.bottom, contentWidth: panel.scrollWidth, panelWidth: panel.clientWidth,
      targetLeft: target.left, targetRight: target.right, targetTop: target.top, targetBottom: target.bottom,
      width: document.documentElement.clientWidth, height: document.documentElement.clientHeight,
    };
  });
  expect(dimensions.panelLeft).toBeGreaterThanOrEqual(-1);
  expect(dimensions.panelRight).toBeLessThanOrEqual(dimensions.width + 1);
  expect(dimensions.panelBottom).toBeLessThanOrEqual(dimensions.height + 1);
  expect(dimensions.contentWidth).toBeLessThanOrEqual(dimensions.panelWidth + 1);
  expect(dimensions.targetLeft).toBeGreaterThanOrEqual(0);
  expect(dimensions.targetRight).toBeLessThanOrEqual(dimensions.width);
  expect(dimensions.targetTop).toBeGreaterThanOrEqual(0);
  expect(dimensions.targetBottom).toBeLessThanOrEqual(dimensions.height);
  expect(dimensions.targetRight - dimensions.targetLeft).toBeGreaterThanOrEqual(44);
  expect(dimensions.targetBottom - dimensions.targetTop).toBeGreaterThanOrEqual(44);
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`keeps consumer panels and their close targets inside the viewport (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app?clube=membro');
    const trigger = page.getByRole('region', { name: 'Clube KÔMI' }).getByRole('button', { name: /Ver Clube KÔMI, prévia/ });
    await expect(page.getByRole('region', { name: 'Clube KÔMI' })).toHaveAttribute('data-club-state', 'member');
    await trigger.scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => scrollY);
    const layout = await page.evaluate(() => ({ page: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth, inner: innerWidth }));
    expect(layout.scroll).toBe(layout.page);
    expect(layout.inner).toBe(layout.page);
    await trigger.click();
    const club = page.getByRole('dialog', { name: 'Clube KÔMI' });
    const closeClub = club.getByRole('button', { name: 'Fechar', exact: true });
    await expectPanelFits(club, closeClub);
    await closeClub.click();
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBeCloseTo(y, 0);

    for (const [name, panelName, closeName] of [
      [/^Cidade,/, 'Localização para explorar', /Fechar/],
      [/^Avisos/, 'Avisos', 'Fechar'],
    ] as const) {
      const button = page.getByRole('button', { name }).first();
      await button.click();
      const panel = page.getByRole('dialog', { name: panelName });
      const close = panel.getByRole('button', { name: closeName });
      await expectPanelFits(panel, close);
      await close.click();
      await expect(button).toBeFocused();
    }

    await expect(page.getByRole('button', { name: 'Endereço de entrega' })).toHaveCount(0);

    const shortcuts = page.getByRole('button', { name: 'Abrir atalhos' });
    await shortcuts.click();
    await page.getByRole('button', { name: /Preferências gastronômicas/ }).click();
    const preferences = page.getByRole('dialog', { name: 'Preferências gastronômicas' });
    await expectPanelFits(preferences, preferences.getByRole('button', { name: 'Fechar preferências' }));
    await page.keyboard.press('Escape');
    await expect(preferences).toHaveCount(0);

    await page.getByRole('button', { name: 'Ver condições de Marmita M Frango Grelhado' }).click();
    const offer = page.getByRole('dialog', { name: 'Condições da oferta' });
    await expectPanelFits(offer, offer.getByRole('button', { name: 'Fechar', exact: true }));
    await offer.getByRole('button', { name: 'Ver prato', exact: true }).click();
    const dish = page.getByRole('dialog', { name: 'Marmita M Frango Grelhado' });
    const closeDish = dish.getByRole('button', { name: 'Fechar', exact: true });
    await expectPanelFits(dish, closeDish);
    await dish.getByRole('radio', { name: 'Tamanho M' }).check();
    await dish.getByRole('radio', { name: 'Baião' }).check();
    await dish.getByRole('button', { name: /^Adicionar/ }).click();
    await page.getByRole('button', { name: /1 item na sacola/ }).click();
    const manageAddress = page.getByRole('button', { name: 'Selecionar endereço' });
    await manageAddress.click();
    const address = page.getByRole('dialog', { name: 'Endereço de entrega' });
    const closeAddress = address.getByRole('button', { name: 'Fechar', exact: true });
    await expectPanelFits(address, closeAddress);
    await closeAddress.click();
    await expect(manageAddress).toBeFocused();
    await page.getByRole('tab', { name: 'Início' }).click();

    await selectKomiCity(page, 'Tabuleiro do Norte');
    await page.getByRole('button', { name: 'Quero o KÔMI na minha cidade' }).click();
    const interest = page.getByRole('dialog', { name: 'Registrar interesse na cidade' });
    await expectPanelFits(interest, interest.getByRole('button', { name: 'Fechar', exact: true }));
    await interest.getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(interest).toHaveCount(0);
  });
}
