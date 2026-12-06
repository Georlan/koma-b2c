import { selectKomiCity } from './support/komi-city';
import { expect, test } from '@playwright/test';

async function openPreferences(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Abrir atalhos' }).click();
  await page.getByRole('button', { name: 'Preferências gastronômicas' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00Z'));
  await page.goto('/app');
});

test('shows editorial suggestions for visitors without duplicates, and hides an empty section', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Para o almoço' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Personalizar' })).toHaveCount(0);
  await selectKomiCity(page, 'Russas');
  const discovery = page.getByRole('region', { name: 'Para o almoço' });
  await expect(discovery.getByText('Ideia para o almoço')).toBeVisible();
  await expect(discovery.getByText('No guia · Não aceita pedidos pelo app')).toBeVisible();
  await expect(page.locator('.home-restaurant-list').getByText('Cantina do Sertão')).toHaveCount(0);
  await expect(page.locator('.home-restaurant-list').getByText('Cozinha da Praça')).toBeVisible();
  await discovery.getByRole('button', { name: 'Ver Cantina do Sertão' }).click();
  await expect(page.getByText(/Só no Guia.*não recebe pedidos/i)).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await selectKomiCity(page, 'Tabuleiro do Norte');
  await expect(page.getByRole('heading', { name: 'Para o almoço' })).toHaveCount(0);
});

test('saves Quero Provar and applies, restores and clears preferences without login', async ({ page }) => {
  await selectKomiCity(page, 'Russas');
  await page.getByRole('button', { name: 'Salvar Cantina do Sertão em Quero Provar' }).click();
  await expect(page.getByRole('button', { name: 'Remover Cantina do Sertão de Quero Provar' })).toHaveAttribute('aria-pressed', 'true');
  await openPreferences(page);
  const sheet = page.getByRole('dialog', { name: 'Preferências gastronômicas' });
  await sheet.getByRole('button', { name: 'Cozinha regional' }).click();
  await sheet.getByRole('button', { name: 'Aplicar' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByText('Você gosta de cozinha regional')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Abrir atalhos' })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Cidade, Russas' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remover Cantina do Sertão de Quero Provar' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Você gosta de cozinha regional')).toBeVisible();
  await openPreferences(page);
  await sheet.getByRole('button', { name: 'Limpar' }).click();
  await sheet.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.getByText('Ideia para o almoço')).toBeVisible();
});

test('Escape discards a draft and restores focus', async ({ page }) => {
  await selectKomiCity(page, 'Russas');
  await openPreferences(page);
  await page.getByRole('dialog', { name: 'Preferências gastronômicas' }).getByRole('button', { name: 'Cozinha regional' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Abrir atalhos' })).toBeFocused();
  await openPreferences(page);
  await expect(page.getByRole('dialog', { name: 'Preferências gastronômicas' }).getByRole('button', { name: 'Cozinha regional' })).toHaveAttribute('aria-pressed', 'false');
});

for (const [mode, hour, expected] of [
  ['light', '10', null], ['dark', '15', 'Para o almoço'],
  ['light', '19', null], ['dark', '22', 'Para o jantar'],
] as const) test(`respeita horário local, filtros e busca (${mode} ${hour}Z)`, async ({ page }) => {
  await page.clock.setFixedTime(new Date(`2026-12-04T${hour}:00:00Z`));
  await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
  await page.reload();
  await selectKomiCity(page, 'Russas');
  const shelf = page.locator('.komi-discovery');
  if (expected) await expect(shelf.getByRole('heading')).toHaveText(expected);
  else await expect(shelf).toHaveCount(0);
  await expect(page.locator('.home-restaurant-list').getByText('Cozinha da Praça')).toBeVisible();
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const initialBanner = await banner.boundingBox();
  await page.getByRole('group', { name: 'Categorias gastronômicas' }).getByRole('button', { name: /Marmitaria/ }).click();
  await expect(shelf).toHaveCount(0);
  if (initialBanner) expect((await banner.boundingBox())?.height).toBe(initialBanner.height);
  await page.getByRole('searchbox', { name: 'Buscar restaurante' }).fill('sem correspondência');
  await expect(shelf).toHaveCount(0);
  await expect(page.getByText('Nenhum restaurante encontrado para essa busca.')).toBeVisible();
});

test('renova a ocasião ao voltar à Home sem trocar a seleção durante a leitura', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T17:59:00Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => localStorage.setItem('komi-home-city-v1', 'Russas'));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Cidade, Russas' })).toBeVisible();
  const shelf = page.getByRole('region', { name: 'Para o almoço' });
  await expect(shelf).toBeVisible();
  const store = page.getByRole('button', { name: 'Ver cardápio de Cozinha da Praça' });
  await expect(store).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 24));
  const y = await page.evaluate(() => window.scrollY);
  await page.clock.setFixedTime(new Date('2026-12-04T18:01:00Z'));
  await expect(shelf).toBeVisible();
  await page.getByRole('tab', { name: 'Explorar' }).click();
  await page.getByRole('tab', { name: 'Início' }).click();
  await expect(shelf).toHaveCount(0);
  await expect(store).toBeVisible();
  await expect.poll(() => page.evaluate((offset) => {
    const scroller = document.scrollingElement!;
    return Math.abs(window.scrollY - Math.min(offset, scroller.scrollHeight - scroller.clientHeight));
  }, y)).toBeLessThanOrEqual(1);

  // Return to a longer shelf at the top, then confirm a scrolled reader is not interrupted.
  await page.clock.setFixedTime(new Date('2026-12-04T17:59:00Z'));
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(shelf).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 24));
  const wasScrolled = await page.evaluate(() => window.scrollY > 1);
  await page.clock.setFixedTime(new Date('2026-12-04T22:00:00Z'));
  if (wasScrolled) {
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(shelf).toBeVisible();
  }
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByRole('region', { name: 'Para o jantar' })).toBeVisible();
});
