import { test, expect } from '@playwright/test';

test.describe('KÔMA Local — Visual Regression', () => {
  test('consumer home light and dark match approved baseline', async ({ page }, testInfo) => {
    // Run baseline visual snapshot on representative viewports (mobile-360, mobile-390, desktop-1366)
    test.skip(!['mobile-360', 'mobile-390', 'desktop-1366'].includes(testInfo.project.name));

    await page.goto('/app');
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveScreenshot('app-home-light.png', {
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
    });

    await page.getByRole('tab', { name: /Perfil/i }).click();
    await page.locator('button:has-text("Escuro")').click();
    await page.getByRole('tab', { name: /Início/i }).click();
    await expect(page).toHaveScreenshot('app-home-dark.png', {
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
    });
  });
});
