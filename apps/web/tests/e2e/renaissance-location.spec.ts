import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA');
const home = '/app/renaissance#home';
const limoeiro = { latitude: -5.1512, longitude: -38.1054, accuracy: 25 };
const russas = { latitude: -4.943, longitude: -37.976, accuracy: 35 };
const btn = /Sua localização/;

test('endereço com apelido persiste no perfil local e o mascote abre o Clube', async ({ page }) => {
  await page.goto(home);
  const header = page.getByRole('banner');
  await expect(header.locator('.kr-brand')).toHaveCount(0);
  await header.getByRole('button', { name: btn }).click();
  const sheet = page.getByRole('dialog', { name: 'Sua localização' });
  await sheet.getByRole('button', { name: 'Adicionar endereço' }).click();
  await sheet.getByLabel('Apelido').fill('Casa');
  await sheet.getByLabel('Rua').fill('Rua Exemplo');
  await sheet.getByLabel('Número').fill('25');
  await sheet.getByRole('button', { name: 'Salvar endereço' }).click();
  await expect(header.getByRole('button', { name: /Entregar em.*Casa/ })).toBeFocused();
  await page.reload();
  await expect(header.getByRole('button', { name: /Entregar em.*Casa/ })).toBeVisible();
  await page.getByRole('button', { name: /Brasa do Vale Burger Hamburgueria/ }).click();
  await page.getByRole('button', { name: /Limonada com Hortelã/ }).click();
  await page.getByRole('button', { name: /Adicionar ·/ }).click();
  await page.getByRole('button', { name: 'Entrega' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByLabel('Endereço fictício de entrega')).toHaveValue(/^saved:/);
  await page.getByRole('button', { name: 'Início' }).click();
  const mascot = header.getByRole('button', { name: /Marmitinha, abrir Clube/ });
  await expect(mascot.locator('img[src$="entry-v2/face.png"]')).toBeVisible();
  await expect(mascot.locator('.kr-marmitinha')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await mascot.click();
  await expect(page).toHaveURL(/#club$/);
  await expect(page.getByRole('heading', { name: 'Clube KÔMI' })).toBeVisible();
});

test('GPS consentido avisa mudança sem trocar o catálogo nem apagar a sacola', async ({ page, context }) => {
  await page.clock.install();
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(limoeiro);
  await page.goto(home);
  const location = page.getByRole('button', { name: btn });
  await page.getByRole('button', { name: /Brasa do Vale Burger Hamburgueria/ }).click();
  await page.getByRole('button', { name: /Limonada com Hortelã/ }).click();
  await page.getByRole('button', { name: /Adicionar ·/ }).click();
  await page.getByRole('button', { name: 'Início' }).click();
  await location.click();
  const sheet = page.getByRole('dialog', { name: 'Sua localização' });
  await sheet.getByRole('button', { name: /Usar minha localização/ }).click();
  await expect(sheet.getByRole('button', { name: /Desativar atualização por GPS/ })).toBeVisible();
  await sheet.getByRole('button', { name: 'Fechar', exact: true }).click();
  await context.setGeolocation(russas);
  await page.clock.fastForward(31_000);
  await expect(location).toContainText('GPS: Russas');
  await expect(location).toContainText('Limoeiro do Norte');
  await expect(page.getByRole('main')).toContainText('Brasa do Vale Burger');
  await location.click();
  await sheet.getByRole('button', { name: 'Usar localização detectada' }).click();
  await sheet.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(location).toContainText('Russas');
  await expect(page.getByRole('button', { name: /^Sacola · 1/ })).toBeVisible();
  const persisted = await page.evaluate(() => JSON.stringify(localStorage));
  expect(persisted).not.toMatch(/latitude|longitude|-4\.943|-37\.976/);
});

test('GPS negado mantém a cidade e o cadastro manual disponível', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'geolocation', { value: {
    getCurrentPosition: (_: unknown, fail: (error: { code: number }) => void) => fail({ code: 1 }),
  }}));
  await page.goto(home);
  await page.getByRole('button', { name: btn }).click();
  const sheet = page.getByRole('dialog', { name: 'Sua localização' });
  await sheet.getByRole('button', { name: /Usar minha localização/ }).click();
  await expect(sheet.getByRole('status')).toContainText('A localização não foi permitida');
  await expect(sheet.getByRole('button', { name: 'Adicionar endereço' })).toBeVisible();
});
