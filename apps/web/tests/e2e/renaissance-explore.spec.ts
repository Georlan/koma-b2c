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
  await page.goto('/app/renaissance#explore');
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
  await expect(button(/Remover Marmitaria/)).toBeVisible();
});

test('reproduz somente a mídia ativa, permite pausa, legenda e recuperação de falha local', async ({ page }) => {
  const { button, main } = controls(page);
  const seen: string[] = [];
  page.on('request', req => { if (req.url().endsWith('.mp4')) seen.push(req.url()); });
  await page.route('**/brasa.mp4', route => route.abort(), { times: 1 });
  await page.goto('/app/renaissance#settings');
  await page.getByRole('switch', { name: /Economizar dados/ }).click();
  await page.getByRole('navigation', {name: 'Navegação principal'}).getByRole('button', {name:'Explorar'}).click();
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
  await page.goto('/app/renaissance#collections');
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
  await page.goto('/app/renaissance#explore');
  await button('Mais opções do vídeo').click();
  await button('Denunciar vídeo').click();
  await button('Informação incorreta').click();
  await button('Mais opções do vídeo').click();
  await expect(page.getByRole('dialog')).toContainText('Denúncia local');
  await button('Bloquear criador').click();
  await page.reload();
  await expect(main.getByRole('heading', { name: 'Cores do almoço' })).toBeVisible();
  await button('Guia').click();
  await expect(main.locator('.kr-x-place')).toHaveCount(2);
});
