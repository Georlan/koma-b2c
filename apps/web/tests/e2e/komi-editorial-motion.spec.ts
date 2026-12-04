import { expect, test } from '@playwright/test';

const stage = '.local-campaign-stage';

test('the two editorial campaigns retain independently animated layers and equal height', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app');
  await page.bringToFront();
  await expect(page.locator(stage)).toHaveAttribute('data-campaign', 'territorio');
  const height = await page.locator(stage).evaluate(el => Math.round(el.getBoundingClientRect().height));
  for (const [title, id] of [[/2 de 2: Hambúrguer/, 'brasa'], [/1 de 2: Restaurantes/, 'territorio']] as const) {
    await page.getByRole('button', { name: title }).click();
    await expect.poll(() => page.locator(stage).evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.id.startsWith('komi-campaign:')).length)).toBeGreaterThanOrEqual(7);
    await expect(page.locator(stage)).toHaveAttribute('data-campaign', id);
    expect(await page.locator(stage).evaluate(el => Math.round(el.getBoundingClientRect().height))).toBe(height);
  }
  await expect(page.getByRole('button', { name: 'Ver Clube KÔMI, prévia' })).toHaveCount(1);
  const bound = await page.getByRole('button', { name: 'Pausar rotação' }).boundingBox();
  expect(bound!.width).toBeGreaterThanOrEqual(44);
  expect(bound!.height).toBeGreaterThanOrEqual(44);
});

test('reduced motion switches the carousel immediately without playing while still showing the Club preview', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  await page.getByRole('button', { name: /2 de 2: Hambúrguer/ }).click();
  await expect(page.locator(stage)).toHaveAttribute('data-campaign', 'brasa');
  await expect(page.getByRole('button', { name: 'Ver Clube KÔMI, prévia' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pausar rotação' })).toHaveCount(0);
  expect(await page.locator(stage).evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.id.startsWith('komi-campaign:')).length)).toBe(0);
});
