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
  await expect(page.getByRole('heading', { name: 'Seu próximo favorito' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Personalizar' })).toHaveCount(0);
  await selectKomiCity(page, 'Russas');
  const discovery = page.getByRole('region', { name: 'Seu próximo favorito' });
  await expect(discovery.getByText('Ideia para o almoço')).toBeVisible();
  await expect(discovery.getByText('No guia · Não aceita pedidos pelo app')).toBeVisible();
  await expect(page.locator('.home-restaurant-list').getByText('Cantina do Sertão')).toHaveCount(0);
  await expect(page.locator('.home-restaurant-list').getByText('Cozinha da Praça')).toBeVisible();
  await discovery.getByRole('button', { name: 'Ver Cantina do Sertão' }).click();
  await expect(page.getByText(/Só no Guia.*não recebe pedidos/i)).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await selectKomiCity(page, 'Tabuleiro do Norte');
  await expect(page.getByRole('heading', { name: 'Seu próximo favorito' })).toHaveCount(0);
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
