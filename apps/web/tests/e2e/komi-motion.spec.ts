import { expect, test } from '@playwright/test';

test('Quero Provar só anima mudanças confirmadas, sem animar hidratação, erro ou redução de movimento', async ({ page }) => {
  await page.addInitScript(() => {
    type Probe = Window & { __symbolRuns?: string[]; __rejectSave?: boolean };
    const probe = window as Probe;
    probe.__symbolRuns = [];
    localStorage.setItem('komi-home-saved-v1', JSON.stringify(['rest-01', 'rest-02']));
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'komi-home-saved-v1' && probe.__rejectSave) throw new DOMException('QA sem armazenamento');
      write.call(this, key, value);
    };
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const symbol = this.closest<SVGSVGElement>('[data-komi-symbol]')?.dataset.komiSymbol;
      if (symbol === 'guardar' || symbol === 'desmarcar') probe.__symbolRuns?.push(symbol);
      return animate.apply(this, args);
    };
  });
  const runs = () => page.evaluate(() => (window as Window & { __symbolRuns?: string[] }).__symbolRuns ?? []);
  const reject = (value: boolean) => page.evaluate(value => { (window as Window & { __rejectSave?: boolean }).__rejectSave = value; }, value);
  await page.goto('/app');
  const row = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Marmitaria Raiz' }) }).first();
  const save = row.getByRole('button', { name: 'Salvar Marmitaria Raiz em Quero Provar' });
  const saved = row.getByRole('button', { name: 'Remover Marmitaria Raiz de Quero Provar' });
  await expect(saved).toBeVisible();
  expect(await saved.evaluate(el => { const { width, height } = el.getBoundingClientRect(); return Math.min(width, height); })).toBeGreaterThanOrEqual(44);
  await expect(saved.locator('.home-list-save-mark')).toHaveCSS('width', '30px');
  expect(await runs()).toEqual([]);

  await reject(true);
  await saved.click();
  await expect(saved).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Não foi possível atualizar Quero Provar. Tente novamente.')).toBeVisible();
  expect(await runs()).toEqual([]);

  await reject(false);
  await saved.click();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(runs).toEqual(['desmarcar', 'desmarcar']);
  await reject(true);
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  expect(await runs()).toEqual(['desmarcar', 'desmarcar']);

  await reject(false);
  await save.click();
  await expect(saved).toHaveAttribute('aria-pressed', 'true');
  await expect(saved.locator('[data-komi-symbol="guardar"]')).toBeAttached();
  await expect.poll(runs).toEqual(['desmarcar', 'desmarcar', 'guardar', 'guardar', 'guardar']);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await saved.click();
  await expect(save).toHaveAttribute('aria-pressed', 'false');
  expect(await runs()).toHaveLength(5);
});

test('Clube bloqueado conserva a marca estática; o acesso abre apenas a prévia', async ({ page }) => {
  await page.goto('/app');
  const action = page.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' });
  await action.scrollIntoViewIfNeeded();
  const stripMark = page.locator('.komi-club-home [data-komi-symbol="servir-pouso"]');
  await expect(stripMark).toBeVisible();
  expect(await stripMark.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await action.click();
  const club = page.getByRole('dialog', { name: 'Clube KÔMI' });
  await expect(club).toContainText('Em preparação');
  const symbol = club.locator('[data-komi-symbol="servir-pouso"]');
  await expect(symbol).toHaveCount(1);
  expect(await symbol.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
  await expect(club).toContainText('Não é possível assinar ou resgatar');
});
