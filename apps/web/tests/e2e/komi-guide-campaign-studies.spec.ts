import { expect, test } from '@playwright/test';

test('Guide art studies show the selected open-cut composition without changing banner height', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/dev/motion');
  const studies = page.getByRole('region', { name: 'Guia local: três direções de arte' });
  await expect(studies).toBeVisible();
  await expect(studies.locator('[data-guide-study]')).toHaveCount(3);
  await expect(studies.locator('[data-applied="true"]')).toHaveAttribute('data-guide-study', 'angular');
  const photoAndLayout = await studies.locator('.local-campaign-stage').evaluateAll(async nodes =>
    Promise.all(nodes.map(async node => {
      const card = node.getBoundingClientRect();
      const img = node.querySelector('img')!;
      await img.decode();
      const photo = img.getBoundingClientRect();
      return {
        height: card.height,
        photoFits: photo.left >= card.left && photo.top >= card.top && photo.right <= card.right + 1 && photo.bottom <= card.bottom + 1,
        shapes: Array.from(node.querySelectorAll('svg.local-campaign-plate path')).map(path => path.getAttribute('d')).join('|'),
      };
    })),
  );
  expect(new Set(photoAndLayout.map(({ shapes }) => shapes)).size).toBe(3);
  for (const variant of photoAndLayout) {
    expect(variant.photoFits).toBe(true);
    expect(variant.height).toBeCloseTo(photoAndLayout[0].height, 0);
  }
  await page.getByLabel('Reduzir movimento', { exact: true }).check();
  await expect(studies.getByRole('button', { name: 'Reproduzir entradas do Guia' })).toBeDisabled();
});
