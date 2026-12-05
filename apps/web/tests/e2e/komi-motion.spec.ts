import { expect, test } from '@playwright/test';

test('Quero Provar anima a mudança confirmada e respeita movimento reduzido', async ({ page }) => {
  await page.goto('/app');
  const row = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Marmitaria Raiz' }) }).first();
  const save = row.getByRole('button', { name: 'Salvar Marmitaria Raiz em Quero Provar' });
  await save.click();
  const saved = row.getByRole('button', { name: 'Remover Marmitaria Raiz de Quero Provar' });
  await expect(saved).toHaveAttribute('aria-pressed', 'true');
  await expect(saved.locator('[data-km-glyph="save"]')).toBeAttached();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await saved.click();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  expect(await save.locator('[data-km-glyph="remove"]').evaluate(el => el.getAnimations().length)).toBe(0);
});

test('Clube bloqueado conserva a marca estática; o acesso abre apenas a prévia', async ({ page }) => {
  await page.goto('/app');
  await page.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' }).click();
  const club = page.getByRole('dialog', { name: 'Clube KÔMI' });
  await expect(club).toContainText('Em preparação');
  const symbol = club.locator('[data-km-glyph="fold"]');
  await expect(symbol).toHaveCount(1);
  expect(await symbol.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(club).toContainText('Não é possível assinar ou resgatar');
});
