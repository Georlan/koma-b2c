import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia local com catálogo sintético');

test('Ficha só no Guia abre em Sobre, sem menu vazio, e guarda a intenção', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#store/guia-luar');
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
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  const facts=page.getByRole('group',{name:'Informações do restaurante'});
  await expect(facts).toContainText('Pedido mínimo');
  await expect(facts).toContainText('Não informado');
  await expect(facts).toContainText('Entrega');
  await expect(page.getByText('Aceita pedidos',{exact:true})).toHaveCount(0);
  const nav=page.getByRole('navigation',{name:'Restaurante'});
  await expect(nav.getByRole('button',{name:'Cardápio',exact:true})).toHaveAttribute('aria-current','page');
  await expect(page.getByRole('button',{name:'Ver cardápio',exact:true})).toHaveCount(0);
  const menu = page.getByRole('region', { name: 'Cardápio' });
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
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-04');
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
    await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', colorScheme);
    const action = page.getByRole('navigation',{name:'Restaurante'}).getByRole('button', { name: 'Cardápio', exact: true });
    await expect(action).toBeInViewport();
    const size = await action.boundingBox();
    expect(size?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
});


test('dois itens são adicionados pelo corpo do card sem abandonar o menu', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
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

test('mais e menos conservam a configuração e o corpo edita os adicionais', async ({ page }) => {
  const r=page.getByRole('region',{name:'Cardápio'});
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  const qtyDrink=r.getByRole('group',{name:'Quantidade de Limonada com Hortelã'});
  await qtyDrink.getByRole('button',{name:'Aumentar quantidade'}).click();
  await expect(qtyDrink.locator('strong')).toHaveText('1');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await qtyDrink.getByRole('button',{name:'Aumentar quantidade'}).click();
  await expect(qtyDrink.locator('strong')).toHaveText('2');
  await qtyDrink.getByRole('button',{name:'Diminuir quantidade'}).click();
  await expect(qtyDrink.locator('strong')).toHaveText('1');
  const qtyBurger=r.getByRole('group',{name:'Quantidade de Smash Duplo da Casa'});
  await qtyBurger.getByRole('button',{name:'Escolher versão para adicionar'}).click();
  const modal=page.getByRole('dialog',{name:'Smash Duplo da Casa'});
  await expect(modal.getByRole('button',{name:'Escolha as opções'})).toBeDisabled();
  await modal.getByLabel(/Triplo 270g/).check();
  await modal.getByRole('button',{name:/Adicionar/}).click();
  await qtyBurger.getByRole('button',{name:'Aumentar quantidade'}).click();
  await expect(qtyBurger.locator('strong')).toHaveText('2');
  await r.getByRole('button',{name:/Smash Duplo da Casa/}).click();
  await expect(modal.getByLabel(/Triplo 270g/)).toBeChecked();
  await modal.getByLabel(/Bacon crocante/).check();
  await modal.getByRole('button',{name:/Salvar/}).click();
  await expect(qtyBurger.locator('strong')).toHaveText('2');
  await page.getByRole('button',{name:/Ver sacola ·/}).click();
  const configured=page.locator('.kr-cart-line').filter({hasText:'Smash Duplo da Casa'});
  await expect(configured).toHaveCount(1);
  await expect(configured).toContainText('Triplo 270g');
  await expect(configured).toContainText('Bacon crocante');
  await expect(configured.locator('.kr-step strong')).toHaveText('2');
  await expect(configured).toContainText(/86,00/);
});

test('duas versões do mesmo prato exigem escolher qual vai mudar', async ({page})=>{
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  const body=page.getByRole('region',{name:'Cardápio'}).getByRole('button',{name:/Smash Duplo da Casa/});
  const modal=page.getByRole('dialog',{name:'Smash Duplo da Casa'});
  await body.click();
  await modal.getByLabel(/Triplo 270g/).check();
  await modal.getByRole('button',{name:/Adicionar ·/}).click();
  await expect(modal).toHaveCount(0);
  await body.click();
  await modal.getByRole('button',{name:'Adicionar outra versão'}).click();
  await modal.getByLabel(/Duplo 180g/).check();
  await modal.getByRole('button',{name:/Adicionar ·/}).click();
  await expect(modal).toHaveCount(0);
  const group=page.getByRole('group',{name:'Quantidade de Smash Duplo da Casa'});
  await expect(group.locator('strong')).toHaveText('2');
  await group.getByRole('button',{name:'Diminuir quantidade'}).click();
  await expect(modal.getByText('Qual versão você quer mudar?')).toBeVisible();
  await modal.getByRole('button',{name:'Remover Triplo 270g',exact:true}).click();
  await modal.getByRole('button',{name:'Fechar'}).click();
  await expect(modal).toHaveCount(0);
  await expect(group.locator('strong')).toHaveText('1');
  await body.click();
  await expect(modal.getByLabel(/Duplo 180g/)).toBeChecked();
  await expect(modal.getByLabel(/Triplo 270g/)).not.toBeChecked();
});

test('foto, texto e quantidade ocupam três colunas sem roubar o toque do card', async ({page})=>{
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  const row=page.locator('.kr-menu-row').filter({hasText:'Limonada com Hortelã'});
  const body=row.getByRole('button',{name:/Limonada com Hortelã/});
  const plus=row.getByRole('button',{name:'Aumentar quantidade'});
  const check=async()=>{
    const art=await row.locator('.kr-menuitem-art').boundingBox();
    const text=await row.locator('.kr-menuitem-copy').boundingBox();
    const button=await plus.boundingBox();
    const box=await body.boundingBox();
    expect(art!.x+art!.width).toBeLessThan(text!.x);
    expect(box!.x+box!.width).toBeLessThan(button!.x);
    expect(button!.y).toBeLessThan(text!.y+text!.height);
    expect(button!.y+button!.height).toBeGreaterThan(text!.y);
    expect(Math.min(button!.width,button!.height)).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  };
  await check();
  await plus.click();
  await expect(row.locator('.kr-menu-quantity strong')).toHaveText('1');
  await check();
  await body.click();
  await expect(page.getByRole('dialog',{name:'Limonada com Hortelã'})).toBeVisible();
});

test('pendências indicam e focam a próxima escolha obrigatória sem pintar opcionais de alerta', async ({page})=>{
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-02');
  await page.getByRole('button',{name:/Marmita M Frango/}).click();
  const sheet=page.getByRole('dialog',{name:/Marmita M Frango/});
  await expect(sheet.locator('.kr-choice-status[data-state=pending]')).toHaveCount(2);
  const next=sheet.getByRole('button',{name:/Falta escolher/});
  await expect(next).toContainText('tamanho');
  await next.click();
  const size=sheet.locator('input[name=size]').first();
  await expect(size).toBeFocused();
  await size.check();
  await expect(next).not.toContainText('tamanho');
  await expect(sheet.locator('.kr-choice-status[data-state=done]')).toHaveCount(1);
  await next.click();
  const side=sheet.locator('input[name=side]').first();
  await expect(side).toBeFocused();
  await side.check();
  await expect(next).toHaveCount(0);
  await expect(sheet.locator('.kr-choice-status[data-state=done]')).toHaveCount(2);
  await expect(sheet.getByRole('button',{name:/Adicionar ·/})).toBeEnabled();
  await page.keyboard.press('Escape');
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  await page.getByRole('button',{name:/Smash Duplo da Casa/}).click();
  const burger=page.getByRole('dialog',{name:'Smash Duplo da Casa'});
  await expect(burger.locator('.kr-choice-status[data-state=optional]')).toHaveText('Opcional');
  await expect(burger.locator('.kr-choice-status[data-state=pending]')).toHaveCount(1);
});


test('marcador na capa pula só o ícone e continua acessível no movimento reduzido', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  const cover=page.locator('.kr-store-hero');
  const save=cover.getByRole('button',{name:/Salvar Brasa do Vale Burger em Quero Provar/});
  await expect(save).toBeVisible();
  await expect(save.locator('svg')).toHaveCSS('animation-name','kr-cover-bookmark-hop');
  const before=await save.boundingBox();
  expect(Math.min(before!.width,before!.height)).toBeGreaterThanOrEqual(44);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(save.locator('svg')).toHaveCSS('animation-name','none');
  expect(await save.boundingBox()).toEqual(before);
  await save.press('Enter');
  await expect(cover.getByRole('button',{name:/Remover Brasa do Vale Burger em Quero Provar/})).toHaveAttribute('aria-pressed','true');
  await page.reload();
  await expect(cover.getByRole('button',{name:/Remover Brasa do Vale Burger em Quero Provar/})).toHaveAttribute('aria-pressed','true');
});


