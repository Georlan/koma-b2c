import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia QA isolada, sem pagamento real');

test('Renaissance padrão reúne as quatro abas, Clube, avatar e carteira estritamente fictícia', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app/renaissance#home');
  const nav = page.getByRole('navigation', { name: 'Navegação principal' });
  await expect(nav.getByRole('button')).toHaveCount(4);
  await expect(nav.getByRole('button', { name: /Explorar|Guia/ })).toHaveCount(0);
  for (const name of ['Início', 'Clube', 'Diário', 'Perfil']) {
    await expect(nav.getByRole('button', { name, exact: true })).toBeVisible();
  }
  await nav.getByRole('button', { name: 'Clube', exact: true }).click();
  await expect(nav.getByRole('button', { name: 'Clube', exact: true })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('button', { name: 'Diário', exact: true }).click();
  await expect(page).toHaveURL(/#journal$/);
  await nav.getByRole('button', { name: 'Início', exact: true }).click();
  await page.getByRole('button', { name: 'Abrir menu do perfil' }).click();
  await page.getByRole('dialog', { name: 'Menu do perfil' }).getByRole('button', { name: 'Formas de pagamento' }).click();
  await expect(page).toHaveURL(/#profile\/payments$/);
  await page.getByRole('button', { name: 'Adicionar cartão de teste' }).click();
  const dialog = page.getByRole('dialog', { name: 'Adicionar cartão de teste' });
  await expect(dialog.getByText(/Somente dados fictícios. Nenhuma cobrança/i)).toBeVisible();
  await dialog.getByRole('button', { name: 'Preencher exemplo Visa' }).click();
  await dialog.getByRole('button', { name: 'Salvar cartão de teste' }).click();
  await expect(page.getByText('Visa de teste •••• 4242')).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('komi-renaissance:v1:guest') || '{}').demoPaymentCards)).toEqual(['visa-demo']);
  await expect(nav.getByRole('button', { name: 'Perfil', exact: true })).toHaveAttribute('aria-current', 'page');
});
