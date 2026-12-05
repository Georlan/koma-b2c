import { expect, test } from '@playwright/test';
import { setKomiBrowseAddress } from './support/komi-city';

test('location sheet has no preset cities, applies a confirmed address and restores focus', async ({ page }) => {
  await page.goto('/app');
  const trigger = page.getByRole('button', { name: /^Cidade, / });
  await trigger.click();
  const sheet = page.getByRole('dialog', { name: 'Localização para explorar' });
  for (const label of ['Limoeiro do Norte', 'Russas', 'Tabuleiro do Norte', 'Todas as cidades']) {
    await expect(sheet.getByRole('button', { name: label, exact: true })).toHaveCount(0);
  }
  await setKomiBrowseAddress(sheet, 'Russas');
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cidade, Russas' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Restaurantes mais próximos' })).toBeVisible();
});

test('does not substitute a city center for an unknown address', async ({ page }) => {
  await page.goto('/app');
  const trigger = page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' });
  await trigger.click();
  const sheet = page.getByRole('dialog', { name: 'Localização para explorar' });
  const field = sheet.getByRole('textbox', { name: 'Buscar por endereço' });
  await field.fill('Rua Exemplo, 999, Russas');
  await field.press('Enter');
  await expect(sheet.getByRole('status')).toContainText('Endereço não encontrado');
  await expect(sheet.getByRole('button', { name: /Usar este ponto/ })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Restaurantes da cidade' })).toBeVisible();
});
