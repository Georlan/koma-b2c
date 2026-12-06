import { selectKomiCity } from './support/komi-city';
import { expect, test } from '@playwright/test';

test('home keeps restaurants in the first fold and the bar fixed', async ({ page }) => {
  await page.goto('/app');
  await expect(page.getByRole('complementary', { name: 'Destaque editorial da cidade' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger' })).toBeInViewport();
  const tabs = page.getByRole('tablist');
  const before = await tabs.boundingBox();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(tabs).toBeInViewport();
  expect((await tabs.boundingBox())?.y).toBe(before?.y);
  await page.getByRole('button', { name: 'Ver todos', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
});

test('a Home encontra lojas por pratos, sem exibir pratos avulsos', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('searchbox').fill('smash');
  const list = page.getByRole('region', { name: 'Restaurantes encontrados' });
  await expect(list.getByRole('article')).toHaveCount(1);
  await expect(page.getByText('Smash Duplo da Casa', { exact: true })).toHaveCount(0);
  await page.getByRole('searchbox').fill('hamburguerias');
  await expect(list.getByRole('article')).toHaveCount(1);
  await expect(list).toContainText('Brasa do Vale Burger');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await list.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' }).click();
  await expect(page.getByText('Smash Duplo da Casa', { exact: true })).toBeVisible();
});

test('row is compact in both themes and bookmark does not open the restaurant', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-360', 'the accepted review size is 360 × 800');
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('/app');
    const row = page.getByRole('region', { name: 'Restaurantes da cidade' }).getByRole('article').filter({ hasText: 'Brasa do Vale Burger' });
    const art = await row.locator('.home-list-art').boundingBox();
    const bounds = await row.boundingBox();
    expect(art?.width).toBe(48);
    expect(art?.height).toBe(48);
    await expect(row.locator('.home-list-art')).toHaveCSS('border-top-left-radius', '50%');
    expect(bounds!.width).toBeGreaterThan(290);
    expect(bounds!.height).toBeLessThanOrEqual(72);
    await expect(row.getByText('Ver cardápio', { exact: true })).toHaveCount(0);
    await expect(row).toContainText('Entrega');
    await expect(row).not.toContainText(/min|R\$|grátis|Smash Duplo/);
    const save = row.getByRole('button', { name: /(?:Salvar|Remover) Brasa do Vale Burger/ });
    const previous = await save.getAttribute('aria-pressed');
    await save.click();
    await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
    await expect(save).toHaveAttribute('aria-pressed', previous === 'true' ? 'false' : 'true');
    await row.locator('.home-list-open').click({ position: { x: 132, y: 40 } });
    await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger', level: 1 })).toBeVisible();
  }
});

test('vitrine editorial gira sob comando, tem CTAs válidos sem duplicar o Clube e não cria oferta real', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  const editorial = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const pages = editorial.getByRole('group', { name: 'Escolher campanha' });
  const dots = pages.getByRole('button');
  const stage = editorial.locator('.local-campaign-stage');
  await expect(dots).toHaveCount(2);
  await expect(dots.first()).toHaveAttribute('aria-current', 'true');
  await expect(stage.locator('.local-campaign-heading')).toHaveCSS('animation-name', 'none');
  await expect(stage.getByRole('heading', { name: 'Restaurantes em destaque' })).toBeVisible();
  await expect(stage.locator('img')).toHaveAttribute('src', '/images/sabores-da-terra-recorte.webp');
  await expect(stage.locator('.local-campaign-plate path:visible')).toHaveCount(3);
  const visited = [];
  for (const [index, title, image] of [[0, 'Restaurantes em destaque', 'sabores-da-terra-recorte'], [1, 'Hambúrguer da semana', 'koma-campanha-burger']] as const) {
    await dots.nth(index).click();
    await expect(stage.getByRole('heading', { name: title })).toBeVisible();
    await expect(dots.nth(index)).toHaveAttribute('aria-current', 'true');
    await expect(stage.locator('img')).toHaveAttribute('src', `/images/${image}.webp`);
    await expect.poll(() => stage.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(stage.getByRole('button')).toHaveCount(1);
    expect((await stage.getByRole('button').boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await dots.nth(index).boundingBox())!.width).toBeGreaterThanOrEqual(44);
    visited.push((await editorial.boundingBox())!.height);
  }
  expect(Math.max(...visited) - Math.min(...visited)).toBeLessThanOrEqual(3);
  await expect(stage).not.toContainText('Clube');
  await page.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' }).click();
  const preview = page.getByRole('dialog', { name: 'Clube KÔMI' });
  await expect(preview).toBeVisible();
  await preview.getByRole('button', { name: 'Fechar' }).click();
  await dots.first().focus();
  await dots.first().press('ArrowRight');
  await expect(dots.nth(1)).toBeFocused();
  await expect(stage).toContainText('Promoção local · Exemplo');
  await expect(stage).not.toContainText(/R\$|%|grátis/i);
  await stage.getByRole('button', { name: 'Ver hamburguerias' }).click();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Hora do lanche/ })).toHaveAttribute('aria-pressed', 'true');
  const results = page.getByRole('region', { name: 'Restaurantes do guia' });
  await expect(results.getByText('Brasa do Vale Burger')).toBeVisible();
  await expect(results.getByText('Marmitaria Raiz')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Início' }).click();
  await stage.getByRole('button', { name: 'Explorar restaurantes' }).click();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
});

