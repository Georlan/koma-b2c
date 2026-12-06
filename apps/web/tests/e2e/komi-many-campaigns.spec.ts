import { expect, test } from '@playwright/test';

test('prévia local mantém seis campanhas acessíveis sem vazar para a Home padrão', async ({ page }) => {
  test.skip(process.env.PLAYWRIGHT_KOMI_MANY_CAMPAIGNS !== '1', 'Requer servidor dev com prévia local habilitada.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app?qa-campanhas=varias');
  const group = page.getByRole('group', { name: 'Escolher campanha' });
  const controls = group.getByRole('button');
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  await expect(controls).toHaveCount(6);
  await expect(banner.getByRole('button', { name: /Pausar|Retomar rotação/ })).toHaveCount(0);
  const geometry = await controls.evaluateAll(buttons => buttons.map(button => {
    const { width, height, left, right } = button.getBoundingClientRect();
    return width >= 44 && height >= 44 && left >= 0 && right <= window.innerWidth;
  }));
  expect(geometry.every(Boolean)).toBe(true);
  for (const title of ['Restaurantes em destaque', 'Hambúrguer da semana', 'Hora do almoço', 'Hora do café', 'Feira de sabores', 'Natal à mesa']) {
    const control = group.getByRole('button', { name: new RegExp(title) });
    await control.click();
    await expect(control).toHaveAttribute('aria-current', 'true');
    await expect(banner.getByRole('heading', { name: title, exact: true })).toBeAttached();
    await expect(banner).toContainText(/Demonstração|Promoção local · Exemplo/);
  }
  await controls.last().focus();
  await page.keyboard.press('ArrowRight');
  await expect(controls.first()).toHaveAttribute('aria-current', 'true');
  await page.goto('/app');
  await expect(page.getByRole('button', { name: /6 de 6: Natal à mesa/ })).toHaveCount(0);
});
