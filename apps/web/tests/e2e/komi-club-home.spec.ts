import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

test('shows the planned contract price once, only as a preview', async ({ page }) => {
  await page.goto('/app');
  const club = page.getByRole('region', { name: 'Clube KÔMI' });
  const preview = club.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' });
  await expect(club).toHaveAttribute('data-club-state', 'not-homologated');
  await expect(club).toContainText('Prévia');
  await expect(club).not.toContainText('19,90');
  await expect(club.getByRole('article')).toHaveCount(0);
  await expect(page.getByRole('complementary', { name: 'Destaque editorial da cidade' })).not.toContainText('Clube');
  await preview.click();
  const detail = page.getByRole('dialog', { name: 'Clube KÔMI' });
  await expect(detail).toContainText('19,90');
  await expect(detail).toContainText(/R\$\s*189,90/);
  await expect(page.getByRole('tab', { name: 'Início', includeHidden: true })).toHaveAttribute('aria-selected', 'true');
  await detail.getByRole('button', { name: 'Fechar' }).click();
  await expect(preview).toBeFocused();
  await expect(page.getByRole('button', { name: /assinar|contratar/i })).toHaveCount(0);
  await selectKomiCity(page, 'Tabuleiro do Norte');
  await expect(club).toHaveAttribute('data-club-state', 'uncovered');
  await expect(club.getByRole('article')).toHaveCount(0);
});

test('renders all explicit demo states without blocking marketplace navigation', async ({ page }, testInfo) => {
  test.skip(process.env.PLAYWRIGHT_KOMI_CLUB_DEMO !== '1', 'Bancada com parâmetros de demonstração habilitados');
  await page.emulateMedia({ colorScheme: testInfo.project.name === 'mobile-360' ? 'light' : 'dark' });
  for (const [fixture, state] of [
    ['visitante', 'visitor'], ['membro', 'member'], ['sem-cobertura', 'uncovered'], ['nao-homologado', 'not-homologated'],
    ['sem-ofertas', 'empty'], ['carregando', 'loading'], ['falha', 'error'],
  ]) {
    await page.goto('/app?clube='+fixture);
    const club = page.getByRole('region', { name: 'Clube KÔMI' });
    await expect(club).toHaveAttribute('data-club-state', state);
    await expect(club).toContainText('Demonstração');
    await expect(page.locator('.home-restaurant-list').getByRole('heading', { name: 'Brasa do Vale Burger' })).toBeVisible();
    await expect(page.getByRole('button', { name: /assinar|contratar/i })).toHaveCount(0);
    if (state === 'member') {
      await expect(club.getByRole('article')).toHaveCount(2);
      await expect(club).toContainText('−20%');
      const fallback = club.locator('.komi-club-photo:not(:has(img:not(.komi-club-fallback)))');
      await expect(fallback).toHaveCSS('height', '58px');
      await expect(fallback.locator('img')).toHaveAttribute('src', '/brand/komi/komi-icon-dark.png');
      await expect(club).toContainText(/R\$\s*24,00/);
      await expect(club.getByRole('group', { name: 'Benefícios demonstrativos do Clube' })).toBeVisible();
      await selectKomiCity(page, 'Russas');
      await expect(club).toHaveAttribute('data-club-state', 'empty');
      await expect(club.getByRole('article')).toHaveCount(0);
      await selectKomiCity(page, 'Tabuleiro do Norte');
      await expect(club).toHaveAttribute('data-club-state', 'uncovered');
      await expect(club.getByRole('article')).toHaveCount(0);
      await selectKomiCity(page, 'Limoeiro do Norte');
      await expect(page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' })).toBeVisible();
    } else await expect(club.getByRole('article')).toHaveCount(0);
  }
});

test('uses one compact invite and loops only the visible Club glyph', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app');
  const club = page.getByRole('region', { name: 'Clube KÔMI' });
  const editorial = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const glyph = club.locator('[data-km-glyph="clubInvite"]');
  const loops = () => glyph.evaluate((el) => el.getAnimations({ subtree: true })
    .filter(animation => animation.effect?.getTiming().iterations === Infinity && animation.playState === 'running').length);
  await expect(club).toHaveCount(1);
  await expect(club).toHaveAttribute('data-club-placement', 'after-restaurants');
  await club.scrollIntoViewIfNeeded();
  await expect.poll(loops).toBe(2); // Neutral background and text; only comanda and steam.
  expect(await club.locator('.komi-club-copy').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  const list = page.locator('.home-restaurant-list').first();
  expect((await editorial.boundingBox())!.y).toBeLessThan((await list.boundingBox())!.y);
  expect((await list.boundingBox())!.y + (await list.boundingBox())!.height).toBeLessThanOrEqual((await club.boundingBox())!.y);
  expect((await club.boundingBox())!.height).toBeLessThanOrEqual(76);
  await expect(page.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' })).toHaveCount(1);

  await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(loops).toBe(0);
  await club.scrollIntoViewIfNeeded();
  await expect.poll(loops).toBe(2);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(loops).toBe(0);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(loops).toBe(2);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(loops).toBe(0);
  await expect(club).toBeVisible();
  await selectKomiCity(page, 'Tabuleiro do Norte');
  await expect(club).toHaveAttribute('data-club-placement', 'feed');
  await expect(glyph).toHaveCount(0);
});
