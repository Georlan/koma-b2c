import { expect, test, type Page } from '@playwright/test';

const qaEnabled = process.env.NEXT_PUBLIC_KOMI_ENTRY_V1_QA === '1';
const art = /\/brand\/entry-v1\//;
const homeSearch = (page: Page) => page.getByRole('searchbox', { name: 'Buscar restaurante' });

async function observeEntry(page: Page) {
  await page.addInitScript(() => {
    type Seen = { mode: string | null; frame: string | null };
    const history: Seen[] = [];
    const state = window as Window & { entryV1History?: Seen[]; entryV1PaintOrder?: string[] };
    state.entryV1History = history;
    const paintOrder: string[] = [];
    state.entryV1PaintOrder = paintOrder;
    const trackPaint = () => {
      const scene = document.querySelector('[data-testid="entry-v1"]');
      const pending = document.documentElement?.hasAttribute('data-komi-entry-v1-pending');
      const header = document.querySelector('.local-header');
      const presented = scene ? 'abertura' : pending ? 'preflight' : header ? 'home' : null;
      if (presented && paintOrder.at(-1) !== presented) paintOrder.push(presented);
      if (paintOrder.length < 20) requestAnimationFrame(trackPaint);
    };
    requestAnimationFrame(trackPaint);
    const read = () => {
      const opening = document.querySelector('[data-testid="entry-v1"]');
      if (opening) history.push({ mode: opening.getAttribute('data-entry-mode'), frame: opening.getAttribute('data-entry-frame') });
    };
    new MutationObserver(read).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-entry-frame', 'data-entry-mode'] });
  });
}

async function played(page: Page) {
  return page.evaluate(() =>
    (window as Window & { entryV1History?: Array<{ mode: string; frame: string }> }).entryV1History ?? [],
  );
}

test('entrada comum e destino composto não solicitam arquivos da abertura V1', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', request => { if (art.test(request.url())) requested.push(request.url()); });
  for (const url of ['/app', '/app?abertura=v1&qr=teste', '/app?abertura=v1#aberto', '/app?abertura=v1&abertura=v1']) {
    await page.goto(url);
    await expect(homeSearch(page)).toBeVisible();
    await expect(page.getByTestId('entry-v1')).toHaveCount(0);
    await expect(page.locator('html')).not.toHaveAttribute('data-komi-entry-v1-pending');
  }
  expect(requested).toEqual([]);
});

test('abertura V1 permanece desligada quando o build não habilita QA', async ({ page }) => {
  test.skip(qaEnabled, 'Verificação reservada ao build padrão.');
  const requested: string[] = [];
  page.on('request', request => { if (art.test(request.url())) requested.push(request.url()); });
  await page.goto('/app?abertura=v1');
  await expect(homeSearch(page)).toBeVisible();
  await expect(page.getByTestId('entry-v1')).toHaveCount(0);
  expect(requested).toEqual([]);
});

