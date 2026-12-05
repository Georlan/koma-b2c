import { expect, test, type Locator, type Page } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

const qaEnabled = process.env.NEXT_PUBLIC_KOMI_ENTRY_V2_QA === '1';
const art = /\/brand\/entry-v2\//;
const home = (page: Page) => page.getByRole('searchbox', { name: 'Buscar restaurante' });
const scene = (page: Page) => page.getByTestId('entry-v21');

async function inspectAt(overlay: Locator, timelineMs: number) {
  return overlay.evaluate((box, time) => {
    const hero = box.querySelector<HTMLElement>('.entry-v2__hero')!;
    const cover = box.querySelector<HTMLElement>('.entry-v2__backdrop')!;
    const arrival = box.querySelector<HTMLElement>('.entry-v2__arrival')!;
    const anchor = box.parentElement?.querySelector<HTMLElement>('.local-header .komi-wordmark, [data-entry-v21-lab-anchor]');
    const animations = [...box.getAnimations({ subtree: true }), ...(anchor?.getAnimations() ?? [])];
    animations.forEach(animation => { animation.pause(); animation.currentTime = time; });
    const pos = hero.getBoundingClientRect();
    const dest = anchor?.getBoundingClientRect();
    return {
      veil: Number(getComputedStyle(cover).opacity),
      themeCopy: Number(getComputedStyle(arrival).opacity),
      opaqueAssembly: Number(getComputedStyle(box.querySelector('.entry-v2__layers')!).opacity),
      themeSrc: getComputedStyle(arrival).backgroundImage,
      header: anchor ? Number(getComputedStyle(anchor).opacity) : null,
      frames: animations.length,
      top: pos.top,
      left: pos.left,
      width: pos.width,
      rectError: dest ? Math.max(Math.abs(pos.top - dest.top), Math.abs(pos.left - dest.left),
        Math.abs(pos.width - dest.width), Math.abs(pos.height - dest.height)) : null,
    };
  }, timelineMs);
}

async function seekLab(controls: Locator, value: number) {
  await controls.getByRole('slider', { name: 'Posição na animação V2.1' }).evaluate((node, value) => {
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setValue.call(node, String(value));
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

async function observeStatic(page: Page) {
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector('[data-testid="entry-v21"][data-entry-v2-mode="static"]')) {
        observer.disconnect();
        document.documentElement.setAttribute('data-qa-entry-v21-static', 'true');
      }
    });
    observer.observe(document, { subtree: true, attributes: true, childList: true });
  });
}

test('V2.1 não carrega na Home comum, em QR/hash/link composto ou sem flag de build', async ({page}) => {
  const downloaded: string[] = [];
  page.on('request', request => { if (art.test(request.url())) downloaded.push(request.url()); });
  const paths = ['/app', '/app?abertura=v2.1&qr=qa', '/app?abertura=v2.1#perfil', '/app?abertura=v2.1&destino=welcome'];
  if (!qaEnabled) paths.push('/app?abertura=v2.1');
  for (const path of paths) {
    await page.goto(path);
    await expect(home(page)).toBeVisible();
    await expect(scene(page)).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-komi-entry-v2-pending');
  }
  expect(downloaded).toHaveLength(0);
});

