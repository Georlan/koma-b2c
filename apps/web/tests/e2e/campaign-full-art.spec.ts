import { test, expect } from '@playwright/test';

test('arte inteira preserva altura, descrição, contraste e CTA na régua existente', async ({ page }, testInfo) => {
  test.skip(!process.env.KOMA_ALLOW_DEV_HUB || !testInfo.project.name.startsWith('mobile-'), 'bancada explícita em 320/360/390/430');
  await page.goto('/dev/motion');
  const lab = page.getByRole('region', { name: 'Editor local · Campanhas configuráveis' });
  const campaign = lab.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const stage = campaign.locator('.local-campaign-stage');
  const preview = lab.getByTestId('campaign-manifest-preview');
  await page.getByLabel('Largura', { exact: false }).first().selectOption(testInfo.project.name.replace('mobile-', ''));
  await lab.getByRole('button', { name: 'Carregar Natal' }).click();
  await expect(campaign.locator('[data-motion-layer="backdrop"] path')).toHaveAttribute('fill-opacity', '0.12');
  const baseline = (await stage.boundingBox())!;
  await lab.getByRole('button', { name: 'Carregar arte inteira' }).click();
  const button = campaign.getByRole('button', { name: 'Ver restaurantes' });
  const art = campaign.getByTestId('campaign-full-art-image');
  await expect(art).toHaveAttribute('src', /arte-inteira-demo/);
  await expect(art).toHaveCSS('object-fit', 'contain');
  await expect(campaign.getByRole('heading', { name: /Feira de sabores.*Arte demonstrativa/ })).toHaveCount(1);
  await expect(campaign.locator('[data-motion-layer]')).toHaveCount(0);
  await expect(campaign.getByText('Demonstração')).toBeVisible();
  for (const theme of ['light', 'dark']) {
    await page.getByLabel('Tema', { exact: true }).selectOption(theme);
    await expect(preview).toHaveAttribute('data-koma-theme', theme);
    expect((await stage.boundingBox())!.height).toBeCloseTo(baseline.height);
    const cta = (await button.boundingBox())!;
    const image = (await art.boundingBox())!;
    expect(cta.y).toBeGreaterThanOrEqual(image.y + image.height - 1);
    expect(cta.height).toBeGreaterThanOrEqual(44);
    const contrast = await button.evaluate(button => {
      const luminance = (rgb: string) => {
        const [r, g, b] = (rgb.match(/\d+/g) ?? []).slice(0, 3).map(n => Number(n) / 255).map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
        return .2126 * r + .7152 * g + .0722 * b;
      };
      const a = luminance(getComputedStyle(button).color);
      const b = luminance(getComputedStyle(button, '::before').backgroundColor);
      return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    });
    expect(contrast).toBeGreaterThan(4.5);
  }
  await button.click();
  await expect(lab.getByRole('status')).toContainText('Destino validado: Guia');
  await lab.getByLabel('Relógio simulado').selectOption({ label: 'Após o encerramento' });
  await expect(preview).toHaveCSS('height', '0px');
});

test('duração da arte inteira vem do manifesto e transição continua no carrossel único', async ({ page }, testInfo) => {
  test.skip(!process.env.KOMA_ALLOW_DEV_HUB || testInfo.project.name !== 'mobile-390', 'teste temporal em bancada');
  await page.addInitScript(() => { document.hasFocus = () => true; });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: new Date('2026-12-25T12:00:00-03:00') });
  await page.goto('/dev/motion');
  const lab = page.getByRole('region', { name: 'Editor local · Campanhas configuráveis' });
  const input = lab.getByLabel('Manifesto JSON v1');
  const campaign = lab.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  await lab.getByRole('button', { name: 'Carregar Natal' }).click();
  const [natal] = JSON.parse(await input.inputValue()).campaigns;
  await lab.getByRole('button', { name: 'Carregar arte inteira' }).click();
  const [full] = JSON.parse(await input.inputValue()).campaigns;
  await input.fill(JSON.stringify({ schemaVersion: 1, campaigns: [{ ...full, holdMs: 5500, position: 0 }, { ...natal, position: 1 }] }));
  await lab.getByRole('button', { name: 'Validar e aplicar JSON' }).click();
  await campaign.scrollIntoViewIfNeeded();
  const progress = campaign.locator('[data-motion-layer="progress"]');
  await expect.poll(() => progress.evaluate(element => element.getAnimations()[0]?.effect?.getTiming().duration)).toBe(5500);
  await page.clock.runFor(4000);
  await expect(campaign.getByTestId('campaign-full-art-image')).toBeVisible();
  await page.clock.runFor(1700);
  await expect(campaign.getByRole('heading', { name: 'Natal à mesa' })).toBeVisible();
});
