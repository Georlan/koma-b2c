import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00Z'));
  await page.goto('/app');
});

test('scopes campaigns, categories and discovery across the three prototype cities', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /Restaurantes da cidade|Restaurantes mais próximos/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Hambúrguer da semana/ })).toHaveCount(1);
  await expect(page.locator('.komi-discovery')).toHaveCount(0);
  await page.getByRole('button', { name: 'Abrir atalhos' }).click();
  await page.getByRole('button', { name: 'Preferências gastronômicas' }).click();
  await expect(page.getByRole('dialog', { name: 'Preferências gastronômicas' })).toBeVisible();
  await page.getByRole('button', { name: 'Fechar preferências' }).click();
  await selectKomiCity(page, 'Russas');
  await expect(page.getByRole('heading', { name: /Restaurantes da cidade|Restaurantes mais próximos/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Hambúrguer da semana/ })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Categorias gastronômicas' }).getByText('Hamburguerias')).toHaveCount(0);
  const section = page.getByRole('region', { name: 'Seu próximo favorito' });
  await expect(section.getByText('No guia · Não aceita pedidos pelo app')).toBeVisible();
  const photo = await section.locator('img').boundingBox();
  expect(photo?.width).toBe(88);
  expect(photo?.height).toBe(66);
  await expect(section.locator('[data-rail]')).toHaveCount(0);
  await selectKomiCity(page, 'Tabuleiro do Norte');
  await expect(page.getByRole('heading', { name: 'Ainda não chegamos a Tabuleiro do Norte' })).toBeVisible();
  await expect(page.locator('.komi-discovery,.local-categories')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Hambúrguer da semana/ })).toHaveCount(0);
});

test('peeks the next collection item, preserves scroll on selection and back, and has no storefront duplicates', async ({ page, context }, testInfo) => {
  test.skip(!testInfo.project.use.hasTouch, 'valida gesto em viewport com toque');
  await selectKomiCity(page, 'Todas as cidades');
  const rail = page.locator('.komi-discovery-items[data-rail]');
  await rail.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.getByRole('region', { name: 'Hora do almoço' })).toBeVisible();
  await expect(rail.locator('article')).toHaveCount(2);
  await expect(rail.locator('.komi-discovery-location')).toHaveText(['Russas', 'Russas']);
  await expect(page.getByRole('button', { name: 'Personalizar' })).toHaveCount(0);
  await expect(rail.locator('img').first()).toHaveCSS('object-fit', 'cover');
  const picture = (await rail.locator('img').first().boundingBox())!;
  expect(Math.abs(picture.width / picture.height - 4 / 3)).toBeLessThan(.02);
  await expect(page.locator('.home-restaurant-list').getByText(/Cantina do Sertão|Cozinha da Praça/)).toHaveCount(0);
  const r = (await rail.boundingBox())!;
  const first = (await rail.locator('article').first().boundingBox())!;
  const second = (await rail.locator('article').last().boundingBox())!;
  expect(first.width).toBeLessThan(r.width);
  expect(second.x).toBeLessThan(r.x+r.width);
  expect(second.x+second.width).toBeGreaterThan(r.x+r.width);
  const cdp = await context.newCDPSession(page);
  const x = Math.round(r.x+r.width*.66), y = Math.round(r.y+42);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i=1; i<=12; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x:x-i*15, y }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const overflow = await rail.evaluate(el => el.scrollWidth - el.clientWidth);
  await expect.poll(() => rail.evaluate(el => el.scrollLeft)).toBeGreaterThan(Math.min(60, overflow / 2));
  await expect.poll(() => rail.evaluate(el => Math.abs(el.scrollWidth - el.clientWidth - el.scrollLeft))).toBeLessThan(4);
  const offset = await rail.evaluate(el => el.scrollLeft);
  const last = rail.locator('article').last();
  const name = await last.locator('strong').innerText();
  await last.getByRole('button', { name: new RegExp('Salvar '+name) }).click();
  await expect(last.getByRole('button', { name: new RegExp('Remover '+name) })).toHaveAttribute('aria-pressed','true');
  expect(Math.abs(await rail.evaluate(el => el.scrollLeft)-offset)).toBeLessThan(2);
  await last.getByRole('button', { name: 'Ver '+name, exact: true }).click();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect.poll(async () => Math.abs(await rail.evaluate(el => el.scrollLeft)-offset)).toBeLessThan(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => innerWidth));
});
