import { expect, test } from '@playwright/test';

for (const [mode, accent] of [['light', 'rgb(158, 55, 9)'], ['dark', 'rgb(255, 174, 126)']] as const) {
  test(`KÔMI · ${mode}: availability, illustrations and dock use the consumer palette`, async ({ page }) => {
    await page.addInitScript(theme => localStorage.setItem('koma-theme-pref', theme), mode);
    await page.goto('/app');
    await expect(page.locator('.home-list-availability .komi-availability[data-state="pedidos"]').first()).toHaveCSS('color', mode === 'light' ? 'rgb(23, 96, 68)' : 'rgb(139, 217, 173)');
    const dock = page.getByRole('navigation', { name: 'Navegação principal do aplicativo' });
    for (const name of ['Explorar', 'Registrar', 'Pedidos', 'Perfil', 'Início']) {
      const tab = dock.getByRole('tab', { name, exact: true });
      await tab.click();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(tab).toHaveCSS('color', accent);
      if (name === 'Explorar') {
        const art = page.locator('.local-restaurant-art svg path').first();
        await expect(art).toBeVisible();
        const fills = await page.locator('.local-restaurant-art svg path').evaluateAll(paths => paths.map(p => getComputedStyle(p).fill));
        expect(fills).toContain('rgb(48, 50, 53)');
        for (const legacy of ['rgb(22, 61, 50)', 'rgb(75, 136, 111)', 'rgb(185, 217, 183)']) expect(fills).not.toContain(legacy);
      }
    }
  });
}
