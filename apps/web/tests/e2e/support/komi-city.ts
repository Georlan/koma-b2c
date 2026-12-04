import type { Page } from '@playwright/test';

export async function selectKomiCity(page: Page, label: string) {
  await page.getByRole('button', { name: /^Cidade, / }).click();
  await page.getByRole('dialog', { name: 'Escolher cidade' }).getByRole('button', { name: label, exact: true }).click();
}
