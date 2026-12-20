import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA.');

test('abre opções de pratos de lojas com pedidos habilitados sem criar pedido', async ({ page }) => {
  const writes: string[] = [];
  page.on('request', r => { if (r.method() !== 'GET') writes.push(r.url()); });
  await page.goto('/app/renaissance?estudo-guia=1#home');
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: 'Explorar' }).click();
  await page.getByRole('button', { name: /Ver lista do Guia/ }).click();
  await page.getByRole('button', { name: /^O que comer/ }).click();
  const dialog = page.getByRole('dialog', { name: 'O que comer?' });
  const item = dialog.getByRole('button').nth(1);
  await expect(item).toContainText(/R\$/);
  await item.click();
  await expect(page).toHaveURL(/#dish\//);
  expect(writes).toEqual([]);
});

test('Seguindo é local, persiste e não esconde links diretos nem o feed geral', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  const main = page.getByRole('main');
  const following = main.getByRole('button', { name: 'Seguindo', exact: true });
  await following.click();
  await expect(following).toHaveAttribute('aria-pressed', 'true');
  await expect(main.getByRole('heading', { name: 'Sem vídeos de quem você segue' })).toBeVisible();
  await main.getByRole('button', { name: 'Encontrar criadores' }).click();
  const author = main.getByRole('button', { name: 'Da feira à mesa' });
  await author.click();
  await main.getByRole('button', { name: 'Seguir', exact: true }).click();
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  await expect(following).toHaveAttribute('aria-pressed', 'true');
  await expect(main.getByRole('heading', { name: 'Cores do almoço' })).toBeVisible();
  await expect(main.locator('.kr-x-feed article')).toHaveCount(2);
  await page.reload();
  await expect(following).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/app/renaissance?estudo-guia=1#explore/brasa');
  await expect(main.getByRole('heading', { name: 'Duplo na chapa' })).toBeVisible();
  await expect(following).toHaveAttribute('aria-pressed', 'false');
  await page.goto('/app/renaissance?estudo-guia=1#explore');
  await expect(following).toHaveAttribute('aria-pressed', 'true');
  await main.getByRole('button', { name: 'Para você', exact: true }).click();
  await expect(main.locator('.kr-x-feed article')).toHaveCount(3);
  const axe = await new AxeBuilder({ page }).include('.kr-x').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.map(v => v.id)).toEqual([]);
});

test('Almanaque exige dois registros e baixa um PNG sem expor dados privados na tela', async ({ page }, info) => {
  await page.goto('/app/renaissance?estudo-guia=1#journal');
  const main = page.getByRole('main');
  async function open() {
    await main.getByRole('button', { name: 'Mais opções do Diário' }).click();
    await page.getByRole('button', { name: 'Meu ano à mesa' }).click();
    return page.getByRole('dialog', { name: 'Meu ano à mesa' });
  }
  await expect(await open()).toContainText('dois registros');
  await page.keyboard.press('Escape');
  for (const name of ['Lugar privado A', 'Lugar privado B']) {
    await page.goto('/app/renaissance?estudo-guia=1#register');
    await main.getByLabel('Onde você comeu?').fill(name);
    await main.getByLabel('Impressões').fill('Comentário privado');
    await main.getByRole('button', { name: 'Salvar registro' }).click();
    const show = main.getByRole('button', { name: 'Ver Diário', exact: true });
    await expect(main.getByRole('article').first().or(show)).toBeVisible();
    if (await show.isVisible()) await show.click();
  }
  const dialog = await open();
  await expect(dialog.getByText('2', { exact: true }).first()).toBeVisible();
  await expect(dialog).not.toContainText('Lugar privado');
  await expect(dialog).not.toContainText('Comentário privado');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Baixar cartão do ano' }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^komi-almanaque-\d{4}\.png$/);
  await download.saveAs(info.outputPath('cartao.png'));
  const axe = await new AxeBuilder({ page }).include('.ki-almanac').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(axe.violations.map(v => v.id)).toEqual([]);
});
