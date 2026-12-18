import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA');

test('cartazes panorâmicos têm duas prévias, rodam sozinhos e não seguem categorias', async ({ page }) => {
  await page.clock.install();
  await page.goto('/app/renaissance#home');
  const rail = page.getByRole('region', { name: 'Restaurantes em destaque' });
  const cover = rail.locator('.kr-cover');
  const stage = rail.locator('.kr-cover-window');
  const left = rail.locator('[data-side=left]');
  const right = rail.locator('[data-side=right]');
  await expect(cover).toBeVisible();
  await expect(left).toBeVisible();
  await expect(right).toBeVisible();
  await expect(rail.getByRole('button', { name: /Pausar|Reproduzir|Ver vídeo/i })).toHaveCount(0);
  const [c, s, l, r] = await Promise.all([cover.boundingBox(), stage.boundingBox(), left.boundingBox(), right.boundingBox()]);
  expect(c!.width / c!.height).toBeCloseTo(108 / 38, 1);
  expect(c!.width / s!.width).toBeCloseTo(.86, 2);
  expect(l!.x + l!.width).toBeGreaterThan(s!.x);
  expect(r!.x).toBeLessThan(s!.x + s!.width);
  await expect(rail).toHaveAttribute('data-running', 'true');
  const copy = cover.locator('[data-motion-layer=benefit]');
  await expect.poll(() => copy.evaluate(node => node.getAnimations().flatMap(a =>
    a.effect instanceof KeyframeEffect ? a.effect.getKeyframes().map(f => Number(f.opacity)) : [],
  ))).toEqual(expect.arrayContaining([1]));
  expect(await copy.evaluate(node => node.getAnimations().every(a =>
    !(a.effect instanceof KeyframeEffect) || a.effect.getKeyframes().every(f => Number(f.opacity) === 1),
  ))).toBe(true);
  const initial = await cover.getAttribute('data-theme');
  await page.clock.fastForward(7_000);
  await expect(cover).not.toHaveAttribute('data-theme', initial!);
  await page.getByRole('button', { name: 'Pizza', exact: true }).click();
  await expect(cover).not.toHaveAttribute('data-theme', initial!);
  const kitchens = page.getByRole('group', { name: 'Tipos de cozinha' });
  await expect(kitchens.getByRole('button', { name: 'Pizza', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(await kitchens.evaluate(el => parseFloat(getComputedStyle(el).gap))).toBeGreaterThanOrEqual(12);
});
