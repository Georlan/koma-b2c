import { expect, test, type Page } from '@playwright/test';

const qaEnabled = process.env.NEXT_PUBLIC_KOMI_ENTRY_V2_QA === '1';
const scene = (page: Page) => page.getByTestId('entry-v2');
const home = (page: Page) => page.getByRole('searchbox', {name: 'Buscar restaurante'});
const art = /\/brand\/entry-v2\//;
type Marker = { mode: string | null; presented: 'preflight' | 'intro' | 'home' };

async function instrument(page: Page) {
  await page.addInitScript(() => {
    const state = window as typeof window & { entryV2Order?: Marker[] };
    const order: Marker[] = [];
    state.entryV2Order = order;
    const tick = () => {
      const intro = document.querySelector('[data-testid="entry-v2"]');
      const pending = document.documentElement?.hasAttribute('data-komi-entry-v2-pending');
      const header = document.querySelector('.local-header');
      const presented = intro ? 'intro' : pending ? 'preflight' : header ? 'home' : null;
      const mode = intro?.getAttribute('data-entry-v2-mode') ?? null;
      const previous = order.at(-1);
      if (presented && (previous?.presented !== presented || previous.mode !== mode)) order.push({ mode, presented });
      if (order.length < 20) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
function observations(page: Page) {
  return page.evaluate(() => (window as typeof window & { entryV2Order?: Marker[] }).entryV2Order ?? []);
}

test('V2 não toca ou pede camadas na Home comum, links com outros destinos ou sem flag', async ({page}) => {
  const requests: string[] = [];
  page.on('request', request => { if (art.test(request.url())) requests.push(request.url()); });
  const paths = ['/app', '/app?abertura=v2&qr=sintetico', '/app?abertura=v2#perfil', '/app?abertura=v2&abertura=v2'];
  if (!qaEnabled) paths.push('/app?abertura=v2');
  for (const path of paths) {
    await page.goto(path);
    await expect(home(page)).toBeVisible();
    await expect(scene(page)).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-komi-entry-v2-pending');
  }
  expect(requests).toHaveLength(0);
});

test.describe('V2 experimental', () => {
  test.skip(!qaEnabled, 'Requer a flag no build exclusivo de QA.');

  for (const theme of ['light', 'dark'] as const) {
    test(`sobreposição contínua dobra até a marca medida e devolve a mesma Home em ${theme}`, async ({page}) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'no-preference' });
      await page.bringToFront();
      // Geometry is independent of cold-network budgets. Warm the app bundle in
      // the same context, while still entering V2 from a real full navigation.
      await page.goto('/app');
      await home(page).fill('Bras');
      await instrument(page);
      await page.goto('/app?abertura=v2', {waitUntil: 'domcontentloaded'});
      await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
      await expect(scene(page).locator('[data-entry-v2-layer]')).toHaveCount(6);
      const before = await page.locator('.local-header').elementHandle();
      const measured = await scene(page).evaluate((root) => {
        const live = document.querySelector<HTMLElement>('.local-header .komi-wordmark')!;
        const hero = root.querySelector<HTMLElement>('.entry-v2__hero')!;
        const face = root.querySelector<HTMLElement>('[data-entry-v2-layer="face"]')!;
        const frames = (face.getAnimations()[0].effect as KeyframeEffect).getKeyframes();
        const tracks = [...root.getAnimations({subtree: true}), ...live.getAnimations()];
        tracks.forEach(track => { track.pause(); track.currentTime = 1920; });
        const from = hero.getBoundingClientRect();
        const to = live.getBoundingClientRect();
        return {
          trackCount: tracks.length,
          distinctFaceTransforms: new Set(frames.map(frame => frame.transform)).size,
          matchingCoordinates: [from.left - to.left, from.top - to.top, from.width - to.width, from.height - to.height].every(delta => Math.abs(delta) < 1),
          theme: document.documentElement.getAttribute('data-koma-theme'),
          hiddenUntilDock: Number(getComputedStyle(live).opacity) < .1,
          selectedThemeMark: getComputedStyle(root.querySelector('.entry-v2__arrival')!).backgroundImage,
        };
      });
      expect(measured.trackCount).toBeGreaterThanOrEqual(10);
      expect(measured.distinctFaceTransforms).toBeGreaterThan(20);
      expect(measured.matchingCoordinates).toBe(true);
      expect(measured.hiddenUntilDock).toBe(true);
      expect(measured.theme).toBe(theme);
      expect(measured.selectedThemeMark).toContain(`komi-wordmark-${theme}.png`);
      await expect(scene(page)).toHaveCount(0, {timeout: 4500});
      expect(await before!.evaluate(element => element === document.querySelector('.local-header'))).toBe(true);
      const order = (await observations(page)).map(marker => marker.presented).filter(value => value !== 'preflight');
      expect([...new Set(order)]).toEqual(['intro', 'home']);
      await home(page).fill('Bras');
      await expect(home(page)).toHaveValue('Bras');
    });
  }

  test('bootstrap tardio nunca reaplica a abertura depois de a Home aparecer', async ({page}) => {
    let intercepted = false;
    await page.route(/\/_next\/static\/chunks\/app\/app\/page[^/]*\.js/, async route => {
      intercepted = true;
      await new Promise(resolve => setTimeout(resolve, 1500));
      await route.continue();
    });
    await instrument(page);
    await page.goto('/app?abertura=v2');
    expect(intercepted).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('data-komi-entry-v2-expired');
    await expect(scene(page)).toHaveCount(0);
    await home(page).fill('Bras');
    await expect(home(page)).toHaveValue('Bras');
    expect((await observations(page)).every(marker => marker.presented !== 'intro')).toBe(true);
  });

  test('redução, falha de asset e botão Esc preservam o acesso', async ({ page }) => {
    await page.goto('/app');
    await home(page).fill('Bras');
    const requested: string[] = [];
    page.on('request', request => { if (art.test(request.url())) requested.push(request.url()); });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await instrument(page);
    await page.goto('/app?abertura=v2');
    await expect.poll(async () => (await observations(page)).some(marker => marker.mode === 'static')).toBe(true);
    await expect(scene(page)).toHaveCount(0);
    expect(requested).toHaveLength(0);
    await expect(home(page)).toBeEnabled();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.route('**/brand/entry-v2/spark.png', route => route.abort());
    await page.goto('/app?abertura=v2');
    await expect.poll(async () => (await observations(page)).some(marker => marker.mode === 'static')).toBe(true);
    await expect(scene(page)).toHaveCount(0);
    await page.unroute('**/brand/entry-v2/spark.png');
    await page.goto('/app?abertura=v2');
    await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
    await page.keyboard.press('Escape');
    await expect(scene(page)).toHaveCount(0);
    await expect(home(page)).toBeEnabled();
  });

  test('Lab preserva V1 e oferece V2 isolada com scrub e replay', async ({ page }) => {
    await page.goto('/dev/motion/entry');
    await expect(page.getByRole('heading', {name: 'KÔMI Entry Lab'})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Restaurar V1 aprovada'})).toBeVisible();
    const continuous = page.getByRole('region', {name: 'V2 em camadas'});
    const scrub = continuous.getByRole('slider', {name: 'Posição na animação V2'});
    await scrub.press('End');
    await scrub.press('ArrowLeft');
    await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
    const frozen = await scene(page).locator('.entry-v2__hero').evaluate(element => element.getAnimations()[0].playState);
    expect(frozen).toBe('paused');
    await continuous.getByRole('button', {name: 'Reproduzir V2'}).click();
    await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
    await continuous.getByRole('button', {name: 'Interromper V2'}).click();
    await expect(scene(page)).toHaveCount(0);
    await expect(continuous.getByRole('link', {name: 'Testar V2 no aplicativo'})).toHaveAttribute('href', '/app?abertura=v2');
  });
});
