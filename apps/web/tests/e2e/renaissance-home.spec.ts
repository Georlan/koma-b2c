import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { HOME_CAMPAIGN_HOLD_MS } from '@koma-b2c/domain/prototype-home-carousel';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA');
const home = '/app/renaissance?estudo-guia=1#home';
const btn = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });

test('busca e categorias filtram só a lista e mantêm a campanha separada', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(home);
  const main = page.getByRole('main');
  const search = main.getByRole('searchbox');
  const rows = main.locator('.kr-venue');
  await expect(rows).toHaveCount(7);
  const cuisines = main.getByRole('group', { name: 'Tipos de cozinha' });
  for (const name of ['Açaí', 'Sushi', 'Marmitaria', 'Pizza', 'Hambúrguer']) {
    await expect(cuisines.getByRole('button', {name, exact:true}).locator('svg')).toHaveCount(1);
  }
  await btn(page, 'Sushi').click();
  await expect(main).toContainText('Sem restaurantes desta categoria aqui');
  await expect(rows).toHaveCount(0);
  await btn(page, 'Todas').click();
  await expect(main.locator('video')).toHaveCount(0);
  await expect(main).not.toContainText(/Ver vídeo|O que comer|Smash Duplo|R\$/);
  await btn(page, /Próximo cartaz/).click();
  const banner = main.locator('.kr-cover');
  await expect(banner).toHaveAttribute('data-theme', 'raiz');
  await btn(page, 'Hambúrguer').click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Brasa do Vale Burger');
  await expect(banner).toHaveAttribute('data-theme', 'raiz');
  await expect(btn(page, /Próximo cartaz/)).toHaveCount(1);
  await btn(page, 'Hambúrguer').click();
  await search.fill('frango');
  await expect(rows).toHaveCount(0);
  await expect(banner).toHaveAttribute('data-theme', 'raiz');
  await expect(btn(page, 'Limpar busca e filtros')).toBeVisible();
  await search.fill('cafe');
  await expect(rows).toHaveCount(1);
  await btn(page, /Café Aloa Cafeteria/).click();
  await expect(page).toHaveURL(/#store\/guia-aloa$/);
  await expect(main).not.toContainText(/Adicionar|Peça agora/);
  await page.goBack();
  await expect(search).toHaveValue('cafe');
  await btn(page, 'Limpar busca').click();
  await expect(search).toBeFocused();
  await expect(rows).toHaveCount(7);
  await btn(page, 'Regional').click();
  await btn(page, /Casa Mandacaru Regional/).click();
  await page.goBack();
  await expect(btn(page, 'Regional')).toHaveAttribute('aria-pressed', 'true');
  await expect(btn(page, 'Regional')).toBeInViewport({ ratio: 1 });
});

test('guia sem pedidos, cidade vazia e recuperação sem oferta regional', async ({ page }) => {
  await page.goto(home);
  const main = page.getByRole('main');
  await btn(page, /Escolher localização/).click();
  await btn(page, /Russas/).click();
  await expect(main).toContainText('Guia informativo');
  await expect(main).toContainText('Só no Guia');
  await expect(main).toContainText('Fechado');
  await expect(main).not.toContainText(/Aceita pedidos|Ver cardápio|Adicionar/);
  await btn(page, /Escolher localização/).click();
  await btn(page, /Tabuleiro do Norte/).click();
  await expect(main).toContainText('Ainda não temos restaurantes');
  await expect(main.locator('.kr-cover,video,.kr-venue')).toHaveCount(0);
  await btn(page, 'Trocar de cidade').click();
  await btn(page, /Limoeiro do Norte/).click();
  await expect(main.locator('.kr-cover')).toBeVisible();
});

test('navegar mantém a sacola, só a confirmação troca todos os itens', async ({ page }) => {
  await page.goto(home);
  const main = page.getByRole('main');
  await btn(page, /Brasa do Vale Burger.*Hamburgueria/).click();
  await btn(page, /Limonada com Hortelã/).click();
  await btn(page, /Adicionar ·/).click();
  await btn(page, 'Início').click();
  await btn(page, /Marmitaria Raiz.*Marmitaria/).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await btn(page, 'Início').click();
  await btn(page, /^Sacola · 1/).click();
  await expect(main).toContainText('Limonada com Hortelã');
  await btn(page, 'Início').click();
  await btn(page, /Marmitaria Raiz.*Marmitaria/).click();
  await btn(page, /Marmita M Frango/).click();
  await expect(btn(page, 'Escolha as opções')).toBeDisabled();
  await page.locator('input[name=size]').first().check();
  await page.locator('input[name=side]').first().check();
  await btn(page, /Adicionar ·/).click();
  const dialog = page.getByRole('dialog', { name: 'Trocar a sacola?' });
  await expect(dialog).toContainText(/Brasa do Vale Burger.*Marmitaria Raiz/);
  await btn(page, 'Manter sacola atual').click();
  await expect(dialog).toHaveCount(0);
  await btn(page, /Adicionar ·/).click();
  await btn(page, 'Trocar e ver sacola').click();
  await expect(main).toContainText('Marmita M Frango');
  await expect(main).not.toContainText('Limonada');
  await page.reload();
  await expect(main).toContainText('Marmitaria Raiz');
  await expect(main).not.toContainText('Brasa do Vale');
});

