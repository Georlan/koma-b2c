import { test, expect } from '@playwright/test';

test.describe('KÔMA Local — Visual Regression', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`consumer home matches the ${colorScheme} baseline`, async ({ page }) => {
      // Before opening hours: the core screenshot remains independent of wall clock.
      await page.clock.setFixedTime(new Date('2026-12-04T07:00:00Z'));
      await page.emulateMedia({ colorScheme });
      await page.goto('/app');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('html')).toHaveAttribute('data-koma-theme', colorScheme);

      await expect(page).toHaveScreenshot(`app-home-${colorScheme}.png`, {
        maxDiffPixelRatio: 0.02,
        animations: 'disabled',
      });
    });
  }
});
