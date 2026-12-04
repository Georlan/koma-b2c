import { test, expect } from '@playwright/test';

test('usa horário do Ceará, mantém lojas antes da curadoria e abre o prato exato', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-03T18:30:00Z'));
  await page.goto('/app');
  const shelf = page.getByRole('region', { name: 'Uma pausa à tarde' });
  const stores = page.getByRole('region', { name: 'Restaurantes próximos' });
  await expect(shelf).toBeVisible();
  expect(await stores.evaluate((element) => Boolean(element.compareDocumentPosition(document.querySelector('.local-moment')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  const dish = shelf.getByRole('button', { name: /Ver prato: Fritas Rústicas com Páprica, Brasa do Vale Burger/ });
  await expect(dish).toContainText(/A partir de R\$\s*16,00/);
  await dish.click();
  await expect(page.getByRole('dialog')).toContainText('Fritas Rústicas com Páprica');
});

test('oculta a vitrine contextual sem prato naquela cidade ou quando a busca está ativa', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-03T15:00:00Z'));
  await page.goto('/app');
  const shelf = page.getByRole('region', { name: 'Hora do almoço' });
  await expect(shelf).toContainText('Marmita M Frango Grelhado');
  await page.getByRole('searchbox').fill('smash');
  await expect(shelf).toHaveCount(0);
  await page.getByRole('searchbox').clear();
  await page.getByRole('combobox', { name: 'Cidade' }).selectOption('Russas');
  await expect(shelf).toHaveCount(0);
});

test('não anuncia almoço depois das 14h30 do Ceará', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-03T17:29:25Z') });
  await page.goto('/app');
  const shelf = page.getByRole('region', { name: 'Hora do almoço' });
  await expect(shelf).toContainText('Marmita M Frango Grelhado');
  await page.clock.fastForward(35_000);
  await expect(shelf).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Restaurantes próximos' })).toBeVisible();
});
