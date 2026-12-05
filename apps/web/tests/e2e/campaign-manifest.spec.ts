import { test, expect } from '@playwright/test';

test('Motion Lab importa, substitui, agenda, pausa e exibe a área sem campanhas', async ({ page }, testInfo) => {
  test.skip(!process.env.KOMA_ALLOW_DEV_HUB || !['mobile-320', 'mobile-390'].includes(testInfo.project.name), 'somente Lab local habilitado');
  await page.goto('/dev/motion');
  const preview = page.getByTestId('campaign-manifest-preview');
  const role = preview.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const manifesto = page.getByRole('textbox', { name: 'Manifesto JSON v1' });
  await expect(role).toHaveCount(0);
  await page.getByRole('button', { name: 'Validar e aplicar JSON' }).click();
  await expect(role.getByRole('heading')).toHaveText('Natal à mesa');
  await expect(role).toContainText('Demonstração');
  await expect(role.locator('[data-motion-layer="food"]')).toHaveAttribute('src', /sabores-da-terra-recorte/);
  await expect(role.getByRole('button', { name: 'Ver restaurantes' })).toBeVisible();
  const localImage = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 320; canvas.height = 240;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#F4B671'; context.fillRect(0, 0, 320, 240);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await page.getByLabel('Importar nova arte de teste', { exact: false }).setInputFiles({
    name: 'arte-nova-qa.png', mimeType: 'image/png', buffer: Buffer.from(localImage, 'base64'),
  });
  await expect(role.locator('[data-motion-layer="food"]')).toHaveAttribute('src', /^blob:/);
  await expect(page.getByRole('region', { name: 'Editor local · Campanhas configuráveis' }).getByRole('status')).toContainText('Nenhum arquivo foi enviado');
  await page.getByRole('button', { name: 'Substituir arte e preset de Natal' }).click();
  await expect(role.getByRole('heading')).toHaveText('Café de Natal');
  await expect(role.locator('[data-motion-layer="food"]')).toHaveAttribute('src', /koma-campanha-cafe/);
  await page.getByLabel('Tema', { exact: true }).selectOption('dark');
  await expect(preview).toHaveAttribute('data-koma-theme', 'dark');
  await page.getByLabel('Reduzir movimento').check();
  await expect(role.getByRole('heading')).toBeVisible();
  await manifesto.fill('{"schemaVersion":2,"campaigns":[]}');
  await page.getByRole('button', { name: 'Validar e aplicar JSON' }).click();
  await expect(page.getByText(/Configuração inválida/)).toBeVisible();
  await expect(role.getByRole('heading')).toHaveText('Café de Natal');
  // A missing production-style image must never hide the CTA or reserve a different layout.
  await page.getByRole('button', { name: 'Substituir arte e preset de Natal' }).click();
  const stage = role.locator('.local-campaign-stage');
  const height = (await stage.boundingBox())!.height;
  const failed = JSON.parse(await manifesto.inputValue());
  failed.campaigns[0].contentVersion += 1;
  failed.campaigns[0].layers.product.local = 'regional';
  failed.campaigns[0].title = 'Confraternizações gastronômicas da nossa cidade';
  failed.campaigns[0].description = 'Descubra os sabores especiais da cidade.';
  failed.campaigns[0].cta.label = 'Explorar restaurantes';
  await page.route('**/images/komi-descoberta-regional.webp', route => route.abort());
  await manifesto.fill(JSON.stringify(failed));
  await page.getByRole('button', { name: 'Validar e aplicar JSON' }).click();
  await expect(role.locator('[data-motion-layer="food"]')).toHaveAttribute('src', /sabores-da-terra-recorte/);
  const action = role.getByRole('button', { name: 'Explorar restaurantes' });
  await expect(action).toBeVisible();
  expect((await stage.boundingBox())!.height).toBeCloseTo(height);
  const a = (await action.boundingBox())!;
  const b = (await stage.boundingBox())!;
  expect(a.y + a.height).toBeLessThanOrEqual(b.y + b.height);
  await page.getByLabel('Cidade simulada').selectOption('Russas');
  await expect(role).toHaveCount(0);
  await page.getByLabel('Cidade simulada').selectOption('Limoeiro do Norte');
  await page.getByLabel('Relógio simulado').selectOption({ label: 'Antes do início' });
  await expect(role).toHaveCount(0);
  await page.getByLabel('Relógio simulado').selectOption({ label: 'Após o encerramento' });
  await expect(role).toHaveCount(0);
  await page.getByLabel('Relógio simulado').selectOption({ label: 'Durante a vigência' });
  await expect(role).toHaveCount(1);
  await page.getByRole('button', { name: 'Pausar campanhas aplicadas' }).click();
  await expect(role).toHaveCount(0);
  await page.getByRole('button', { name: 'Simular catálogo sem campanhas' }).click();
  await expect(preview).toHaveCSS('height', '0px');
});

test('controle discreto em área de 44px pausa e retoma a rotação pública', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-360', 'bancada de relógio em um viewport');
  await page.addInitScript(() => { document.hasFocus = () => true; });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: new Date('2026-12-05T16:00:00Z') });
  await page.goto('/app');
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const active = banner.locator('[data-page][aria-current="true"]');
  await expect(active.locator('[data-motion-layer="progress"]')).toHaveCount(1);
  const pause = banner.getByRole('button', { name: 'Pausar rotação automática' });
  const resume = banner.getByRole('button', { name: 'Retomar rotação automática' });
  const box = (await pause.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  const title = await banner.getByRole('heading').innerText();
  await pause.tap();
  await expect(resume).toBeVisible();
  await page.clock.runFor(9_000);
  await expect(banner.getByRole('heading')).toHaveText(title);
  await resume.tap();
  await expect(pause).toBeVisible();
  await page.clock.runFor(4_500);
  await expect(banner.getByRole('heading')).not.toHaveText(title);
});

test('Home real sem campanhas aproxima os restaurantes e ainda abre o cardápio', async ({ page }, testInfo) => {
  test.skip((process.env.NEXT_PUBLIC_KOMI_QA_CAMPAIGNS !== '1' && process.env.KOMI_DEV_SERVER !== '1') ||
    testInfo.project.name !== 'mobile-390', 'fixture ligada somente em dev ou build QA');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const firstRestaurant = page.getByRole('heading', { name: 'Brasa do Vale Burger' });
  await page.goto('/app');
  await expect(banner).toBeVisible();
  const before = (await firstRestaurant.boundingBox())!.y;
  await page.goto('/app?qa-sem-campanhas=1');
  await expect(banner).toHaveCount(0);
  await expect(firstRestaurant).toBeInViewport();
  expect((await firstRestaurant.boundingBox())!.y).toBeLessThan(before - 100);
  await page.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' }).click();
  await expect(page.getByText('Smash Duplo da Casa', { exact: true }).first()).toBeVisible();
});
