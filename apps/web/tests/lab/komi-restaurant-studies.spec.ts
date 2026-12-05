import { expect, test } from '@playwright/test';

for (const theme of ['Claro', 'Escuro']) {
  test(`laboratório: espera real, falha e catálogo vazio (${theme})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    let release: (() => void) | undefined;
    let failed = false;
    await page.route('**/dev/motion/catalog-preview?*', async route => {
      if (failed) { await route.abort('internetdisconnected'); return; }
      await new Promise<void>(resolve => { release = resolve; });
      await route.continue();
    });
    await page.goto('/dev/motion');
    await page.getByRole('combobox', { name: 'Tema', exact: true }).selectOption({ label: theme });
    const preview = page.getByRole('region', { name: 'Estudo de continuidade do cardápio' });
    const start = preview.getByRole('button', { name: 'Abrir cardápio de teste' });
    await start.click();
    const skeleton = preview.getByRole('status', { name: 'Carregando cardápio' });
    await expect(skeleton).toBeVisible();
    const before = (await skeleton.boundingBox())!.height;
    await expect(preview.getByRole('heading', { name: 'Brasa do Vale Burger' })).toHaveCount(0);
    await expect.poll(() => Boolean(release)).toBe(true);
    release!();
    await expect(preview.getByRole('heading', { name: 'Brasa do Vale Burger' })).toBeVisible();
    await expect(skeleton).toHaveCount(0);
    const after = (await preview.locator('.komi-menu-preview-content').boundingBox())!.height;
    expect(Math.abs(after - before)).toBeLessThanOrEqual(6);

    failed = true;
    await start.click();
    await expect(preview.getByRole('alert')).toContainText('Não foi possível carregar');
    await expect(skeleton).toHaveCount(0);
    failed = false;
    release = undefined;
    await preview.getByLabel('Catálogo vazio').check();
    await start.click();
    await expect.poll(() => Boolean(release)).toBe(true);
    release!();
    await expect(preview.getByRole('status')).toHaveText('Cardápio ainda não disponível.');
    await expect(preview.getByRole('alert')).toHaveCount(0);
  });
}
