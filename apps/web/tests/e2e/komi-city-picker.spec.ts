import { expect, test } from '@playwright/test';

test('city sheet applies in one tap, restores focus and updates discovery', async ({ page }) => {
  await page.goto('/app');
  const trigger = page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' });
  await trigger.click();
  const sheet = page.getByRole('dialog', { name: 'Escolher cidade' });
  await expect(sheet.getByRole('button', { name: 'Limoeiro do Norte' })).toHaveAttribute('aria-pressed', 'true');
  await sheet.getByRole('button', { name: 'Russas', exact: true }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Cidade, Russas' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Seu próximo favorito' })).toBeVisible();
});

test('arrows move without selecting; Escape closes without changing city', async ({ page }) => {
  await page.goto('/app');
  const trigger = page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const sheet = page.getByRole('dialog', { name: 'Escolher cidade' });
  await sheet.getByRole('button', { name: 'Limoeiro do Norte' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(sheet.getByRole('button', { name: 'Russas', exact: true })).toBeFocused();
  await expect(sheet.getByRole('button', { name: 'Limoeiro do Norte' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
