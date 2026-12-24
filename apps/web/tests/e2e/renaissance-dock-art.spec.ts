import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia local.');

const navName='Navegação principal';

test('dock tem cinco ícones próprios, um estado ativo e o Clube continua destacado',async({page})=>{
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
  const sealColor=await badge.evaluate(node=>getComputedStyle(node,'::before').backgroundColor);
  const center=await badge.evaluate(el=>{
    const token=document.createElement('i');
    token.style.background='var(--koma-r-orange)';
    el.appendChild(token);
    const result={orange:getComputedStyle(token).backgroundColor,shape:getComputedStyle(el,'::before').clipPath,
      top:el.getBoundingClientRect().top,navTop:el.closest('nav')!.getBoundingClientRect().top};
    token.remove();
    return result;
  });
  expect(sealColor).toBe(center.orange);
  expect(center.shape).toContain('polygon(');
  expect(center.top).toBeLessThan(center.navTop);

  await expect(club).not.toHaveAttribute('aria-current','page');
  await club.press('Enter');
  await expect(page).toHaveURL(/#club$/);
  await expect(dock.locator('[aria-current=page]')).toHaveCount(1);
  await expect(club).toHaveAttribute('aria-current','page');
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
