import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

for (const theme of ['light', 'dark'] as const) {
  test(`acabamento da Home: contraste, alvos e campos em ${theme}`, async ({ page }) => {
    await page.addInitScript(value => localStorage.setItem('koma-theme-pref', value), theme);
    await page.goto('/app');
    const club = page.getByRole('region', { name: 'Clube KÔMI' });
    const preview = club.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' });
    const size = await preview.boundingBox();
    expect(size?.width).toBeGreaterThanOrEqual(44);
    expect(size?.height).toBeGreaterThanOrEqual(44);
    const open = page.getByRole('button', { name: 'Abertos', exact: true });
    await open.click();
    await expect(open).toHaveAttribute('aria-pressed', 'true');
    await expect(club).toBeVisible();
    await page.getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(open).toHaveAttribute('aria-pressed', 'false');
    await expect(club).toBeVisible();

    const rules = ['color-contrast', 'label', 'button-name', 'aria-dialog-name'];
    const audit = async (selector: string) => {
      const results = await new AxeBuilder({ page }).include(selector).withRules(rules).analyze();
      expect(results.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
    };
    await audit('.komi-club-home');
    await preview.click();
    await audit('dialog[open]');
    await page.keyboard.press('Escape');
    await selectKomiCity(page, 'Tabuleiro do Norte');
    await audit('.komi-city-empty');
    await page.getByRole('button', { name: 'Quero o KÔMI na minha cidade' }).click();
    await audit('dialog[open]');
  });
}