test('gestos nas campanhas não navegam pelo CTA', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith('mobile'), 'gesto tátil em viewport de celular');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: new Date('2026-12-04T16:00:00Z') });
  await page.goto('/app');
  await page.bringToFront();
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const title = banner.getByRole('heading');
  await expect(title).toHaveText('Restaurantes em destaque');
  await expect(banner.getByRole('button', { name: 'Pausar rotação', exact: true })).toHaveCount(0);

  const cdp = await page.context().newCDPSession(page);
  const swipe = async (x: number, y: number, dx: number, dy: number) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx / 2, y: y + dy / 2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx, y: y + dy }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const copy = (await title.boundingBox())!;
  await swipe(copy.x + copy.width * .6, copy.y + 14, 76, 3);
  await expect(title).toHaveText('Hambúrguer da semana');
  await page.clock.runFor(1000);
  const cta = banner.getByRole('button', { name: 'Ver hamburguerias' });
  const button = (await cta.boundingBox())!;
  await swipe(button.x + button.width * .5, button.y + button.height * .5, 76, 3);
  await expect(title).toHaveText('Restaurantes em destaque');
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toHaveCount(0);

  const art = (await banner.locator('.local-campaign-art').boundingBox())!;
  await swipe(art.x + art.width / 2, art.y + art.height / 2, -4, -65);
  await expect(title).toHaveText('Restaurantes em destaque');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await banner.getByRole('button', { name: 'Explorar restaurantes' }).tap();
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
});

