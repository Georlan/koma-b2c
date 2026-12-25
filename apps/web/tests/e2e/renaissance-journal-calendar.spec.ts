import { expect, test } from '@playwright/test';
test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia local Renaissance.');

test('Diário folheia apenas meses registrados, filtra dias e mantém busca global', async ({ page }) => {
  for (const [date, dish] of [['2025-01-13', 'Pão da memória'], ['2025-03-04', 'Caju da viagem']]) {
    await page.goto('/app/renaissance#register');
    const main = page.getByRole('main');
    await main.getByLabel('Onde você comeu?').fill('Café de teste');
    await main.getByLabel('Prato ou bebida').fill(dish);
    await main.locator('input[type=date]').fill(date);
    await main.getByRole('button', {name:'Salvar registro'}).click();
    const view=main.getByRole('button', {name:'Ver Diário',exact:true});
    await expect(view.or(main.getByRole('heading',{name:'Diário',exact:true}))).toBeVisible();
    if(await view.isVisible()) await view.click();
  }
  const main = page.getByRole('main');
  await expect(main.getByRole('button',{name:/4 de março de 2025.*1 registro/})).toBeVisible();
  await expect(main.getByRole('article')).toContainText('Caju da viagem');
  await main.getByRole('button',{name:'Mês anterior com registros'}).click();
  await main.getByRole('button',{name:'Ver calendário',exact:true}).click();
  await main.getByRole('button',{name:/13 de janeiro de 2025.*1 registro/}).click();
  await expect(main.getByRole('article')).toContainText('Pão da memória');
  await main.getByRole('searchbox',{name:'Buscar no Diário'}).fill('caju');
  await expect(main.getByRole('article')).toContainText('Caju da viagem');
  await expect(page.getByRole('navigation',{name:'Navegação principal'}).getByRole('button',{name:'Diário',exact:true})).toHaveAttribute('aria-current','page');
});

test('Diário sem registro não exibe calendário artificial', async ({ page }) => {
  await page.goto('/app/renaissance#journal');
  await expect(page.getByRole('heading',{name:'Primeira página'})).toBeVisible();
  await expect(page.getByRole('region',{name:'Calendário de registros'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Registrar no Diário'})).toBeVisible();
});
