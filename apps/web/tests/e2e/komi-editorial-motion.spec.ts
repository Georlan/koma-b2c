import { expect, test } from '@playwright/test';

const stage = '.local-campaign-stage';

test('the two editorial campaigns retain independently animated layers and equal height', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app');
  await page.bringToFront();
  await expect(page.getByRole('button', { name: 'Pausar rotação', exact: true })).toHaveCount(0);
  await expect(page.locator(stage)).toHaveAttribute('data-campaign', 'territorio');
  const height = await page.locator(stage).evaluate(el => Math.round(el.getBoundingClientRect().height));
  for (const [title, id] of [[/2 de 2: Hambúrguer/, 'brasa'], [/1 de 2: Restaurantes/, 'territorio']] as const) {
    await page.getByRole('button', { name: title }).click();
    await expect.poll(() => page.locator(stage).evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.id.startsWith('komi-campaign:')).length)).toBeGreaterThanOrEqual(7);
    await expect(page.locator(stage)).toHaveAttribute('data-campaign', id);
    expect(await page.locator(stage).evaluate(el => Math.round(el.getBoundingClientRect().height))).toBe(height);
  }
  await expect(page.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' })).toHaveCount(1);
  const bound = await page.getByRole('button', { name: /1 de 2: Restaurantes/ }).boundingBox();
  expect(bound!.width).toBeGreaterThanOrEqual(44);
  expect(bound!.height).toBeGreaterThanOrEqual(44);
});

test('campaign photos keep smooth sampling and a separate static contact shadow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app');
  await page.bringToFront();
  await expect(page.getByRole('button', { name: 'Pausar rotação', exact: true })).toHaveCount(0);
  for (const name of [/Hambúrguer da semana/, /Restaurantes em destaque/, /Hambúrguer da semana/]) {
    await page.getByRole('group', { name: 'Escolher campanha' }).getByRole('button', { name }).click();
    const art = page.locator(`${stage} .local-campaign-art`);
    const photo = art.locator('img[data-motion-layer="food"]');
    await photo.evaluate((img: HTMLImageElement) => img.decode());
    await expect(photo).toHaveCSS('filter', 'none', { timeout: 1500 });
    await expect(photo).toHaveCSS('image-rendering', 'auto');
    await expect(art).toHaveCSS('filter', 'none');
    const shadow = art.locator('.local-campaign-contact-shadow');
    await expect(shadow).toHaveCSS('background-image', /^radial-gradient/);
    expect(await shadow.evaluate(node => node.getAnimations().length)).toBe(0);
    await expect.poll(() => photo.evaluate(node => node.getAnimations().some(a => a.id === 'komi-campaign:food'))).toBe(true);
  }
});

test('reduced motion switches the carousel immediately without playing while still showing the Club preview', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  await page.getByRole('button', { name: /2 de 2: Hambúrguer/ }).click();
  await expect(page.locator(stage)).toHaveAttribute('data-campaign', 'brasa');
  await expect(page.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pausar rotação', exact: true })).toHaveCount(0);
  expect(await page.locator(stage).evaluate(el => el.getAnimations({ subtree: true }).filter(a => a.id.startsWith('komi-campaign:')).length)).toBe(0);
});

test('the Guide art moves again during its time on screen without moving text or CTA', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app');
  await page.bringToFront();
  const guide = page.locator(`${stage}[data-campaign="territorio"]`);
  await expect.poll(() => guide.evaluate(el => el.querySelector('img')!.getAnimations().length)).toBe(1);
  const poses = await guide.evaluate(el => {
    const result = [];
    const find = (name: string) => el.querySelector(`[data-motion-layer="${name}"]`)!;
    const parts = ['food', 'rule', 'title', 'cta'].map(find);
    for (const t of [1500, 2280, 3200]) {
      for (const node of parts) for (const a of node.getAnimations()) { a.pause(); a.currentTime = t; }
      result.push(parts.map(node => getComputedStyle(node).transform));
    }
    return result;
  });
  expect(poses[1][0]).not.toBe(poses[0][0]);
  expect(poses[1][1]).not.toBe(poses[0][1]);
  expect(poses[1].slice(2)).toEqual(poses[0].slice(2));
  expect(poses[2]).toEqual(poses[0]);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`campaign compositions differ without moving the marketplace (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app');
    const carousel = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
    const surface = carousel.locator(stage);
    const row = page.getByRole('region', { name: 'Restaurantes da cidade' }).getByRole('article').first();
    const originalY = (await row.boundingBox())!.y;
    const originalHeight = (await surface.boundingBox())!.height;
    for (const [control, composition, artOnLeft, action] of [
      [/1 de 2: Restaurantes/, 'open-album', true, 'Explorar restaurantes'],
      [/2 de 2: Hambúrguer/, 'angular-landing', false, 'Ver hamburguerias'],
    ] as const) {
      await carousel.getByRole('button', { name: control }).click();
      await expect(surface).toHaveAttribute('data-composition', composition);
      await expect(carousel.locator('[aria-current=true]')).toHaveAccessibleName(control);
      const art = (await surface.locator('.local-campaign-art').boundingBox())!;
      const copy = (await surface.locator('.local-campaign-copy').boundingBox())!;
      const button = (await surface.getByRole('button', { name: action, exact: true }).boundingBox())!;
      expect(artOnLeft ? art.x < copy.x : art.x > copy.x).toBe(true);
      expect(button.height).toBeGreaterThanOrEqual(44);
      expect(button.width).toBeGreaterThanOrEqual(44);
      expect((await row.boundingBox())!.y).toBeCloseTo(originalY);
      expect((await surface.boundingBox())!.height).toBeCloseTo(originalHeight);
      await expect(carousel.locator('.komi-campaign-study-next')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
    }
    await expect(surface.locator('[data-motion-layer="matte"]')).toHaveCount(1);
  });
}