test('carrossel público espera quatro segundos, congela durante interação e reinicia o intervalo após troca manual', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-360', 'bancada de tempo virtual em um viewport');
  // Keep the virtual clock independent of foreground windows in parallel workers.
  // The test sends blur/focus and checks the visible slide around each event below.
  await page.addInitScript(() => { document.hasFocus = () => true; });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: new Date('2026-12-04T16:00:00Z') });
  await page.goto('/app');
  await page.bringToFront();
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const title = banner.getByRole('heading');
  const first = banner.getByRole('button', { name: '1 de 2: Restaurantes em destaque', exact: true });
  const second = banner.getByRole('button', { name: '2 de 2: Hambúrguer da semana', exact: true });
  const rotationControls = banner.getByRole('button', { name: /pausar|retomar|reproduzir/i });
  await expect(first).toHaveAttribute('aria-current', 'true');
  const fill = first.locator('[data-motion-layer="progress"]');
  await expect.poll(() => fill.evaluate(el => el.getAnimations()[0]?.effect?.getTiming().duration ?? 0)).toBe(4000);
  const partial = await fill.evaluate(el => {
    const bar = el.getAnimations()[0]!;
    const at = bar.currentTime;
    bar.currentTime = 2000;
    const scale = new DOMMatrixReadOnly(getComputedStyle(el).transform).a;
    bar.currentTime = at;
    return scale;
  });
  expect(partial).toBeCloseTo(.5);

  await expect(rotationControls).toHaveCount(0);
  // Static markers render before hydration. Wait until visibility and focus have started the real campaign.
  await expect.poll(() => banner.locator('.local-campaign-stage').evaluate((stage) =>
    stage.getAnimations({ subtree: true }).some(animation =>
      animation.id.startsWith('komi-campaign:') && ['running', 'finished'].includes(animation.playState)),
  )).toBe(true);
  await page.clock.runFor(3400);
  await expect(title).toHaveText('Restaurantes em destaque');
  await page.clock.runFor(850);
  await expect(title).toHaveText('Hambúrguer da semana');
  await expect(second.locator('[data-motion-layer="progress"]')).toHaveCount(1);

  await second.focus();
  await page.clock.runFor(6500);
  await expect(second).toBeFocused();
  await expect(title).toHaveText('Hambúrguer da semana');
  await second.evaluate((element) => element.blur());

  const cdp = await page.context().newCDPSession(page);
  const art = (await banner.locator('.local-campaign-art').boundingBox())!;
  const touchPoints = [{ x: art.x + art.width * .5, y: art.y + art.height * .42 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await page.clock.runFor(6500);
  await expect(title).toHaveText('Hambúrguer da semana');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.clock.runFor(6500);
  await expect(title).toHaveText('Hambúrguer da semana');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.clock.runFor(3000);
  await expect(title).toHaveText('Hambúrguer da semana');
  await first.tap();
  await expect(title).toHaveText('Restaurantes em destaque');
  await page.clock.runFor(3400);
  await expect(title).toHaveText('Restaurantes em destaque');
  await page.clock.runFor(850);
  await expect(title).toHaveText('Hambúrguer da semana');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(banner.locator('[data-motion-layer="progress"]')).toHaveCount(0);
  await expect(rotationControls).toHaveCount(0);
  await page.clock.runFor(6500);
  await expect(title).toHaveText('Hambúrguer da semana');
});

test('bancada: rotação espera 5,5 s e pausa em toque, perda de foco e no controle', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-360', 'fluxo de gesto tátil em viewport de referência');
  test.skip(process.env.NEXT_PUBLIC_KOMI_QA_CAMPAIGNS !== '1', 'build explícita para testar rotação');
  // Parallel workers may steal browser focus; explicit blur/focus events are exercised below.
  await page.addInitScript(() => { document.hasFocus = () => true; });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: new Date('2026-12-04T15:59:00Z') });
  await page.clock.pauseAt(new Date('2026-12-04T16:00:00Z'));
  await page.goto('/app?qa-campanhas=1');
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const title = banner.getByRole('heading');
  await expect(banner.getByRole('button', { name: /Pausar|Retomar rotação/ })).toHaveCount(0);
  const progress = banner.locator('[data-motion-layer="progress"]');
  const waitForRotationTimer = (duration: number) => expect.poll(() => progress.evaluateAll(nodes =>
    nodes.flatMap(node => node.getAnimations())
      .find(animation => animation.id === 'komi-campaign:progress')?.effect?.getTiming().duration ?? 0,
  )).toBe(duration);
  // The button can be server-rendered before the autoplay effect has set its timeout.
  await waitForRotationTimer(5500);
  await page.clock.runFor(5200);
  await expect(title).toHaveText('Restaurantes em destaque');
  await page.clock.runFor(500);
  await expect(title).toHaveText('Hambúrguer da semana');

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(progress).toHaveCount(0);
  await page.clock.runFor(6200);
  await expect(title).toHaveText('Hambúrguer da semana');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await waitForRotationTimer(6000);
  const cdp = await page.context().newCDPSession(page);
  const r = (await banner.locator('.local-campaign-art').boundingBox())!;
  const x = Math.round(r.x + r.width * .74);
  const y = Math.round(r.y + r.height * .45);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await expect(progress).toHaveCount(0);
  await page.clock.runFor(6200);
  await expect(title).toHaveText('Hambúrguer da semana');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 67, y: y + 4 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(title).toHaveText('Restaurantes em destaque');

  await page.getByRole('button', { name: /atalhos/i }).click();
  const rotation = page.getByRole('switch', { name: /Rotação automática dos banners/ });
  await expect(rotation).toHaveAttribute('aria-checked', 'true');
  await rotation.click();
  await expect(rotation).toHaveAttribute('aria-checked', 'false');
  await page.getByRole('button', { name: 'Fechar atalhos' }).click();
  await page.mouse.move(8, 8);
  await page.clock.runFor(6500);
  await expect(title).toHaveText('Restaurantes em destaque');
  await page.getByRole('button', { name: /atalhos/i }).click();
  await rotation.click();
  await page.getByRole('button', { name: 'Fechar atalhos' }).click();
  await page.mouse.move(8, 8);
  await waitForRotationTimer(5500);
  await page.clock.runFor(5800);
  await expect(title).toHaveText('Hambúrguer da semana');
});

