import { test, expect } from '@playwright/test';
test.skip(process.env.KOMI_RENAISSANCE_QA !== '1','Prévia isolada de QA');

test('Home de parceiros: zero honesto recolhe a campanha, indica alternativas e mantém filtros reversíveis', async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce',colorScheme:'dark'});
  await page.goto('/app/renaissance#home');
  const main=page.getByRole('main');
  const search=main.getByRole('searchbox');
  const cuisines=main.getByRole('group',{name:'Tipos de cozinha'});
  await expect(cuisines.getByRole('button',{name:'Sushi',exact:true})).toHaveCount(0);
  await cuisines.getByRole('button',{name:'Marmitaria',exact:true}).click();
  await search.fill('nenhum-resultado-qa');
  await expect(main.getByRole('heading',{name:'Nenhum restaurante encontrado'})).toBeVisible();
  await expect(main.locator('.kr-posters-fold')).toHaveAttribute('data-collapsed','true');
  await expect(main.locator('.kr-poster')).toHaveAttribute('data-running','false');
  const recovery=main.getByRole('region',{name:'Alternativas fora dos filtros'});
  await expect(recovery.getByText('Fora da sua busca · Limoeiro do Norte')).toBeVisible();
  await expect(recovery.getByRole('button',{name:/Brasa do Vale Burger/}).first()).toBeVisible();
  await expect(recovery.getByRole('button',{name:/Marmitaria Raiz/}).first()).toBeVisible();
  await expect(recovery.getByText('Café Aloa')).toHaveCount(0);
  await expect(main.getByRole('region',{name:'Resultados',exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await main.getByRole('button',{name:'Remover busca nenhum-resultado-qa'}).click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(main.locator('.kr-posters-fold')).toHaveAttribute('data-collapsed','false');
  await expect(cuisines.getByRole('button',{name:'Marmitaria',exact:true})).toHaveAttribute('aria-pressed','true');
  await main.getByRole('button',{name:'Remover categoria Marmitaria'}).click();
  await expect(cuisines.getByRole('button',{name:'Todas',exact:true})).toHaveAttribute('aria-pressed','true');
  await search.fill('nenhum-resultado-qa');
  await recovery.getByRole('button',{name:/Brasa do Vale Burger/}).first().click();
  await expect(page.getByRole('heading',{name:'Brasa do Vale Burger'})).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue('nenhum-resultado-qa');
});

test('recolhimento interrompe campanha e respeita redução de movimento',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app/renaissance#home');
  const fold=page.locator('.kr-posters-fold');
  const natural=await fold.locator(':scope > div').evaluate(el=>el.getBoundingClientRect().height);
  expect(natural).toBeGreaterThan(100);
  const input=page.getByRole('searchbox');
  await input.fill('nenhum-resultado-qa');
  await expect(fold).toHaveAttribute('inert','');
  await expect.poll(()=>fold.locator(':scope > div').evaluate(el=>el.getBoundingClientRect().height)).toBe(0);
  await expect(page.locator('.kr-poster')).toHaveAttribute('data-running','false');
  await page.emulateMedia({reducedMotion:'reduce'});
  expect(await fold.evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
  await input.fill('');
  await expect.poll(()=>fold.locator(':scope > div').evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThan(100);
});

test('praça sem parceiros não inventa catálogo, campanha ou alternativa',async({page})=>{
  await page.goto('/app/renaissance#home');
  await page.getByRole('button',{name:/Escolher localização/}).click();
  await page.getByRole('button',{name:/Tabuleiro do Norte/}).click();
  const main=page.getByRole('main');
  await expect(main.getByText('Ainda não temos restaurantes aqui.')).toBeVisible();
  await expect(main.locator('.kr-poster,.kr-venue')).toHaveCount(0);
  await expect(main.locator('.kr-caderno-colophon')).toContainText('Tabuleiro do Norte');
  await main.getByRole('button',{name:'Abrir meu Diário'}).click();
  await expect(page.getByRole('navigation',{name:'Navegação principal'}).getByRole('button',{name:'Diário'})).toHaveAttribute('aria-current','page');
});
