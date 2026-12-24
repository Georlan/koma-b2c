import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.skip(process.env.KOMI_RENAISSANCE_QA!=='1','Prévia isolada de QA');

test('avatar expande um menu sobre a Home sem reflow, com atalhos reais',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/app/renaissance#home');
 const avatar=page.getByRole('button',{name:'Abrir menu do perfil',exact:true});
 await expect(avatar).toBeVisible();
 const bounds=await avatar.boundingBox();
 const search=page.getByRole('main');const homeBounds=await search.boundingBox();
 await avatar.click();
 const menu=page.getByRole('dialog',{name:'Menu do perfil'});
 await expect(menu).toBeVisible();
 await expect(page).toHaveURL(/#home$/);
 await expect(avatar).toHaveAttribute('aria-expanded','true');
 const panel=await menu.boundingBox();
 expect(panel!.x).toBeCloseTo(bounds!.x,1);
 expect(panel!.y).toBeCloseTo(bounds!.y,1);
 expect(panel!.x+panel!.width).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
 expect(await search.boundingBox()).toEqual(homeBounds);
 await expect(menu.getByRole('button',{name:'Fechar menu do perfil'})).toBeFocused();
 await page.keyboard.press('ArrowDown');
 await expect(menu.getByRole('button',{name:'Meu perfil'})).toBeFocused();
 await page.keyboard.press('ArrowDown');
 await expect(menu.getByRole('button',{name:'Editar nome e foto'})).toBeFocused();
 await page.keyboard.press('Escape');
 await expect(menu).toBeHidden();
 await expect(avatar).toBeFocused();
 await avatar.click();
 await menu.getByRole('button',{name:'Formas de pagamento'}).click();
 await expect(page).toHaveURL(/#profile\/payments$/);
 await expect(page.getByRole('heading',{name:'Formas de pagamento'})).toBeVisible();
 await page.getByRole('navigation').getByRole('button',{name:'Início'}).click();
 await avatar.click();
 await menu.getByRole('button',{name:'Meus endereços'}).click();
 await expect(page.getByRole('dialog',{name:'Sua localização'})).toBeVisible();
 await expect(page).toHaveURL(/#home$/);
 await page.keyboard.press('Escape');
 await expect(avatar).toBeFocused();
 await avatar.click();
 await menu.getByRole('button',{name:'Meus pedidos'}).click();
 await expect(page).toHaveURL(/#orders$/);
});

for(const colorScheme of ['light','dark'] as const) {
 test(`menu do perfil acessível e reversível no tema ${colorScheme}`,async({page})=>{
  await page.emulateMedia({colorScheme,reducedMotion:'reduce'});
  await page.goto('/app/renaissance#home');
  const avatar=page.getByRole('button',{name:'Abrir menu do perfil',exact:true});
  await avatar.click();
  const menu=page.getByRole('dialog',{name:'Menu do perfil'});
  await expect(menu).toBeVisible();
  const axe=await new AxeBuilder({page}).include('dialog[open]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  await menu.getByRole('button',{name:'Fechar menu do perfil'}).click();
  await expect(avatar).toBeFocused();
  await expect(menu).toBeHidden();
  await avatar.press('Enter');
  await expect(menu).toBeVisible();
  await menu.getByRole('button',{name:'Configurações'}).click();
  await expect(page).toHaveURL(/#settings$/);
 });
}

test('menu anima abertura/fechamento mantendo âncora e respeitando toque fora',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.goto('/app/renaissance#home');
 const avatar=page.getByRole('button',{name:'Abrir menu do perfil',exact:true});
 await avatar.click();
 const menu=page.getByRole('dialog',{name:'Menu do perfil'});
 const capsule=menu.locator('.ki-fluid-capsule');
 await expect(capsule).toHaveAttribute('data-phase','open');
 await expect(menu.getByRole('button',{name:'Meu perfil'})).toBeVisible();
 await page.mouse.click((await page.evaluate(()=>innerWidth))-4,(await page.evaluate(()=>innerHeight))-4);
 await expect(menu).toBeHidden();
 await expect(avatar).toBeFocused();
 await avatar.click();await expect(menu).toBeVisible();
 await menu.getByRole('button',{name:'Meu perfil'}).click();
 await expect(page).toHaveURL(/#profile$/);
 await expect(menu).toBeHidden();
});
