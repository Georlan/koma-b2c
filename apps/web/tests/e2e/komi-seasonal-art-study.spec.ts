import { expect, test } from '@playwright/test';

test('Natal em camadas é um estudo local com arte substituível, datas e cidade', async ({ page }, testInfo) => {
  test.skip(!process.env.KOMA_ALLOW_DEV_HUB || !['mobile-320', 'mobile-390'].includes(testInfo.project.name), 'somente Lab local habilitado');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dev/motion');
  const preview = page.getByTestId('campaign-manifest-preview');
  const carousel = preview.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const stage = carousel.locator('.local-campaign-stage');
  const food = stage.locator('[data-motion-layer="food"]');

  await page.getByRole('button', { name: 'Carregar Natal', exact: true }).click();
  await expect(carousel.getByRole('heading')).toHaveText('Natal à mesa');
  await expect(stage).not.toHaveAttribute('data-choreography', 'camadas-natal');
  const originalHeight = (await stage.boundingBox())!.height;
  const originalPath = await stage.locator('[data-motion-layer="backdrop"] path').getAttribute('d');

  await page.getByRole('button', { name: 'Ver Natal em camadas', exact: true }).click();
  await page.getByRole('button', { name: 'Validar e aplicar JSON' }).click();
  await expect(stage).toHaveAttribute('data-choreography', 'camadas-natal');
  await expect(carousel.getByRole('heading')).toHaveText('Em volta da mesa');
  await expect(carousel).toContainText('Demonstração');
  await expect(food).toHaveAttribute('src', /sabores-da-terra-recorte/);
  await expect(stage.locator('[data-motion-layer="backdrop"] path')).not.toHaveAttribute('d', originalPath!);
  expect((await stage.boundingBox())!.height).toBeCloseTo(originalHeight, 0);

  await page.getByRole('button', { name: 'Natal em camadas: café', exact: true }).click();
  await expect(stage).toHaveAttribute('data-choreography', 'camadas-natal');
  await expect(carousel.getByRole('heading')).toHaveText('Café de Natal');
  await expect(food).toHaveAttribute('src', /koma-campanha-cafe/);
  await page.getByLabel('Cidade simulada').selectOption('Russas');
  await expect(carousel).toHaveCount(0);
  await page.getByLabel('Cidade simulada').selectOption('Limoeiro do Norte');
  await page.getByLabel('Relógio simulado').selectOption({ label: 'Antes do início' });
  await expect(carousel).toHaveCount(0);
  await page.getByLabel('Relógio simulado').selectOption({ label: 'Após o encerramento' });
  await expect(carousel).toHaveCount(0);
  await page.getByLabel('Relógio simulado').selectOption({ label: 'Durante a vigência' });
  await expect(carousel.getByRole('heading')).toHaveText('Café de Natal');

  await page.goto('/app');
  await expect(page.locator('.local-campaign-stage[data-choreography="camadas-natal"]')).toHaveCount(0);
});
