import { expect, test } from '@playwright/test';

const names = ['Início', 'Explorar', 'Registrar', 'Pedidos', 'Perfil'] as const;

for (const mode of ['light', 'dark'] as const) {
  for (const reduce of ['no-preference', 'reduce'] as const) {
    test(`dock compartilhada: ${mode}, ${reduce}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: reduce, colorScheme: mode });
      await page.addInitScript(theme => localStorage.setItem('koma-theme-pref', theme), mode);
      await page.goto('/app');
      const dock = page.getByRole('navigation', { name: 'Navegação principal do aplicativo' });
      const disc = dock.locator('[data-dock-indicator]');
      const labels = dock.locator('.komi-dock-label');
      const tab = (name: string) => dock.getByRole('tab', { name, exact: true });
      await expect(disc).toHaveCount(1);
      await expect(disc).toBeVisible();
      const ref = await disc.elementHandle();
      const getLabels = () => labels.evaluateAll(e => e.map(n => {
        const { x, y, width } = n.getBoundingClientRect();
        return [x, y, width];
      }));
      const before = await getLabels();
      const read = () => dock.evaluate(nav => {
        const dot = nav.querySelector('[data-dock-indicator]')!;
        const { x, width } = dot.getBoundingClientRect();
        const contour = nav.querySelector('[data-dock-cut]')!.getAttribute('d') ?? '';
        const cx = Number(contour.match(/27 ([\d.]+) 27C/)?.[1]);
        return { x: x + width / 2, cx };
      });
      const home = (await read()).x;
      for (const name of [...names.slice(1), 'Início']) {
        await tab(name).click();
        await expect(tab(name)).toHaveAttribute('aria-selected', 'true');
        await expect.poll(async () => {
          const { x, cx } = await read();
          const box = (await tab(name).boundingBox())!;
          return Math.max(Math.abs(x - cx), Math.abs(x - box.x - box.width / 2));
        }).toBeLessThan(1);
        expect(await getLabels()).toEqual(before);
      }
      expect(await disc.evaluate((node, first) => node === first, ref)).toBe(true);
      const endBox = (await tab('Perfil').boundingBox())!;
      const end = endBox.x + endBox.width / 2;

      // Retarget after observing an intermediate rendered position, not a wall-clock timeout.
      // A busy runner can deliver two overdue timers together before drawing the reversed frame.
      const result = await dock.evaluate(async (nav, { reduced, home, end }) => {
        const tabs = nav.querySelectorAll<HTMLButtonElement>('button[role="tab"]');
        const dot = nav.querySelector('[data-dock-indicator]')!;
        const cut = nav.querySelector('[data-dock-cut]')!;
        return await new Promise<Array<{ x: number; cx: number; width: number; height: number; overlap: boolean; phase: number }>>(resolve => {
          const frames: Array<{ x: number; cx: number; width: number; height: number; overlap: boolean; phase: number }> = [];
          const start = performance.now();
          let phase = 0;
          let reversalStart = end;
          tabs[4].click();
          const sample = () => {
            const { x, y, width, height } = dot.getBoundingClientRect();
            const center = x + width / 2;
            const overlap = Array.from(nav.querySelectorAll<HTMLElement>('.komi-dock-icon')).slice(1,4).some(icon => {
              const box = icon.getBoundingClientRect();
              const dx = Math.max(0, box.left - center, center - box.right);
              const dy = Math.max(0, box.top - (y + height / 2));
              return Math.hypot(dx, dy) < width / 2 && Number(getComputedStyle(icon).opacity) > 0;
            });
            frames.push({ overlap, x: center, cx: Number(cut.getAttribute('d')?.match(/27 ([\d.]+) 27C/)?.[1]), width, height, phase });
            if (phase === 2 && Math.abs(center - end) < 1 && frames.filter(frame => frame.phase === 2).length > 25) {
              resolve(frames);
              return;
            }
            if (phase === 0 && center >= home + (end - home) * .35 && (reduced || center < end - 2)) {
              reversalStart = center;
              phase = 1;
              tabs[0].click();
            } else if (phase === 1 && center < reversalStart - 4 && (reduced || center > home + 2)) {
              phase = 2;
              tabs[4].click();
            }
            if (performance.now() - start < 1800) requestAnimationFrame(sample);
            else resolve(frames);
          };
          requestAnimationFrame(sample);
        });
      }, { reduced: reduce === 'reduce', home, end });
      expect(result.filter(f => !(Math.abs(f.x - f.cx) < 1 && Math.abs(f.width - 46) < .01 && Math.abs(f.height - 46) < .01))).toEqual([]);
      expect(result.every(f => !f.overlap)).toBeTruthy();
      expect(result.at(-1)?.phase).toBe(2);
      expect(Math.abs(result.at(-1)!.x - end)).toBeLessThan(1);
      const middle = result.filter(f => f.x > home + 2 && f.x < end - 2);
      if (reduce === 'reduce') expect(middle).toHaveLength(0);
      else {
        expect(middle.length).toBeGreaterThan(8);
        expect(middle.some(f => f.phase === 1)).toBe(true);
        expect(middle.some(f => f.phase === 2)).toBe(true);
      }
      await expect(tab('Perfil')).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)');
      await tab('Perfil').focus();
      await page.keyboard.press('Home');
      await expect(tab('Início')).toBeFocused();
    });
  }
}

test('the first server-rendered paint uses orange KÔMI, not green', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'light' });
  try {
    const page = await context.newPage();
    await page.goto('/app');
    await expect(page.locator('.komi-shell')).toBeVisible();
    await expect(page.locator('html')).toHaveCSS('--koma-brand-reference', '#fa6e19');
    await expect(page.locator('html')).toHaveCSS('--koma-action-bg', '#ae400c');
  } finally { await context.close(); }
});
