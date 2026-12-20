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
  // Exercise the long synthetic catalog; the default partner fixtures may fit without scrolling.
  await page.goto('/app/renaissance?estudo-guia=1#home');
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
    return Math.abs(b!.y) + Math.max(0,a!.y+a!.height);
  }).toBeLessThanOrEqual(2);
  await expect.poll(async()=>{
    const [a,b]=await Promise.all([hero.boundingBox(),filters.boundingBox()]);
    return a!.y+a!.height < b!.y+b!.height;
  }).toBe(true);
  await expect(kitchens).toBeInViewport();
  await expect(invite).not.toBeInViewport();
  await expect(search).toHaveCount(1);
  await search.fill('Brasa');
  await expect(page.getByRole('main').locator('.kr-venue')).toHaveCount(1);
  await expect(hero).toHaveCount(1);
});

test('o cabeçalho da lista também permanece com sacola e a cidade sem catálogo não fica carregando',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  // Exercise the long synthetic catalog; the default partner fixtures may fit without scrolling.
  await page.goto('/app/renaissance?estudo-guia=1#home');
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
    const header=await page.getByRole('banner').boundingBox();
    const edge=await scroller.evaluate(el=>parseFloat(getComputedStyle(el).paddingTop));
    return Math.abs(a!.y+edge-b!.y)+Math.max(0,header!.y+header!.height-a!.y);
  }).toBeLessThanOrEqual(2);
  await page.getByRole('button',{name:/Escolher localização/}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Tabuleiro do Norte',exact:true}).click();
  await expect(page.getByText('Ainda não temos restaurantes aqui.')).toBeVisible();
  await expect(page.getByRole('status',{name:'Carregando restaurantes'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:/^Sacola · 1/})).toBeVisible();
});

test('foco de restaurante cabe entre filtros e dock, inclusive com sacola e texto ampliado',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(home);
  const row=page.getByRole('main').locator('.kr-venue');
  const filters=page.locator('.kr-home-filters');
  const dock=page.getByRole('navigation',{name:'Navegação principal'});
  const check=async(inner:boolean)=>{
    await page.addStyleTag({content:'html { font-size: 116% }'});
    const view=page.locator('.kr-home');
    const testVisibility=async(last:boolean)=>{
      const action=(last?row.last():row.first()).getByRole('button').first();
      const save=(last?row.last():row.first()).locator('.kr-save');
      // First set the focus ring using a keyboard event, then reproduce browser focus on a partially hidden row.
      await dock.getByRole('button',{name:'Início',exact:true}).focus();
      await page.keyboard.press('Tab');
      await view.evaluate((node,inside)=>{
        if(inside)node.scrollTop=node.scrollHeight;
        else window.scrollTo(0,document.documentElement.scrollHeight);
      },inner && !last);
      await save.evaluate(node=>node.focus({preventScroll:true}));
      await page.keyboard.press('Shift+Tab');
      await expect(action).toBeFocused();
      await expect.poll(async()=>{
        const [target,top,bottom,box]=await Promise.all([action.boundingBox(),filters.boundingBox(),dock.boundingBox(),view.boundingBox()]);
        return target!.y>=top!.y+top!.height-1 &&
          target!.y+target!.height<=Math.min(bottom!.y,inner?box!.y+box!.height:bottom!.y)+1;
      }).toBe(true);
    };
    await testVisibility(false);
    await testVisibility(true);
  };
  await check(false);
  await page.getByRole('button',{name:/Brasa do Vale Burger.*Hamburgueria/}).click();
  await page.getByRole('button',{name:/Limonada com Hortelã/}).click();
  await page.getByRole('button',{name:/Adicionar ·/}).click();
  await page.getByRole('button',{name:'Início',exact:true}).click();
  await expect(page.locator('.kr-home[data-scroll-page]')).toBeVisible();
  await check(true);
});

test('cozinhas preservam alvo e o carimbo só confirma uma gravação',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(home);
  const kitchens=page.getByRole('group',{name:'Tipos de cozinha'});
  const pizza=kitchens.getByRole('button',{name:'Pizza',exact:true});
  const size=await pizza.boundingBox();
  expect(size!.height).toBeGreaterThanOrEqual(44);
  await pizza.click();
  await expect(pizza).toHaveAttribute('aria-pressed','true');
  expect((await pizza.boundingBox())!.height).toBe(size!.height);
  await expect(page.locator('.kr-poster')).toHaveCount(1);
  await kitchens.getByRole('button',{name:'Todas',exact:true}).click();
  const save=page.locator('.kr-venue .kr-save').first();
  await expect(save).toHaveAttribute('data-stamp','idle');
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed','true');
  await expect(save).toHaveAttribute('data-stamp','play');
  await expect(save.locator('svg')).toHaveCSS('animation-name','none');
  await page.reload();
  await expect(save).toHaveAttribute('aria-pressed','true');
  await expect(save).toHaveAttribute('data-stamp','idle');
});
