import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia local.');

const navName='Navegação principal';

test('dock tem cinco ícones próprios, um estado ativo e o Clube continua destacado',async({page},info)=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app/renaissance?estudo-guia=1#home');
  const dock=page.getByRole('navigation',{name:navName});
  await expect(dock.getByRole('button')).toHaveCount(5);
  const buttons=[['Início','home'],['Explorar','explore'],['Clube','club'],['Diário','journal'],['Perfil','profile']] as const;
  for(const [name,id] of buttons){
    const button=dock.getByRole('button',{name,exact:true});
    await expect(button.locator(`svg[data-dock-icon="${id}"]`)).toBeVisible({timeout:4000});
    const {width,height}=(await button.boundingBox())!;
    expect(width).toBeGreaterThanOrEqual(44);
    expect(height).toBeGreaterThanOrEqual(44);
  }
  const club=dock.getByRole('button',{name:'Clube',exact:true});
  const badge=club.locator('.kr-dock-glyph');
  const seal=badge.locator('svg[data-dock-seal]');
  await expect(seal).toHaveCSS('fill','none');
  const center=await badge.evaluate(el=>{
    const token=document.createElement('i');
    token.style.background='var(--koma-r-orange)';
    el.appendChild(token);
    const result={orange:getComputedStyle(token).backgroundColor,shape:el.querySelector('svg[data-dock-seal] polygon')?.getAttribute('points'),
      top:el.getBoundingClientRect().top,navTop:el.closest('nav')!.getBoundingClientRect().top};
    token.remove();
    return result;
  });
  expect(center.shape?.split(' ').length).toBe(28);
  expect(center.top).toBeLessThan(center.navTop);

  await expect(club).not.toHaveAttribute('aria-current','page');
  if(process.env.KOMI_G_EVIDENCE) await page.screenshot({path:`${process.env.KOMI_G_EVIDENCE}/${info.project.name}-selo-inativo.png`});
  await club.press('Enter');
  await expect(page).toHaveURL(/#club$/);
  await expect(dock.locator('[aria-current=page]')).toHaveCount(1);
  await expect(club).toHaveAttribute('aria-current','page');
  await expect(seal).toHaveCSS('fill',center.orange);
  if(process.env.KOMI_G_EVIDENCE) await page.screenshot({path:`${process.env.KOMI_G_EVIDENCE}/${info.project.name}-selo-ativo.png`});
  await expect(page.getByRole('main')).toBeFocused();
  const pass=club.locator('[data-dock-part="flip"]');
  await expect(pass).toHaveCSS('animation-name','kr-dock-ticket');
  await expect.poll(()=>pass.evaluate(el=>el.getAnimations().length)).toBe(0);
  await club.press('Enter');
  await expect.poll(()=>pass.evaluate(el=>el.getAnimations().length)).toBeGreaterThan(0);
});

test('troca as cinco rotas sem animação em movimento reduzido',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance?estudo-guia=1#home');
  const dock=page.getByRole('navigation',{name:navName});
  for(const [label,hash] of [['Explorar','guide'],['Clube','club'],['Diário','journal'],['Perfil','profile'],['Início','home']]){
    const button=dock.getByRole('button',{name:label,exact:true});
    await button.click();
    await expect(page).toHaveURL(new RegExp('#'+hash+'$'));
    await expect(dock.locator('[aria-current=page]')).toHaveCount(1);
    await expect(button).toHaveAttribute('aria-current','page');
    expect(await button.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBe(0);
});

test('sacola de uma casa desfaz remoção local inclusive último item, sem pedido ou cobrança', async ({page},info) => {
  let writes=0;
  await page.route('**/api/prototype/orders/**',route=>{writes++;return route.abort();});
  await page.goto('/app/renaissance#dish/rest-01/item-04');
  await page.getByRole('button',{name:/Adicionar ·/}).click();
  await expect(page).toHaveURL(/#cart$/);
  await expect(page.getByText('Pedido para',{exact:true})).toBeVisible();
  await expect(page.getByText('Não cotado',{exact:true})).toBeVisible();
  if(process.env.KOMI_G_EVIDENCE) await page.screenshot({path:`${process.env.KOMI_G_EVIDENCE}/${info.project.name}-sacola.png`});
  const axe=await new AxeBuilder({page}).include('.kr-purchase').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(axe.violations.map(v=>[v.id,v.nodes.map(node=>node.target)])).toEqual([]);
  const remove=page.getByRole('button',{name:/^Remover /});
  await expect(remove).toHaveCount(1);
  await remove.click();
  await expect(page.getByText('Sua sacola está vazia')).toBeVisible();
  await expect(page.getByText(/1× .+ na sacola/)).toHaveCount(0);
  if(process.env.KOMI_G_EVIDENCE) await page.screenshot({path:`${process.env.KOMI_G_EVIDENCE}/${info.project.name}-desfazer.png`});
  await page.getByRole('button',{name:'Desfazer',exact:true}).click();
  await expect(page.getByText('Pedido para',{exact:true})).toBeVisible();
  await expect(remove).toHaveCount(1);
  await expect(page.getByRole('button',{name:'Desfazer',exact:true})).toHaveCount(0);
  await remove.click();
  await expect(page.getByRole('button',{name:'Desfazer',exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button',{name:'Desfazer',exact:true})).toHaveCount(0);
  expect(writes).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
});
