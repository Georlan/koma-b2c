import { expect, test } from '@playwright/test';

test.describe('abertura mobile V2', () => {

  for (const theme of ['light', 'dark'] as const) {
    test(`revela a Home montada e devolve a interação em ${theme}`, async ({ page }) => {
      await page.addInitScript(() => {
        const sample = () => {
          const underlay = document.querySelector('[data-opening-underlay]');
          const alpha = Number(underlay?.getAttribute('opacity') ?? 1);
          if (underlay && alpha < .98) {
            const cover = document.querySelector('[data-testid="mobile-opening"]');
            const photo = document.querySelector<HTMLImageElement>('img[data-motion-layer="food"]');
            if (!document.documentElement.hasAttribute('data-qa-opening-first-reveal')) {
              const ready = document.querySelector('.local-search input') && document.getElementById('local-panel-inicio') &&
                document.querySelector('.local-campaign') && photo?.complete && photo.naturalWidth > 0;
              document.documentElement.setAttribute('data-qa-opening-first-reveal', ready ? 'ready' : 'incomplete');
              const live = document.querySelector('.komi-wordmark')?.getBoundingClientRect();
              const animated = cover?.querySelector('image[data-wordmark]')?.getBoundingClientRect();
              if (live && animated && Math.abs(live.x-animated.x)<1 && Math.abs(live.width-animated.width)<1 &&
                Math.abs(live.y+live.height/2-animated.y-animated.height/2)<1) {
                document.documentElement.setAttribute('data-qa-opening-logo-docked','yes');
              }
            }
            if (cover?.querySelector('button')) document.documentElement.setAttribute('data-qa-opening-skip-overlap','yes');
          }
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'no-preference' });
      await page.bringToFront();
      await page.goto('/app?abertura=mobile-v2', { waitUntil: 'domcontentloaded' });
      const scene = page.getByTestId('mobile-opening');
      await expect(scene).toHaveAttribute('data-opening-mode','full');
      await expect(scene.locator('image[data-character="komandinha-pixel-original"]')).toHaveAttribute('href', /^\/brand\/abertura\/(idle|look1|wave)-[0-9]+\.png$/);
      await expect(scene.locator('svg image[data-wordmark]')).toHaveAttribute('href', `/brand/komi/komi-wordmark-${theme}.png`);
      await expect(scene.getByRole('button',{name:'Pular abertura'})).toBeVisible();
      const search = page.locator('.local-search input');
      const node = await search.elementHandle();
      expect(await search.evaluate(el=>el.closest('header')?.inert)).toBe(true);
      await expect(scene).toHaveCount(0);
      await expect(page.locator('html')).toHaveAttribute('data-qa-opening-first-reveal','ready');
      await expect(page.locator('html')).toHaveAttribute('data-qa-opening-logo-docked','yes');
      await expect(page.locator('html')).not.toHaveAttribute('data-qa-opening-skip-overlap','yes');
      expect(await search.evaluate((current,initial)=>current===initial,node)).toBe(true);
      await expect(page.getByRole('heading',{name:'Restaurantes da cidade'})).toBeVisible();
      await search.fill('Hamburgueria');
      await expect(search).toHaveValue('Hamburgueria');
      await expect(page.getByTestId('mobile-opening')).toHaveCount(0);
    });
  }

  test('pulo imediato e versão curta ao reabrir a prévia', async ({page})=>{
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.bringToFront();
    await page.goto('/app?abertura=mobile-v2', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button',{name:'Pular abertura'}).click();
    await expect(page.getByTestId('mobile-opening')).toHaveCount(0);
    // Observe an intentionally short stage from its first mutation, without polling races.
    await page.addInitScript(() => {
      const observer = new MutationObserver(() => {
        const scene = document.querySelector('[data-opening-mode="quick"]');
        if (scene) { document.documentElement.dataset.testSawQuick = 'yes'; observer.disconnect(); }
      });
      observer.observe(document, { childList: true, subtree: true, attributes:true, attributeFilter:['data-opening-mode'] });
    });
    await page.reload({waitUntil:'domcontentloaded'});
    await expect(page.locator('html')).toHaveAttribute('data-test-saw-quick','yes');
    await expect(page.getByTestId('mobile-opening')).toHaveCount(0);
    await expect(page.getByRole('heading',{name:'Restaurantes da cidade'})).toBeVisible();
  });

  test('desligada por padrão, não intercepta QR/deep link e respeita redução de movimento', async ({page})=>{
    for (const url of ['/app','/app?abertura=mobile-v2&restaurant_id=demo','/app?abertura=mobile-v2#explorar','/app?abertura=mobile-v2&qr=campanha']) {
      await page.goto(url);
      await expect(page.getByTestId('mobile-opening')).toHaveCount(0);
      await expect(page.getByRole('heading',{name:'Restaurantes da cidade'})).toBeVisible();
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/app?abertura=mobile-v2');
    await expect(page.getByTestId('mobile-opening')).toHaveCount(0);
    await expect(page.getByRole('heading',{name:'Restaurantes da cidade'})).toBeVisible();
  });
});
