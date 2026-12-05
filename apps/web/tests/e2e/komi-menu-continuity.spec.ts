import { expect, test } from '@playwright/test';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`voltar fecha uma subtela por vez e recupera a origem (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app');
    const filter = page.getByRole('button', { name: 'Entrega', exact: true });
    await filter.click();
    const source = page.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' });
    await source.scrollIntoViewIfNeeded();
    await source.focus();
    const originY = await page.evaluate(() => scrollY);
    const rowTop = (await source.boundingBox())?.y ?? 0;
    await source.click();

    const header = page.locator('.komi-store-head');
    const info = header.getByRole('button', { name: 'Informações da loja' });
    await info.click();
    await expect(page.getByRole('dialog', { name: 'Informações da loja' })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(header).toContainText('Brasa do Vale Burger');
    await expect(info).toBeFocused();

    const search = page.getByRole('searchbox', { name: 'Buscar no cardápio' });
    const burg = page.getByRole('button', { name: 'Burgers', exact: true });
    await burg.click();
    await search.fill('smash');
    const item = page.getByRole('button', { name: 'Ver detalhes de Smash Duplo da Casa' });
    await item.scrollIntoViewIfNeeded();
    const menuY = await page.evaluate(() => scrollY);
    await item.click();
    await expect(page.getByRole('dialog', { name: 'Smash Duplo da Casa' })).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(search).toHaveValue('smash');
    await expect(burg).toHaveAttribute('aria-pressed', 'true');
    await expect(item).toBeFocused();
    expect(Math.abs(await page.evaluate(() => scrollY) - menuY)).toBeLessThanOrEqual(2);
    await page.goForward();
    await expect(page.getByRole('dialog', { name: 'Smash Duplo da Casa' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(item).toBeFocused();

    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await expect(source).toBeFocused();
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    const returnedY = await page.evaluate(() => scrollY);
    const returnedTop = (await source.boundingBox())?.y ?? 0;
    expect(Math.min(Math.abs(returnedY - originY), Math.abs(returnedTop - rowTop))).toBeLessThanOrEqual(2);
    await expect(page.getByRole('button', { name: /Cidade, Limoeiro do Norte/ })).toBeVisible();
  });
}