test('o piloto usa camadas independentes, pausa fora de foco e não anima em movimento reduzido', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-360', 'piloto visual no viewport de referência');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app');
  await page.bringToFront();
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const before = await banner.boundingBox();
  await banner.getByRole('button', { name: /Hambúrguer da semana/ }).click();
  await expect(banner.getByRole('heading')).toHaveText('Hambúrguer da semana');
  const layers = banner.locator('[data-motion-layer]');
  expect(await layers.evaluateAll(nodes => nodes.map(n => n.getAttribute('data-motion-layer')).sort())).toEqual([
    'accent','arc','backdrop','benefit','cta','food','matte','rule','title',
  ]);
  const food = banner.locator('[data-motion-layer="food"]');
  await expect.poll(() => food.evaluate(n => n.getAnimations().length)).toBe(1);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect.poll(() => food.evaluate(n => n.getAnimations()[0]?.playState)).toBe('paused');
  await expect(banner.getByRole('heading')).toBeVisible();
  expect((await banner.boundingBox())!.height).toBe(before!.height);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => food.evaluate(n => n.getAnimations().length)).toBe(0);
  await expect(banner.locator('[data-motion-layer="progress"]')).toHaveCount(0);
  await expect(banner.getByRole('heading')).toBeVisible();
});

test('retorna do cardápio com o navegador e preserva a posição ao alternar abas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  const restaurant = page.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' });
  await selectKomiCity(page, 'Todas as cidades');
  await expect(restaurant).toBeVisible();
  await restaurant.evaluate(node => {
    node.focus({ preventScroll: true });
    window.scrollTo(0, 100);
  });
  const scroll = await page.evaluate(() => window.scrollY);
  expect(scroll).toBeGreaterThan(0);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger', level: 1 })).toBeFocused();
  await page.goBack();
  await expect(restaurant).toBeFocused();
  await expect(restaurant).toBeInViewport();
  await expect.poll(() => page.evaluate(target => Math.abs(window.scrollY - target), scroll)).toBeLessThanOrEqual(16);
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Brasa do Vale Burger', level: 1 })).toBeVisible();
  // The in-app button also restores the origin if the router rewrites the history entry.
  await page.evaluate(() => history.replaceState({ ...history.state, komiRestaurant: null }, ''));
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(restaurant).toBeFocused();
  const homeScroll = await page.evaluate(() => window.scrollY);
  await page.getByRole('tab', { name: 'Pedidos' }).click();
  await page.getByRole('tab', { name: 'Início' }).click();
  await expect.poll(() => page.evaluate(target => Math.abs(window.scrollY - target), homeScroll)).toBeLessThanOrEqual(16);
});

test('na prévia, a fachada que falha dá lugar ao ícone no mesmo espaço', async ({ page }) => {
  test.skip(process.env.KOMI_TEST_DEV_PREVIEW !== '1', 'fotos ilustrativas habilitadas no servidor de desenvolvimento');
  await page.route('**/store-photo-preview/brasa.webp', route => route.abort());
  await page.goto('/app?fotos=reais');
  await expect(page.getByText('Prévia · fotos reais ilustrativas')).toBeVisible();
  const avatar = page.getByRole('article').filter({ hasText: 'Brasa do Vale Burger' }).locator('.home-list-art');
  await expect(avatar.locator('.local-vitrine-25d')).toBeVisible();
  await expect(avatar.locator('[data-avatar-photo]')).toHaveCount(0);
  expect((await avatar.boundingBox())?.width).toBe(48);
});