test('rotação exige exposição, pausa, foco e movimento reduzido são respeitados', async ({ page }) => {
  await page.clock.install();
  await page.goto(home);
  const cover = page.locator('.kr-cover');
  const poster = page.locator('.kr-poster');
  const running = (value: boolean) => expect(poster).toHaveAttribute('data-running', String(value));
  await running(true);
  const initial = await cover.getAttribute('data-theme');
  const advance = () => page.clock.fastForward(HOME_CAMPAIGN_HOLD_MS + 300);
  await advance();
  await expect(cover).not.toHaveAttribute('data-theme', initial!);
  const current = await cover.getAttribute('data-theme');
  await cover.focus();
  await running(false);
  await advance();
  await expect(cover).toHaveAttribute('data-theme', current!);
  await btn(page, /Escolher localização/).focus();
  await running(true);
  await expect(poster.getByRole('button', { name: /pausar|retomar|reproduzir/i })).toHaveCount(0);
  await page.goto('/app/renaissance?estudo-guia=1#settings');
  const settings = page.getByRole('switch', { name: /Banners estáticos/ });
  await expect(settings).toHaveAttribute('aria-checked', 'false');
  await settings.click();
  await page.goto(home);
  await expect(cover).toBeVisible();
  const fixed = await cover.getAttribute('data-theme');
  await running(false);
  await advance();
  await expect(cover).toHaveAttribute('data-theme', fixed!);
  await page.goto('/app/renaissance?estudo-guia=1#settings');
  await expect(settings).toHaveAttribute('aria-checked', 'true');
  await settings.click();
  await page.goto(home);
  await running(true);
  const afterSettings = await cover.getAttribute('data-theme');
  await btn(page, /Avisos e pedidos/).click();
  await running(false);
  await page.keyboard.press('Escape');
  await running(true);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(cover).not.toBeInViewport({ ratio: .5 });
  await running(false);
  await advance();
  await page.evaluate(() => window.scrollTo(0, 0));
  await running(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await running(false);
  await advance();
  await expect(cover).toHaveAttribute('data-theme', afterSettings!);
  await btn(page, /Próximo cartaz/).click();
  await expect(cover).not.toHaveAttribute('data-theme', afterSettings!);
});

test('falha da arte mantém destino e contraste nos dois temas', async ({ page }, info) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.route(/\/images\/(koma-campanha-burger\.webp|sabores-da-terra-recorte\.webp)$/, route => route.abort());
  await page.goto(home);
  const cover = page.locator('.kr-cover');
  await expect(cover.locator('.kr-facade')).toBeVisible();
  const name = await cover.getAttribute('data-theme');
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', colorScheme);
    const axe = await new AxeBuilder({ page }).include('.kr').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(axe.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  if (info.project.use.hasTouch) await cover.tap();
  else await cover.click();
  await expect(page.getByRole('heading', { name: name === 'brasa' ? 'Brasa do Vale Burger' : 'Marmitaria Raiz' })).toBeVisible();
});

test('recortes históricos usam trilhas separadas e ficam estáticos com redução de movimento', async ({ page }) => {
  await page.goto(home);
  const stage = page.locator('.kr-cover');
  await expect(stage.locator('[data-motion-layer=food]')).toBeVisible();
  const timeline = () => stage.evaluate(node => node.getAnimations({ subtree: true }).map(a => a.id));
  await expect.poll(timeline).toEqual(expect.arrayContaining([
    'komi-campaign:food', 'komi-campaign:backdrop', 'komi-campaign:arc', 'komi-campaign:title', 'komi-campaign:cta'
  ]));
  const transforms = await stage.evaluate(node => {
    const photo = node.querySelector('[data-motion-layer=food]')!;
    const animation = photo.getAnimations().find(a => a.id === 'komi-campaign:food')!;
    animation.pause();
    animation.currentTime = 0;
    const first = getComputedStyle(photo).transform;
    animation.currentTime = 870;
    return [first, getComputedStyle(photo).transform];
  });
  expect(transforms[0]).not.toEqual(transforms[1]);
  await expect(page.locator('.kr-poster').getByRole('button', { name: /pausar|play|vídeo/i })).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(timeline).toEqual([]);
  await expect(stage.locator('[data-motion-layer=food]')).toBeVisible();
});
