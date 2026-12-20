import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Explorar está disponível apenas na experiência de QA.');

function controls(page: Page) {
  const main = page.getByRole('main');
  const button = (name: string | RegExp) => main.getByRole('button', { name, exact: typeof name === 'string' });
  return { main, button };
}

test('navega por teclado, preserva a descoberta e compartilha uma única lista com o Guia', async ({ page }) => {
  const { button, main } = controls(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  const feed = main.getByRole('region', { name: 'Vídeos de demonstração' });
  await expect(feed.locator('video')).toHaveCount(1);
  await expect(feed.locator('video')).toHaveJSProperty('paused', true);
  await feed.press('ArrowDown');
  await expect(main.getByRole('heading', { name: 'Cores do almoço' })).toBeVisible();
  await button(/Quero Provar · Marmitaria/).click();
  await button('Da feira à mesa').click();
  await button('Seguir').click();
  await page.goBack();
  await expect(main.getByRole('heading', { name: 'Cores do almoço' })).toBeVisible();
  await expect(button(/Salvo · Remover Marmitaria/)).toHaveAttribute('aria-pressed','true');
  const axe = await new AxeBuilder({ page }).include('.kr-x').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(axe.violations.map(v => v.id)).toEqual([]);
  await button('Guia').click();
  await button(/Ver lista do Guia/).click();
  await button('Quero Provar').click();
  await expect(main.locator('.kr-x-place')).toHaveCount(1);
  const input = main.getByRole('searchbox');
  await input.fill('frango');
  await button(/Marmitaria Raiz Populares/).click();
  await expect(page).toHaveURL(/#store\/rest-02$/);
  await page.goBack();
  await expect(input).toHaveValue('frango');
  await expect(button('Quero Provar')).toHaveAttribute('aria-pressed','true');
  await page.reload();
  await button('Quero Provar').click();
  await expect(button(/Remover Marmitaria/)).toBeVisible();
});

test('reproduz somente a mídia ativa, permite pausa, legenda e recuperação de falha local', async ({ page }) => {
  const { button, main } = controls(page);
  const seen: string[] = [];
  page.on('request', req => { if (req.url().endsWith('.mp4')) seen.push(req.url()); });
  await page.route('**/brasa.mp4', route => route.abort(), { times: 1 });
  await page.goto('/app/renaissance?estudo-guia=1#settings');
  await page.getByRole('switch', { name: /Economizar dados/ }).click();
  await page.getByRole('navigation', {name: 'Navegação principal'}).getByRole('button', {name:'Explorar'}).click();
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  const video = main.locator('video');
  await expect(video).toHaveJSProperty('paused',true);
  expect(seen).toEqual([]);
  await button('Reproduzir vídeo').click();
  await button(/Tentar de novo/).click();
  await expect(video).toHaveJSProperty('paused',false);
  await expect(video).toHaveJSProperty('muted',true);
  await button('Mostrar legendas').click();
  await expect(main.locator('.kr-x-cc')).toBeVisible();
  await button('Pausar vídeo').click();
  await expect(video).toHaveJSProperty('paused',true);
  await button('Mais opções do vídeo').click();
  await page.keyboard.press('Escape');
  await expect(video).toHaveJSProperty('paused',true);
  expect(seen.every(url => url.endsWith('/brasa.mp4'))).toBe(true);
});

test('organiza uma coleção privada e projeta sua sequência de pontos no mapa local', async ({ page }) => {
  const { button, main } = controls(page);
  await page.goto('/app/renaissance?estudo-guia=1#collections');
  await button('Nova coleção').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nome da coleção').fill('Rota de teste');
  await dialog.getByRole('checkbox', {name:/Brasa/}).check();
  await dialog.getByRole('checkbox', {name:/Marmitaria/}).check();
  await dialog.getByRole('button', {name:/Subir Marmitaria/}).click();
  await dialog.getByRole('button', {name:'Salvar coleção'}).click();
  await page.reload();
  await button(/Rota de teste/).click();
  await button('Ver rota local').click();
  await expect(main.getByRole('heading', {name:'Rota de teste'})).toBeVisible();
  await expect(main.locator('.kr-x-place')).toContainText('Marmitaria');
  await main.locator('.kr-x-atlas button').last().click();
  await expect(main.locator('.kr-x-place')).toContainText('Brasa');
  expect(await main.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('bloqueio local retira vídeos do criador e não altera o catálogo', async ({ page }) => {
  const { button, main } = controls(page);
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  await button('Mais opções do vídeo').click();
  await button('Denunciar vídeo').click();
  await button('Informação incorreta').click();
  await button('Mais opções do vídeo').click();
  await expect(page.getByRole('dialog')).toContainText('Denúncia local');
  await button('Bloquear criador').click();
  await page.reload();
  await expect(main.getByRole('heading', { name: 'Cores do almoço' })).toBeVisible();
  await button('Guia').click();
  await button(/Ver lista do Guia/).click();
  await expect(main.locator('.kr-x-place')).toHaveCount(7);
  await expect(main.locator('.kr-x-place').filter({hasText:'Brasa do Vale Burger'})).toBeVisible();
});

test('inclui lugares direto do vídeo sem duplicar paradas ou alterar Quero Provar', async ({page}) => {
  const { button, main } = controls(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  const dialog = page.getByRole('dialog');
  const choose = async () => {
    await button('Mais opções do vídeo').click();
    await button('Adicionar à coleção').click();
  };
  await choose();
  await expect(dialog.getByRole('checkbox', { name: /Brasa/ })).toBeChecked();
  await dialog.getByLabel('Nome da coleção').fill('Rota do vídeo');
  await button('Salvar coleção').click();
  await expect(button('Mais opções do vídeo')).toBeFocused();
  await choose();
  await expect(button(/Rota do vídeo/)).toBeDisabled();
  await page.keyboard.press('Escape');
  await main.getByRole('region').press('ArrowDown');
  await expect(button(/Quero Provar · Marmitaria/)).toBeVisible();
  await choose();
  await button('Rota do vídeo').click();
  await expect(button(/Quero Provar · Marmitaria/)).toHaveAttribute('aria-pressed','false');
  await button('Coleções').click();
  await button(/Rota do vídeo/).click();
  await button('Ver rota local').click();
  await expect(main.locator('.kr-x-atlas button')).toHaveCount(2);
  await expect(main.locator('.kr-x-place')).toContainText('Brasa');
  await main.getByText('Ordem das paradas').click();
  await main.locator('.kr-x-stops button').last().click();
  await expect(main.locator('.kr-x-place')).toContainText('Marmitaria');
  const filter = main.getByRole('combobox', { name: 'Mostrar no mapa' });
  await filter.selectOption('saved');
  await expect(main.locator('.kr-x-atlas button')).toHaveCount(0);
  await filter.selectOption({ label: 'Rota do vídeo' });
  await expect(main.locator('.kr-x-atlas button')).toHaveCount(2);
});

test('abre o roteiro editorial, navega por teclado e retorna à capa aberta', async ({page}) => {
  const { button, main } = controls(page);
  await page.goto('/app/renaissance?estudo-guia=1#collections');
  await button(/Almoço no Vale/).click();
  await button('Ver no mapa').click();
  await expect(main.getByRole('heading', { name: 'Almoço no Vale' })).toBeVisible();
  const filter = main.getByRole('combobox', { name: 'Mostrar no mapa' });
  await filter.selectOption({label:'Da chapa ao copo'});
  await expect(main.locator('.kr-x-place')).toContainText('Brasa');
  await filter.selectOption('all');
  const pins = main.getByRole('group', {name:'Paradas no mapa'}).getByRole('button');
  await pins.first().press('ArrowRight');
  await expect(pins.last()).toBeFocused();
  await expect(pins.last()).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('.kr-x-place')).toContainText('Marmitaria');
  await page.goBack();
  await expect(button(/Almoço no Vale/)).toHaveAttribute('aria-expanded','true');
});

test('mantém a capa com a mídia em espera e pausa ao reduzir movimento', async ({ page }) => {
  const { button, main } = controls(page);
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/brasa.mp4', async route => { await pending; await route.continue(); }, {times:1});
  await page.goto('/app/renaissance?estudo-guia=1#explore', { waitUntil:'domcontentloaded' });
  try {
    await expect(main.getByText('Carregando vídeo…')).toBeVisible();
    await expect(main.locator('article:not([inert]) > img')).toBeVisible();
    await expect(button('Ver prato')).toBeVisible();
  } finally {
    release();
  }
  const video = main.locator('video');
  await expect.poll(() => video.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion:'reduce' });
  await expect(video).toHaveJSProperty('paused',true);
  await expect(button('Reproduzir vídeo')).toBeVisible();
  await button('Ver prato').click();
  await expect(page).toHaveURL(/#dish\/rest-01\/item-01$/);
});

test('o contador permite avançar e recomeçar sem gesto vertical', async ({ page }) => {
  const { button, main } = controls(page);
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  await button('1 / 3 · Avançar').click();
  await button('2 / 3 · Avançar').click();
  await expect(main.getByRole('heading', { name:'Gelo, limão e hortelã' })).toBeVisible();
  await button('3 / 3 · Recomeçar').click();
  await expect(main.getByRole('heading', { name:'Duplo na chapa' })).toBeVisible();
  await expect(main.locator('video')).toHaveJSProperty('paused',true);
});

test('Explorar abre o mapa sem mídia, permite salvar e restaura o recorte ao voltar da ficha', async ({ page }) => {
  const { button, main } = controls(page);
  const videoRequests: string[] = [];
  page.on('request', req => { if (req.url().endsWith('.mp4')) videoRequests.push(req.url()); });
  await page.goto('/app/renaissance?estudo-guia=1#home');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: 'Explorar' }).click();
  await expect(page).toHaveURL(/#guide$/);
  await expect(main.getByRole('heading', { name: 'Explorar' })).toBeVisible();
  await expect(main.locator('video')).toHaveCount(0);
  expect(videoRequests).toEqual([]);
  await button(/Ver lista do Guia/).click();
  const first = main.locator('.kr-x-place').first();
  await expect(first).toBeVisible();
  await button('Só no Guia').click();
  const row = main.locator('.kr-x-place').first();
  const save = row.getByRole('button', { name: /em Quero Provar/ });
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/#guide$/);
  await row.getByRole('button').first().click();
  await expect(page).toHaveURL(/#store\//);
  await page.goBack();
  await expect(button('Só no Guia')).toHaveAttribute('aria-pressed', 'true');
  await expect(main.locator('.kr-x-place').first().getByRole('button', { name: /em Quero Provar/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  await expect(main.getByRole('region', { name: 'Vídeos de demonstração' })).toBeVisible();
});
