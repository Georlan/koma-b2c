import { expect, test } from '@playwright/test';
import { selectKomiCity } from './support/komi-city';

test('cidade sem catálogo: mascote, navegação e registro somente com resposta do backend', async ({ page }, testInfo) => {
  await page.emulateMedia({ colorScheme: testInfo.project.name === 'mobile-390' ? 'dark' : 'light', reducedMotion: 'no-preference' });
  let outcome: 503 | 201 = 503, calls = 0;
  await page.route('**/api/campaigns/leads', async route => {
    calls++;
    expect(route.request().postDataJSON()).toMatchObject({
      city: 'Tabuleiro do Norte', lead_type: 'consumer', consent_marketing: true,
      name_or_business: 'Pessoa QA', contact: 'qa@example.invalid',
    });
    await route.fulfill({ status: outcome, json: outcome === 503 ? { detail: 'QA offline' } : { id: 1, deduplicated: false } });
  });
  await page.goto('/app');
  await selectKomiCity(page, 'Tabuleiro do Norte');
  const empty = page.getByRole('region', { name: 'Ainda não chegamos a Tabuleiro do Norte' });
  const stamp = empty.locator('.komi-city-postmark');
  await expect(stamp.locator('img')).toHaveCount(2);
  await expect(stamp.locator('img').first()).toHaveAttribute('src', '/brand/entry-v2/face.png');
  await expect(stamp.locator('img').last()).toHaveAttribute('src', '/brand/entry-v2/smoke.png');
  await expect.poll(() => stamp.locator('img').evaluateAll(images => images.every(img => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await expect(stamp.locator('img').first()).toHaveCSS('animation-name', 'komi-city-peek');
  await expect(stamp.locator('img').last()).toHaveCSS('animation-iteration-count', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(stamp.locator('img').first()).toHaveCSS('animation-name', 'none');
  await expect.poll(() => stamp.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(page.getByRole('group', { name: 'Filtros de restaurantes' })).toHaveCount(0);
  await expect(page.locator('.komi-discovery-items')).toHaveCount(0);
  await empty.getByRole('button', { name: 'Quero o KÔMI na minha cidade' }).click();
  const sheet = page.getByRole('dialog', { name: 'Registrar interesse na cidade' });
  await expect(sheet).toContainText('Tabuleiro do Norte');
  await sheet.getByLabel('Seu nome').fill('Pessoa QA');
  await sheet.getByLabel('E-mail ou WhatsApp').fill('qa@example.invalid');
  await sheet.getByRole('button', { name: 'Registrar interesse' }).click();
  expect(calls).toBe(0);
  await sheet.getByRole('checkbox').check();
  await sheet.getByRole('button', { name: 'Registrar interesse' }).click();
  await expect(sheet.getByRole('status')).toContainText('Não foi possível confirmar');
  await expect(sheet.getByRole('button', { name: 'Registrar interesse' })).toBeEnabled();
  outcome = 201;
  await sheet.getByRole('button', { name: 'Registrar interesse' }).click();
  await expect(sheet.getByRole('status')).toContainText(/interesse (foi registrado|registrado somente)/i);
  expect(calls).toBe(2);
  await expect(sheet.getByRole('button', { name: 'Fechar' })).toBeFocused();
  await sheet.getByRole('button', { name: 'Fechar' }).click();
  await expect(empty.getByRole('button')).toBeFocused();
});
