import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia local com catálogo sintético');

test('Ficha só no Guia abre em Sobre, sem menu vazio, e guarda a intenção', async ({ page }) => {
  await page.goto('/app/renaissance#store/guia-luar');
  await expect(page.getByRole('heading', { name: 'Luar Pizzaria' })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Restaurante' });
  await expect(nav.getByRole('button', { name: 'Sobre' })).toHaveAttribute('aria-current', 'page');
  await expect(nav.getByRole('button', { name: 'Cardápio' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Adicionar|Ver sacola/ })).toHaveCount(0);
  const save = page.getByRole('button', { name: 'Salvar Luar Pizzaria em Quero Provar' });
  await save.click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Remover Luar Pizzaria em Quero Provar' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('Ficha aberta destaca o cardápio e retorna do prato mantendo a ficha', async ({ page }) => {
  await page.goto('/app/renaissance#store/rest-01');
  await expect(page.getByText('Aceita pedidos', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Ver cardápio', exact: true }).click();
  const menu = page.getByRole('region', { name: 'Cardápio' });
  await expect(menu).toBeFocused();
  const item = menu.locator('.kr-menuitem').first();
  await item.click();
  const sheet = page.getByRole('dialog', { name: 'Smash Duplo da Casa' });
  await expect(sheet).toBeVisible();
  await expect(page).toHaveURL(/#store\/rest-01$/);
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(item).toBeFocused();
  await expect(menu).toBeVisible();
});

test('Ficha fechada permite consultar, mas não adicionar um prato', async ({ page }) => {
  await page.goto('/app/renaissance#store/rest-04');
  await expect(page.getByText('Fechado agora', { exact: true })).toBeVisible();
  const menu = page.getByRole('region', { name: 'Cardápio' });
  await expect(menu).toContainText('Você ainda pode consultar o cardápio.');
  await menu.locator('.kr-menuitem').first().click();
  await expect(page.getByText('Pedidos indisponíveis neste restaurante.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Adicionar/ })).toHaveCount(0);
});

test('Ficha mantém os controles utilizáveis nos temas claro e escuro', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app/renaissance#store/rest-01');
    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', colorScheme);
    const action = page.getByRole('button', { name: 'Ver cardápio', exact: true });
    await expect(action).toBeInViewport();
    const size = await action.boundingBox();
    expect(size?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
});


test('dois itens são adicionados pelo corpo do card sem abandonar o menu', async ({ page }) => {
  await page.goto('/app/renaissance#store/rest-01');
  const menu = page.getByRole('region', { name: 'Cardápio' });
  const drink=menu.getByRole('button',{name:/Limonada com Hortelã/});
  await drink.click();
  const drinkSheet=page.getByRole('dialog',{name:'Limonada com Hortelã'});
  await expect(drinkSheet).toBeVisible();
  const addDrink=drinkSheet.getByRole('button',{name:/Adicionar/});
  expect(await addDrink.evaluate(el=>{
    const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return el.contains(hit);
  })).toBe(true);
  await addDrink.click();
  await expect(drinkSheet).toHaveCount(0);
  await expect(drink).toBeFocused();
  await expect(page).toHaveURL(/#store\/rest-01$/);
  await menu.getByRole('button',{name:/Smash Duplo da Casa/}).click();
  const burger=page.getByRole('dialog',{name:'Smash Duplo da Casa'});
  await expect(burger.getByRole('button',{name:'Escolha as opções'})).toBeDisabled();
  await burger.getByLabel(/Triplo 270g/).check();
  await burger.getByRole('button',{name:/Adicionar/}).click();
  await page.getByRole('button',{name:/Ver sacola ·/}).click();
  await expect(page).toHaveURL(/#cart$/);
  await expect(page.getByRole('main')).toContainText('Limonada com Hortelã');
  await expect(page.getByRole('main')).toContainText('Smash Duplo da Casa');
});