test.describe('entrada experimental V1', () => {
  test.skip(!qaEnabled, 'Requer build local com NEXT_PUBLIC_KOMI_ENTRY_V1_QA=1.');
  test('reproduz os seis quadros, ocupa a tela toda e devolve controle sem remontar a Home', async ({ page }) => {
    await observeEntry(page);
    await page.goto('/app?abertura=v1');
    const intro = page.getByTestId('entry-v1');
    await expect(intro).toBeVisible();
    const viewport = page.viewportSize();
    expect(await intro.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    await expect(intro.getByRole('button', { includeHidden: true })).toHaveCount(0);
    const header = await page.locator('.local-header').elementHandle();
    expect(header).toBeTruthy();
    await expect(intro).toHaveCount(0, { timeout: 5000 });
    expect(await header!.evaluate(element => element === document.querySelector('.local-header'))).toBe(true);
    expect(await played(page).then(list => [...new Set(list.filter(row => row.mode === 'motion').map(row => Number(row.frame)))])).toEqual([0, 1, 2, 3, 4, 5]);
    await expect(homeSearch(page)).toBeEnabled();
    await expect.poll(() => page.evaluate(() =>
      (window as Window & { entryV1PaintOrder?: string[] }).entryV1PaintOrder?.filter(step => step !== 'preflight'),
    )).toEqual(['abertura', 'home']);
    await homeSearch(page).fill('Bras');
    await expect(homeSearch(page)).toHaveValue('Bras');
    await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await expect(intro).toHaveCount(0);
  });

  test('hidratação tardia expira a cortina sem iniciar uma sobreposição atrasada', async ({ page }) => {
    let delayed = false;
    await page.route(/\/_next\/static\/chunks\/app\/app\/page[^/]*\.js/, async route => {
      delayed = true;
      await new Promise(resolve => setTimeout(resolve, 1500));
      await route.continue();
    });
    await observeEntry(page);
    await page.goto('/app?abertura=v1');
    expect(delayed).toBe(true);
    await expect(homeSearch(page)).toBeEnabled();
    await expect(page.locator('html')).toHaveAttribute('data-komi-entry-v1-expired');
    await homeSearch(page).fill('Bras');
    await expect(homeSearch(page)).toHaveValue('Bras');
    await expect(page.getByTestId('entry-v1')).toHaveCount(0);
    expect(await played(page)).toEqual([]);
  });

  test('preferência do sistema usa a marca estática sem baixar a sequência', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
    await observeEntry(page);
    const requested: string[] = [];
    page.on('request', request => { if (art.test(request.url())) requested.push(request.url()); });
    await page.goto('/app?abertura=v1');
    await expect.poll(async () => (await played(page)).some(row => row.mode === 'static' && row.frame === '5')).toBe(true);
    await expect(page.getByTestId('entry-v1')).toHaveCount(0);
    expect(requested).toHaveLength(1);
    expect(requested[0]).toMatch(/frame-5\.webp$/);
    await expect(homeSearch(page)).toBeEnabled();
  });

  test('falha de quadro usa o fallback e libera a navegação', async ({ page }) => {
    await observeEntry(page);
    await page.route('**/brand/entry-v1/frame-2.webp', route => route.abort());
    await page.goto('/app?abertura=v1');
    await expect.poll(async () => (await played(page)).some(row => row.mode === 'static' && row.frame === '5')).toBe(true);
    await expect(page.getByTestId('entry-v1')).toHaveCount(0);
    await expect(homeSearch(page)).toBeEnabled();
  });

  test('laboratório importa localmente, reproduz, interrompe e desativa', async ({ page }) => {
    await page.goto('/dev/motion/entry');
    await expect(page.getByRole('heading', { name: 'KÔMI Entry Lab' })).toBeVisible();
    const controls = page.locator('.entry-lab > .entry-lab__grid > .entry-lab__controls');
    await controls.getByLabel('Arquivo da animação').setInputFiles('public/brand/entry-v1/KOMI-abertura-v1.gif');
    await expect(controls.getByRole('status', { name: 'Estado da reprodução', exact: true })).toHaveText(/KOMI-abertura-v1.gif pronto/);
    await controls.getByLabel('Tema da chegada').selectOption('dark');
    await expect(page.getByRole('region', { name: 'Enquadramento da abertura' })).toHaveAttribute('data-koma-theme', 'dark');
    const play = controls.getByRole('button', { name: 'Reproduzir uma vez' });
    await play.click();
    await expect(page.getByTestId('entry-v1')).toBeVisible();
    await controls.getByRole('button', { name: 'Interromper', exact: true }).click();
    await expect(page.getByTestId('entry-v1')).toHaveCount(0);
    await controls.getByRole('checkbox', { name: 'Abertura ativa' }).uncheck();
    await expect(play).toBeDisabled();
    await controls.getByRole('checkbox', { name: 'Abertura ativa' }).check();
    await controls.getByRole('checkbox', { name: 'Movimento reduzido', exact: true }).check();
    await play.click();
    await expect(controls.getByRole('status', { name: 'Estado da reprodução', exact: true })).toHaveText('Reprodução concluída.');
    await expect(page.getByTestId('entry-v1')).toHaveCount(0);
  });
});
