import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Experiência de QA isolada');
const settings = '/app/renaissance#settings';
const label = 'Alternar entre claro e escuro';

test('revela os dois temas a partir do botão e mantém foco, rota e preferência', async ({ page, hasTouch }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
  await page.goto(settings);
  const button = page.getByRole('button', { name: label });
  const root = page.locator('html');
  await expect(page.getByLabel('Aparência')).toHaveValue('system');
  const rect = (await button.boundingBox())!;
  expect(Math.min(rect.width, rect.height)).toBeGreaterThanOrEqual(44);
  if (hasTouch) await button.tap();
  else { await button.press('Enter'); await expect(button).toBeFocused(); }
  await expect(root).toHaveAttribute('data-koma-theme', 'light');
  const bubbles = page.locator('#komi-theme-bubbles circle');
  await expect(bubbles).toHaveCount(11);
  const origin = await bubbles.first().evaluate(circle => [Number(circle.getAttribute('cx')), Number(circle.getAttribute('cy'))]);
  expect(origin[0]).toBeCloseTo(rect.x + rect.width / 2, 0);
  expect(origin[1]).toBeCloseTo(rect.y + rect.height / 2, 0);
  const joined = await bubbles.evaluateAll(shapes => {
    const get = (shape: Element, attr: string) => Number(shape.getAttribute(attr));
    const core = shapes[0];
    return shapes.slice(1).every(shape =>
      Math.hypot(get(shape,'cx')-get(core,'cx'), get(shape,'cy')-get(core,'cy')) <= get(core,'r') + 0.01);
  });
  expect(joined).toBe(true);
  await expect(bubbles).toHaveCount(0);
  await expect(page.locator('.kr-theme-moon')).toBeVisible();
  await expect(page).toHaveURL(/#settings$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.reload();
  await expect(root).toHaveAttribute('data-koma-theme', 'light');
  await button.click();
  await expect(root).toHaveAttribute('data-koma-theme', 'dark');
  await expect(bubbles).toHaveCount(11);
  await expect(root).not.toHaveAttribute('data-komi-theme-reveal', '');
  await expect(page.locator('.kr-theme-sun')).toBeVisible();
  await page.getByLabel('Aparência').selectOption('light');
  await expect(bubbles).toHaveCount(11);
  await expect(bubbles).toHaveCount(0);
  await page.getByLabel('Aparência').selectOption('system');
  await expect(page.getByLabel('Aparência')).toHaveValue('system');
});

for (const mode of ['movimento reduzido', 'sem suporte'] as const) {
  test(`troca tema sem animação: ${mode}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: mode === 'movimento reduzido' ? 'reduce' : 'no-preference' });
    await page.addInitScript(mode => {
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        value: mode === 'sem suporte' ? undefined : () => {
          document.documentElement.dataset.testUnexpected = '1';
          throw new Error('não deve iniciar transição');
        },
      });
    }, mode);
    await page.goto(settings);
    const button = page.getByRole('button', { name: label });
    await button.click();
    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', 'dark');
    await expect(page.getByLabel('Aparência')).toHaveValue('dark');
    await expect(page.locator('[data-test-unexpected],[data-komi-theme-reveal]')).toHaveCount(0);
  });
}
