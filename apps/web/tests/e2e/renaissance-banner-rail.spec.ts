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

test('arrastar o cartaz reproduz a entrada seguinte mesmo com foco de interação', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app/renaissance#home');
  const rail = page.getByRole('region', { name: 'Restaurantes em destaque' });
  const cover = rail.locator('.kr-cover');
  const elapsed = () => cover.locator('[data-motion-layer=food]').evaluate(node =>
    Number(node.getAnimations().find(animation => animation.id === 'komi-campaign:food')?.currentTime ?? -1));
  await expect.poll(elapsed).toBeGreaterThan(100);
  const original = await cover.getAttribute('data-theme');
  const box = (await cover.boundingBox())!;
  await page.mouse.move(box.x + box.width * .82, box.y + box.height * .45);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .18, box.y + box.height * .45, { steps: 8 });
  await page.mouse.up();
  await expect(cover).not.toHaveAttribute('data-theme', original!);
  await expect(page).toHaveURL(/#home$/);
  await expect.poll(elapsed, { timeout: 2300 }).toBeGreaterThan(250);
  await page.mouse.move(5, 5);
  await expect(rail).toHaveAttribute('data-running', 'true');
});

test('entra animado ao aparecer, sem girar enquanto a busca tem foco', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const width = page.viewportSize()!.width;
  await page.setViewportSize({ width, height: 280 });
  await page.goto('/app/renaissance#home');
  const rail = page.getByRole('region', { name: 'Restaurantes em destaque' });
  await expect(rail).toHaveAttribute('data-animate', 'false');
  const search = page.getByRole('searchbox', { name: 'Buscar restaurante ou cozinha' });
  await search.focus();
  await page.setViewportSize({ width, height: 844 });
  await expect(search).toBeFocused();
  await expect(rail).toHaveAttribute('data-running', 'false');
  await expect.poll(() => rail.locator('[data-motion-layer=food]').evaluate(node => Number(node.getAnimations()
    .find(animation => animation.id === 'komi-campaign:food')?.currentTime ?? -1))).toBeGreaterThan(150);
});

test('gesto de toque troca e anima sem abrir loja nem travar as próximas trocas', async ({ page, context, hasTouch }) => {
  test.skip(!hasTouch, 'Valida o toque real sintetizado pelo CDP nos projetos móveis.');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app/renaissance#home');
  const rail = page.getByRole('region', { name: 'Restaurantes em destaque' });
  const cover = rail.locator('.kr-cover');
  await expect(rail).toHaveAttribute('data-running', 'true');
  const next = rail.getByRole('button', { name: /Próximo cartaz/ });
  const initial = await cover.getAttribute('data-theme');
  await next.tap();
  await expect(cover).not.toHaveAttribute('data-theme', initial!);
  await expect.poll(() => cover.locator('[data-motion-layer=food]').evaluate(node =>
    Number(node.getAnimations().find(animation => animation.id === 'komi-campaign:food')?.currentTime ?? -1),
  )).toBeGreaterThan(150);
  await expect(rail).toHaveAttribute('data-running', 'true');
  const cdp = await context.newCDPSession(page);
  try {
    for (const direction of [-1, 1, -1]) {
      const previous = await cover.getAttribute('data-theme');
      const box = (await cover.boundingBox())!;
      const y = Math.round(box.y + box.height / 2);
      const position = (fraction: number) => Math.round(box.x + box.width * (direction < 0 ? .8 - .6 * fraction : .2 + .6 * fraction));
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: position(0), y }] });
      for (let step = 1; step <= 5; step++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: position(step / 5), y }] });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await expect(cover).not.toHaveAttribute('data-theme', previous!);
      await expect(page).toHaveURL(/#home$/);
      await expect.poll(() => cover.locator('[data-motion-layer=food]').evaluate(node =>
        Number(node.getAnimations().find(animation => animation.id === 'komi-campaign:food')?.currentTime ?? -1),
      )).toBeGreaterThan(150);
      await expect(rail).toHaveAttribute('data-running', 'true');
    }
  } finally {
    await cdp.detach();
  }
});

test('teclado mantém a troca automática parada, mas anima a escolha manual', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app/renaissance#home');
  const rail = page.getByRole('region', { name: 'Restaurantes em destaque' });
  const cover = rail.locator('.kr-cover');
  await expect(rail).toHaveAttribute('data-running', 'true');
  await cover.focus();
  await expect(rail).toHaveAttribute('data-running', 'false');
  const initial = await cover.getAttribute('data-theme');
  await page.keyboard.press('ArrowRight');
  await expect(cover).not.toHaveAttribute('data-theme', initial!);
  await expect.poll(() => cover.locator('[data-motion-layer=food]').evaluate(node =>
    Number(node.getAnimations().find(animation => animation.id === 'komi-campaign:food')?.currentTime ?? -1),
  )).toBeGreaterThan(150);
  await expect(cover).toBeFocused();
  await expect(rail).toHaveAttribute('data-running', 'false');
});
