import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1','Prévia isolada de QA');
const home='/app/renaissance#home';

test('carregamento inicial representa a Home antes de hidratar, sem bloquear dados disponíveis',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  let release!:()=>void;
  const pause=new Promise<void>(resolve=>{release=resolve});
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/,async route=>{await pause;await route.continue()});
  try{
    await page.goto(home,{waitUntil:'commit'});
    const loader=page.getByRole('status',{name:'Carregando restaurantes'});
    await expect(loader).toBeVisible();
    await expect(loader.locator('.kr-skeleton-poster')).toBeVisible();
    await expect(loader.locator('.kr-skeleton-search')).toHaveCSS('animation-name','none');
  }finally{release()}
  await expect(page.getByRole('searchbox',{name:'Buscar restaurante ou cozinha'})).toBeVisible();
  await expect(page.getByRole('status',{name:'Carregando restaurantes'})).toHaveCount(0);
});

test('busca e cozinhas ficam no topo enquanto a campanha sai e o convite não toca na busca',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(home);
  const search=page.getByRole('searchbox',{name:'Buscar restaurante ou cozinha'});
  const filters=page.locator('.kr-home-filters');
  const kitchens=filters.getByRole('group',{name:'Tipos de cozinha'});
  const invite=page.locator('.kr-club-cue');
  const hero=page.locator('.kr-poster');
  await expect(invite).toBeVisible();
  await expect(search).toHaveCount(1);
  const clean=async()=>{
    const [field,tip]=await Promise.all([search.boundingBox(),invite.boundingBox()]);
    expect(tip!.y+tip!.height).toBeLessThanOrEqual(field!.y);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
  };
  await clean();
  await page.evaluate(()=>scrollTo(0,480));
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(100);
  await expect.poll(async()=>{
    const [a,b]=await Promise.all([page.getByRole('banner').boundingBox(),filters.boundingBox()]);
    return Math.abs(a!.y+a!.height-b!.y);
  }).toBeLessThanOrEqual(2);
  await expect.poll(async()=>{
    const [a,b]=await Promise.all([hero.boundingBox(),filters.boundingBox()]);
    return a!.y+a!.height < b!.y+b!.height;
  }).toBe(true);
  await expect(kitchens).toBeInViewport();
  await clean();
  await search.fill('Brasa');
  await expect(page.getByRole('main').locator('.kr-venue')).toHaveCount(1);
  await expect(hero).toHaveCount(1);
});

test('o cabeçalho da lista também permanece com sacola e a cidade sem catálogo não fica carregando',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(home);
  await page.getByRole('button',{name:/Brasa do Vale Burger.*Hamburgueria/}).click();
  await page.getByRole('button',{name:/Limonada com Hortelã/}).click();
  await page.getByRole('button',{name:/Adicionar ·/}).click();
  await page.getByRole('button',{name:'Início',exact:true}).click();
  const scroller=page.locator('.kr-home[data-scroll-page]');
  const filters=scroller.locator('.kr-home-filters');
  await scroller.evaluate(el=>el.scrollTop=el.scrollHeight);
  await expect.poll(()=>scroller.evaluate(el=>el.scrollTop)).toBeGreaterThan(100);
  await expect.poll(async()=>{
    const [a,b]=await Promise.all([scroller.boundingBox(),filters.boundingBox()]);
    const padding=await scroller.evaluate(el=>parseFloat(getComputedStyle(el).paddingTop));
    return Math.abs(a!.y+padding-b!.y);
  }).toBeLessThanOrEqual(2);
  await page.getByRole('button',{name:/Escolher localização/}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Tabuleiro do Norte',exact:true}).click();
  await expect(page.getByText('Ainda não temos restaurantes aqui.')).toBeVisible();
  await expect(page.getByRole('status',{name:'Carregando restaurantes'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:/^Sacola · 1/})).toBeVisible();
});
