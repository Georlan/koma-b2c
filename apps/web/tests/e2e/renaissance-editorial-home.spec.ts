import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA');

for (const colorScheme of ['light', 'dark'] as const) {
  test(`curadoria tem superfície própria sem ocupar mais espaço (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.clock.setFixedTime(new Date('2026-12-18T15:00:00Z')); // Meio-dia em Fortaleza.
    await page.goto('/app/renaissance?estudo-guia=1#home');

    const editorial = page.getByRole('region', { name: 'Para o almoço' });
    const commercial = page.getByRole('region', { name: 'Abertos agora' });
    const card = editorial.locator('.kr-venue').first();
    const orderable = commercial.locator('.kr-venue').first();
    const openEditorial = card.locator('button').first();

    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', colorScheme);
    await expect(card.getByText('Só no Guia', { exact: true })).toBeVisible();
    await expect(orderable.getByText('Aceita pedidos', { exact: true })).toBeVisible();
    await expect(card).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(orderable).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(card).not.toContainText(/Aceita pedidos|Entrega grátis|R\$/);

    const heightDifference = await card.evaluate(row => (
      row.getBoundingClientRect().height - row.querySelector('.kr-street')!.getBoundingClientRect().height
    ));
    expect(heightDifference).toBeLessThanOrEqual(10);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

    await openEditorial.focus();
    await expect(openEditorial).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#store\/guia-/);
    await expect(page.getByRole('main')).not.toContainText(/Adicionar|Peça agora/);
  });
}