test.describe('Encaixe experimental V2.1', () => {
  test.skip(!qaEnabled, 'Requer a flag no build exclusivo de QA.');

  for (const theme of ['light', 'dark'] as const) {
    test(`em ${theme}, protege o banner aos 1.6s, encaixa o lettering e entrega a mesma Home`, async ({page}) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'no-preference' });
      // The spatial assertions use a warmed app bundle; delayed hydration is tested separately.
      await page.goto('/app'); await home(page).fill('Bras');
      await page.goto('/app?abertura=v2.1', {waitUntil: 'domcontentloaded'});
      await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
      await expect(scene(page)).toHaveAttribute('data-entry-v21-treatment', 'covered');
      const originalHeader = await page.locator('.local-header').elementHandle();
      const inTransit = await inspectAt(scene(page), 1600);
      expect(inTransit.frames).toBeGreaterThanOrEqual(10);
      expect(inTransit.veil).toBeGreaterThan(.999);
      expect(inTransit.themeCopy).toBeLessThan(.001);
      expect(inTransit.header).toBeLessThanOrEqual(.01);
      expect(inTransit.rectError).toBeGreaterThan(5);
      const seated = await inspectAt(scene(page), 1775);
      expect(seated.rectError).toBeLessThan(1);
      const morph = await inspectAt(scene(page), 1875);
      expect(morph.veil).toBeLessThan(.6);
      expect(morph.rectError).toBeLessThan(1);
      if (theme === 'light') {
        expect(morph.themeSrc).toContain('komi-wordmark-light.png');
        expect(morph.themeCopy).toBeGreaterThan(.4);
        expect(morph.opaqueAssembly).toBe(1);
      } else expect(morph.themeCopy).toBe(0);
      await page.keyboard.press('Escape');
      await expect(scene(page)).toHaveCount(0);
      expect(await originalHeader!.evaluate(node => node === document.querySelector('.local-header'))).toBe(true);
      await home(page).fill('Bras');
      await expect(home(page)).toHaveValue('Bras');
      expect(new URL(page.url()).search).toBe('?abertura=v2.1');
    });
  }

  test('Lab compara alternativas e um destino sem âncora usando só o palco local', async ({ page }) => {
    await page.goto('/dev/motion/entry');
    const panel = page.getByRole('region', { name: 'V2.1 · Encaixe na próxima tela' });
    await expect(panel).toBeVisible();
    await expect(page.getByRole('button', { name: 'Restaurar V1 aprovada' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'V2 em camadas', exact: true })).toBeVisible();
    await seekLab(panel, 1600);
    await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
    const covered = await inspectAt(scene(page), 1600);
    await panel.getByLabel('Tratamento V2.1').selectOption('gradual');
    await expect(scene(page)).toHaveCount(0);
    await seekLab(panel, 1600);
    await expect(scene(page)).toHaveAttribute('data-entry-v21-treatment', 'gradual');
    await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
    const gradual = await inspectAt(scene(page), 1600);
    expect(covered.veil - gradual.veil).toBeGreaterThan(.12);

    const seated = await inspectAt(scene(page), 1775);
    await panel.locator('summary').click();
    await panel.getByRole('slider', { name: 'Posição X final' }).press('ArrowRight');
    await panel.getByRole('slider', { name: 'Escala final' }).press('ArrowRight');
    await seekLab(panel, 1775);
    await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
    const adjusted = await inspectAt(scene(page), 1775);
    expect(adjusted.left - seated.left).toBeGreaterThan(1);
    expect(adjusted.width).toBeGreaterThan(seated.width);
    expect(adjusted.rectError).toBeLessThan(1);

    await panel.getByLabel('Destino V2.1').selectOption('login');
    await seekLab(panel, 1300);
    await expect(scene(page)).toHaveAttribute('data-entry-v21-destination', 'login');
    await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
    const before = await inspectAt(scene(page), 1300);
    const after = await inspectAt(scene(page), 1950);
    expect(before.rectError).toBeNull();
    expect(after.themeCopy).toBe(0);
    expect(after.veil).toBeLessThan(before.veil);
    expect([after.left, after.top, after.width]).toEqual([before.left, before.top, before.width]);
    await panel.getByRole('button', { name: 'Interromper V2.1' }).click();
    await expect(scene(page)).toHaveCount(0);
    expect(new URL(page.url()).pathname).toBe('/dev/motion/entry');
  });

  test('V2.1 mantém a cidade sintética ao terminar e não toca de novo em pageshow persistido', async ({page}) => {
    await page.goto('/app');
    await selectKomiCity(page, 'Russas');
    await expect(page.getByRole('button', { name: 'Cidade, Russas' })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('komi-home-city-v1'))).toBe('Russas');
    await page.goto('/app?abertura=v2.1', { waitUntil: 'domcontentloaded' });
    await expect(scene(page)).toHaveAttribute('data-entry-v2-mode', 'motion');
    await expect(scene(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Cidade, Russas' })).toBeVisible();
    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(scene(page)).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('komi-home-city-v1'))).toBe('Russas');
  });

  test('V2.1 usa logo estático quando falta uma camada', async ({page}) => {
    await page.goto('/app'); await home(page).fill('Bras');
    await observeStatic(page);
    await page.route('**/brand/entry-v2/spark.png', route => route.abort());
    await page.goto('/app?abertura=v2.1');
    await expect(page.locator('html')).toHaveAttribute('data-qa-entry-v21-static', 'true');
    await expect(scene(page)).toHaveCount(0);
    await home(page).fill('Bras');
    await expect(home(page)).toHaveValue('Bras');
  });

  test('V2.1 não encobre uma Home que já apareceu depois da inicialização lenta', async ({page}) => {
    let delayed = false;
    await page.route(/\/_next\/static\/chunks\/app\/app\/page[^/]*\.js/, async route => {
      delayed = true;
      await new Promise(resolve => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.goto('/app?abertura=v2.1');
    expect(delayed).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('data-komi-entry-v2-expired');
    await expect(scene(page)).toHaveCount(0);
    await home(page).fill('Bras');
    await expect(home(page)).toHaveValue('Bras');
  });

  test('movimento reduzido em V2.1 não baixa a sequência e devolve a entrada', async ({page}) => {
    await page.goto('/app'); await home(page).fill('Bras');
    await page.emulateMedia({reducedMotion:'reduce'});
    const requested: string[] = [];
    page.on('request', request => { if (art.test(request.url())) requested.push(request.url()); });
    await observeStatic(page);
    await page.goto('/app?abertura=v2.1');
    await expect(page.locator('html')).toHaveAttribute('data-qa-entry-v21-static', 'true');
    await expect(scene(page)).toHaveCount(0);
    expect(requested).toHaveLength(0);
    await home(page).fill('Bras');
    await expect(home(page)).toHaveValue('Bras');
  });
});