test('topo alinha condições e localização e mantém o mapa como ação explícita', async ({page})=>{
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  const facts=page.getByRole('group',{name:'Informações do restaurante'});
  const location=facts.getByRole('button',{name:/Localização.*Centro.*Limoeiro do Norte/});
  await expect(location).toBeVisible();
  expect(await location.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  expect(await facts.evaluate(el=>{
    const values=[...el.querySelectorAll('dt')].map(v=>v.getBoundingClientRect().top);
    return values.length===2&&Math.abs(values[0]-values[1])<=1&&el.scrollWidth<=el.clientWidth+1;
  })).toBe(true);
  await location.click();
  await expect(page).toHaveURL(/#map\/all\/rest-01$/);
  await page.goBack();
  await expect(facts).toBeVisible();
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-04');
  await expect(page.getByText('Fechado agora',{exact:true})).toBeVisible();
  await expect(facts.getByText('Pedido mínimo',{exact:true})).toHaveCount(0);
  await page.goto('/app/renaissance?estudo-guia=1#store/guia-luar');
  await expect(page.getByText('Só no Guia',{exact:true})).toBeVisible();
  await expect(facts.getByRole('link')).toHaveCount(0);
  await expect(facts.getByRole('button')).toHaveCount(0);
});

test('estrelas crescem até a fração real junto do nome e respeitam movimento reduzido', async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  const heading=page.getByRole('heading',{name:'Brasa do Vale Burger',exact:true});
  const rating=heading.getByRole('img',{name:'4,9 de 5, 42 avaliações'});
  await expect(rating).toBeVisible();
  await expect(rating.locator('.kr-rating-star')).toHaveCount(5);
  const last=rating.locator('.kr-rating-ink').last();
  await expect(last).toHaveCSS('animation-name','kr-rating-fill');
  await expect(last).toHaveCSS('clip-path','inset(0px 10% 0px 0px)');
  const label=await rating.boundingBox();
  const tail=await heading.locator('.kr-title-tail').boundingBox();
  expect(label!.y).toBeLessThan(tail!.y+tail!.height);
  if(page.viewportSize()?.width===390)expect(await heading.evaluate(el=>el.clientHeight/parseFloat(getComputedStyle(el).lineHeight))).toBeLessThan(1.2);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(last).toHaveCSS('animation-name','none');
  await expect(last).toHaveCSS('clip-path','inset(0px 10% 0px 0px)');
  await page.goto('/app/renaissance?estudo-guia=1#store/guia-luar');
  await expect(page.locator('.kr-title-rating')).toHaveCount(0);
});
