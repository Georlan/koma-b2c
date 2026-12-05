import { expect, test } from '@playwright/test';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`search uses one accessible, themed clear control throughout the ${colorScheme} journey`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/app');
    const verifyClear = async (label: string, value: string, clearLabel = 'Limpar busca') => {
      const input = page.getByRole('searchbox', { name: label, exact: true });
      const clear = page.getByRole('button', { name: clearLabel, exact: true });
      await expect(clear).toHaveCount(0);
      await input.fill(value);
      await expect(clear).toHaveCount(1);
      await expect(input).toHaveJSProperty('value', value);
      expect(await input.evaluate(el => getComputedStyle(el).getPropertyValue('-webkit-tap-highlight-color'))).toBe('rgba(0, 0, 0, 0)');
      const { width, height } = (await clear.boundingBox())!;
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Tab');
      await expect(clear).toBeFocused();
      await expect(clear).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Enter');
      await expect(input).toBeFocused();
      await expect(input).toHaveValue('');
      await expect(clear).toHaveCount(0);
    };
    await verifyClear('Buscar restaurante', 'sem-resultado-qa', 'Limpar busca de restaurantes');
    await page.getByRole('tab', { name: 'Explorar' }).click();
    await verifyClear('Buscar pratos ou restaurantes', 'Açaí');
    await page.getByRole('tab', { name: 'Início' }).click();
    await page.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger', exact: true }).first().click();
    await verifyClear('Buscar no cardápio', 'Smash', 'Limpar busca no cardápio');
  });
}
