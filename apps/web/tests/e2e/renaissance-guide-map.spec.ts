import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia local Renaissance.');

test('Explorar conecta o mapa ao cartão e ao Guia sem depender de GPS', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#home');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: 'Explorar' }).click();
  const main = page.getByRole('main');
  const map = main.getByRole('region', { name: 'Mapa de restaurantes' });
  await expect(map).toBeVisible({ timeout: 3000 });
  await expect(map.getByRole('link', { name: '© OpenStreetMap' })).toBeVisible();
  await map.getByRole('button', { name: 'Marmitaria Raiz' }).click();
  const drawer = main.getByRole('region', { name: 'Lugares no Guia' });
  await expect(drawer).toContainText('Marmitaria Raiz');
  const save = drawer.getByRole('button', { name: /em Quero Provar/ });
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await drawer.getByRole('button', { name: /Ver lista do Guia/ }).click();
  await expect(main.getByRole('region', { name: 'Restaurantes', exact: true })).toBeVisible();
  await main.getByRole('button', { name: 'Quero Provar', exact: true }).click();
  await expect(main.getByRole('region', { name: 'Restaurantes', exact: true })).toContainText('Marmitaria Raiz');
});

test('se o mapa não carregar, o Guia continua disponível', async ({ page }) => {
  await page.route('**/renaissance/atlas/limoeiro.json', route => route.abort());
  await page.goto('/app/renaissance?estudo-guia=1#guide');
  await page.getByRole('button', { name: 'Abrir Guia', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Restaurantes', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Mapa de restaurantes', exact: true })).toHaveCount(0);
});

test('voltar da ficha preserva o pino; GPS negado preserva a cidade', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', { value: {
      getCurrentPosition(_: unknown, reject: (error: { code: number }) => void) { reject({ code: 1 }); },
    } });
  });
  await page.goto('/app/renaissance?estudo-guia=1#guide');
  const map = page.getByRole('region', { name: 'Mapa de restaurantes', exact: true });
  await map.getByRole('button', { name: 'Mostrar minha posição' }).click();
  await expect(map.getByRole('status')).toContainText('continua na cidade escolhida');
  const pin = map.getByRole('button', { name: 'Marmitaria Raiz', exact: true });
  await pin.click();
  await page.getByRole('region', { name: 'Lugares no Guia', exact: true }).getByRole('button', { name: /Marmitaria Raiz Populares/ }).click();
  await expect(page).toHaveURL(/#store\/rest-02$/);
  await page.goBack();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
});

test('cidade sem catálogo não baixa mapa nem herda pinos da cidade anterior', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#home');
  const atlas: string[] = [];
  page.on('request', request => {
    if (request.url().includes('/renaissance/atlas/')) atlas.push(request.url());
  });
  await page.getByRole('banner').getByRole('button', { name: /^Escolher localização:/ }).click();
  await page.getByRole('dialog', { name: 'Sua localização' }).getByRole('button', { name: 'Tabuleiro do Norte', exact: true }).click();
  await page.getByRole('button', { name: 'Explorar o Guia' }).click();
  await expect(page.getByRole('heading', { name: 'O Guia ainda não chegou aqui' })).toBeVisible();
  expect(atlas).toEqual([]);
});

test('Explorar mantém Só no Guia ao alternar mapa e lista', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#guide');
  await expect(page.getByRole('heading', { name: 'Explorar', exact: true })).toBeVisible({ timeout: 3000 });
  await page.getByRole('banner').getByRole('button', { name: /^Escolher localização:/ }).click();
  await page.getByRole('dialog', { name: 'Sua localização' }).getByRole('button', { name: 'Russas', exact: true }).click();
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: 'Explorar', exact: true }).click();
  const map = page.getByRole('region', { name: 'Mapa de restaurantes', exact: true });
  const pin = map.getByRole('button', { name: 'Cantina do Sertão', exact: true });
  await pin.click();
  await expect(page.getByRole('region', { name: 'Lugares no Guia' })).toContainText('Só no Guia');
  await page.getByRole('group', { name: 'Modo de visualização' }).getByRole('button', { name: 'Lista', exact: true }).click();
  await expect(map).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Restaurantes', exact: true })).toContainText('Cantina do Sertão');
  await page.getByRole('group', { name: 'Modo de visualização' }).getByRole('button', { name: 'Mapa', exact: true }).click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
});

test('Lista e Mapa têm seleção explícita e a dock não cobre a ação final', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#guide');
  const modes = page.getByRole('group', { name: 'Modo de visualização' });
  await expect(modes.getByRole('button', { name: 'Mapa', exact: true })).toHaveAttribute('aria-pressed', 'true', { timeout: 3000 });
  await modes.getByRole('button', { name: 'Lista', exact: true }).click();
  await expect(modes.getByRole('button', { name: 'Lista', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const guides = page.getByRole('region', { name: 'Restaurantes', exact: true });
  await expect(guides.locator('img.kr-guide-art').first()).toBeVisible();
  expect(await guides.locator('.kr-guide-monogram').evaluateAll(items =>
    new Set(items.map(item => item.textContent)).size)).toBeGreaterThan(1);
  const dock = page.locator('.kr-dock');
  const invite = page.getByRole('button', { name: /^O que comer/ });
  await invite.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const [cta, bar] = await Promise.all([invite.boundingBox(), dock.boundingBox()]);
  expect(cta!.y + cta!.height).toBeLessThanOrEqual(bar!.y);
  const standardGlyphs = dock.locator('button:not([data-tab="club"]) > span');
  await expect(standardGlyphs).toHaveCount(4);
  const tops = await standardGlyphs.evaluateAll(els => els.map(e => e.getBoundingClientRect().top));
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
  const clubGlyph = await dock.locator('button[data-tab="club"] > span').boundingBox();
  expect(clubGlyph!.y).toBeLessThan(Math.min(...tops));
  await invite.click({ trial: true });
  await expect(page.getByRole('group', { name: 'Recortes do Guia' }).getByRole('button', { name: 'Clube', exact: true })).toHaveCount(0);
});

test('Avisos abre acima da dock e devolve o foco ao sino', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#guide');
  const bell = page.getByRole('button', { name: /^Avisos e pedidos/ });
  await bell.click();
  const sheet = page.getByRole('dialog', { name: 'Avisos', exact: true });
  await expect(sheet).toBeVisible();
  await expect.poll(async () => {
    const [dialog, dock] = await Promise.all([sheet.boundingBox(), page.locator('.kr-dock').boundingBox()]);
    return dialog!.y + dialog!.height <= dock!.y + 1;
  }, { timeout: 1500 }).toBe(true);
  await sheet.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(bell).toBeFocused();
});

test('sem operação local, Início ainda dá acesso ao Diário pessoal', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#home');
  await page.getByRole('banner').getByRole('button', { name: /^Escolher localização:/ }).click();
  await page.getByRole('dialog', { name: 'Sua localização' }).getByRole('button', { name: 'Tabuleiro do Norte', exact: true }).click();
  const main = page.getByRole('main');
  await expect(main.getByText('Ainda não temos restaurantes aqui.')).toBeVisible({ timeout: 3000 });
  await main.getByRole('button', { name: 'Abrir meu Diário', exact: true }).click({ timeout: 3000 });
  await expect(page).toHaveURL(/#journal$/);
  await expect(main.getByRole('button', { name: 'Registrar no Diário' })).toBeVisible();
});
