import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA');

const base = '/app/renaissance';
test('Home lista parceiros e não divulga lugares do antigo Guia', async ({ page }) => {
  await page.goto(base+'#home');
  const dock = page.getByRole('navigation', {name:'Navegação principal'});
  await expect(dock.getByRole('button')).toHaveText(['Início','Clube','Diário','Perfil']);
  const main = page.getByRole('main');
  await expect(main.getByRole('button',{name:/Brasa do Vale Burger/}).first()).toBeVisible();
  await expect(main.getByText('Só no Guia',{exact:true})).toHaveCount(0);
  await expect(main.getByRole('button',{name:/Ver Guia|Roteiros e coleções/})).toHaveCount(0);
  await main.getByRole('searchbox').fill('Café Aloa');
  await expect(main.getByRole('heading',{name:'Nenhum restaurante encontrado'})).toBeVisible();
  for (const retired of ['guide','map','collections','explore','store/guia-aloa']) {
    // A new document must normalize an old link, not only the in-app go action.
    await page.goto(base+'?legacy='+encodeURIComponent(retired)+'#'+retired);
    await expect(page).toHaveURL(/#home$/);
    await expect(main.getByRole('searchbox')).toBeVisible();
    await expect(main.getByText('Só no Guia',{exact:true})).toHaveCount(0);
  }
  await page.goto(base+'#store/rest-01');
  await expect(page.getByRole('heading',{name:'Brasa do Vale Burger'})).toBeVisible();
});

test('o brilho chama para o Clube sem mover o alvo e respeita movimento reduzido',async({page,hasTouch})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(base+'#home');
  const pill=page.getByRole('button',{name:'Benefícios do Clube'});
  await expect(pill).toHaveAttribute('data-attention','true');
  const animation=()=>pill.locator('.kr-club-cue-shine').evaluate(el=>getComputedStyle(el,'::before').animationName);
  await expect.poll(animation).toBe('kr-club-invite-sweep');
  const position=await pill.boundingBox();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(animation).toBe('none');
  expect(await pill.boundingBox()).toEqual(position);
  if(hasTouch) await pill.tap(); else await pill.click();
  await expect(page.getByRole('dialog',{name:'Clube KÔMI'})).toBeVisible();
  await expect(page).toHaveURL(/#home$/);
});

test('rotas retiradas não deixam atalhos mortos em Perfil, Privacidade, Cidade e restaurante',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base+'#profile');
  const main=page.getByRole('main');
  await expect(main.getByRole('button',{name:/Formas de pagamento/})).toBeVisible();
  await main.getByRole('button',{name:'Mais opções do perfil'}).click();
  const options=page.getByRole('dialog',{name:'Meu perfil'});
  await expect(options.getByRole('button',{name:/Coleções|Seguindo/})).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.goto(base+'#privacy');
  await expect(main.getByRole('button',{name:/Criadores/})).toHaveCount(0);
  await page.goto(base+'#city');
  await expect(main.getByRole('button',{name:'Indicar ou cadastrar restaurante'})).toHaveCount(0);
  await page.goto(base+'#store/rest-01');
  await expect(page.getByRole('navigation',{name:'Restaurante'}).getByRole('button',{name:'Conteúdo'})).toHaveCount(0);
  await expect(main.getByRole('button',{name:/Smash Duplo da Casa/})).toBeVisible();
  await page.goto(base+'#profile/following');
  await expect(page).toHaveURL(/#profile$/);
});
