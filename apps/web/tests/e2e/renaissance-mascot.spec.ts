import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA');

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Marmitinha mantém o PNG sem placa de fundo no tema ${colorScheme}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/app/renaissance#home');
    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', colorScheme);
    const mascot = page.getByRole('button', { name: /Marmitinha, abrir Clube KÔMI/ });
    const sprite = mascot.locator('.kr-marmitinha');
    const transparent = 'rgba(0, 0, 0, 0)';
    await expect(mascot).toBeVisible();
    await expect(mascot).not.toHaveCSS('background-color', transparent);
    await expect(sprite).toHaveCSS('background-color', transparent);

    const layers = sprite.locator('img');
    await expect(layers).toHaveCount(2);
    await expect(layers.last()).toHaveCSS('filter', colorScheme === 'light' ? 'brightness(0.17)' : 'none');
    await expect.poll(() => layers.evaluateAll(nodes => nodes.every(node => (node as HTMLImageElement).naturalWidth > 0))).toBe(true);
    const alpha = await layers.evaluateAll(nodes => nodes.map(node => {
      const image = node as HTMLImageElement;
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      let visible = 0;
      let minY=canvas.height, maxY=0, minX=canvas.width, maxX=0;
      for (let index = 3; index < pixels.length; index += 4) {
        if (pixels[index] === 0) transparent++;
        else if (pixels[index] >= 128) {
          visible++;
          const pixel=(index-3)/4;
          const y=Math.floor(pixel/canvas.width), x=pixel%canvas.width;
          minY=Math.min(minY,y); maxY=Math.max(maxY,y);
          minX=Math.min(minX,x); maxX=Math.max(maxX,x);
        }
      }
      const box=image.getBoundingClientRect();
      return { path: new URL(image.currentSrc).pathname, transparent, visible,
        inkCenterY:box.top+((minY+maxY+1)/2/canvas.height)*box.height,
        inkTop:box.top+minY/canvas.height*box.height, inkBottom:box.top+(maxY+1)/canvas.height*box.height,
        inkWidth:((maxX-minX+1)/canvas.width)*box.width };
    }));
    expect(alpha.map(layer => layer.path)).toEqual(['/brand/entry-v2/smoke.png', '/brand/entry-v2/face.png']);
    for (const layer of alpha) {
      expect(layer.transparent).toBeGreaterThan(20_000);
      expect(layer.visible).toBeGreaterThan(100);
    }

    const bellButton=page.getByRole('button',{name:'Avisos e pedidos'});
    const bellBox=await bellButton.boundingBox();
    const mascotBox=await mascot.boundingBox();
    expect([bellBox?.y,bellBox?.width,bellBox?.height]).toEqual([mascotBox?.y,44,44]);
    await expect(mascot).toHaveCSS('background-color',await bellButton.evaluate(node=>getComputedStyle(node).backgroundColor));
    const bell=await bellButton.locator('svg').boundingBox();
    expect(bell).not.toBeNull();
    expect(alpha[1]!.inkWidth).toBeGreaterThanOrEqual(24);
    await expect(mascot).toHaveCSS('min-width','44px');
    const bellCenter=bell!.y+bell!.height/2;
    const outlineCenter=(Math.min(...alpha.map(layer=>layer.inkTop))+Math.max(...alpha.map(layer=>layer.inkBottom)))/2;
    expect(Math.abs(outlineCenter-bellCenter)).toBeLessThan(1.5);
    expect(Math.abs(alpha[1]!.inkCenterY-bellCenter)).toBeLessThan(1.5);

    if (await page.evaluate(() => matchMedia('(hover: hover)').matches)) {
      await mascot.hover();
      await expect(sprite).toHaveCSS('background-color', transparent);
    }
    await mascot.screenshot({ path: testInfo.outputPath(`marmitinha-${colorScheme}.png`) });
    const navigation = page.getByRole('navigation', { name: 'Navegação principal' });
    const club = navigation.getByRole('button', { name: 'Clube' });
    const badge = club.locator('span');
    const colors = () => badge.evaluate(node => {
      const probe = document.createElement('i');
      probe.style.background = 'var(--koma-r-orange)';
      node.append(probe);
      const orange = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return { actual: getComputedStyle(node, '::before').backgroundColor, orange };
    });
    await expect(navigation.getByRole('button', { name: 'Início' })).toHaveAttribute('aria-current', 'page');
    await expect(club).not.toHaveAttribute('aria-current', 'page');
    const inactive = await colors();
    expect(inactive.actual).toBe(inactive.orange);
    await mascot.click();
    const drawer=page.getByRole('dialog',{name:'Clube KÔMI'});
    await expect(drawer.getByRole('heading', { name: 'Clube KÔMI' })).toBeVisible();
    await expect(page).toHaveURL(/#home$/);
    await drawer.getByRole('button',{name:'Fechar'}).click();
    await club.click();
    await expect(club).toHaveAttribute('aria-current', 'page');
    if (await page.evaluate(() => matchMedia('(hover: hover)').matches)) await page.mouse.move(1,1);
    const active = await colors();
    expect(active.actual).toBe(active.orange);
    expect(await club.evaluate(button => getComputedStyle(button, '::after').top)).toBe('2px');
    await expect(page).toHaveURL(/#club$/);
    await expect(page.getByRole('heading', { name: 'Clube KÔMI' })).toBeVisible();
  });
}


test('favicon responde e as duas faces Fraunces carregam de arquivos locais', async ({ page, request }) => {
  const favicon = await request.get('/favicon.ico');
  expect(favicon.ok()).toBe(true);
  expect((await favicon.body()).subarray(0, 4).toString('hex')).toBe('00000100');

  const fonts: string[] = [];
  page.on('response', response => {
    if (new URL(response.url()).pathname.startsWith('/renaissance/fonts/') && response.ok()) fonts.push(response.url());
  });
  await page.goto('/app/renaissance#home');
  const loaded = await page.evaluate(async () => {
    const results = await Promise.all([
      document.fonts.load('680 32px "Fraunces K"', 'açaí'),
      document.fonts.load('italic 680 32px "Fraunces K"', 'açaí'),
    ]);
    return results.every(faces => faces.some(face => face.status === 'loaded'));
  });
  expect(loaded).toBe(true);
  expect(fonts.map(url => new URL(url).pathname).sort()).toEqual([
    '/renaissance/fonts/fraunces-latin-italic.woff2', '/renaissance/fonts/fraunces-latin-normal.woff2',
  ]);
  expect(fonts.every(url => new URL(url).origin === new URL(page.url()).origin)).toBe(true);
});

test('dica do Clube abre gaveta e volta sempre à Home', async ({page})=>{
  await page.clock.install();
  await page.goto('/app/renaissance#home');
  const mascot=page.getByRole('button',{name:/Marmitinha, abrir Clube KÔMI/});
  const bell=page.getByRole('button',{name:'Avisos e pedidos'});
  const bounds=await mascot.boundingBox();
  const bellBounds=await bell.boundingBox();
  await page.clock.fastForward(1200);
  const cue=page.getByRole('button',{name:'Benefícios do Clube'});
  await expect(cue.locator('.kr-club-cue-label:visible')).toHaveText((page.viewportSize()?.width??0)<=375?'Clube':'Benefícios do Clube');
  const headerHeight=(await page.getByRole('banner').boundingBox())!.height;
  expect(await mascot.boundingBox()).toEqual(bounds);
  expect(await bell.boundingBox()).toEqual(bellBounds);
  await expect(bell.locator('.kr-count')).toHaveCount(0);
  await page.clock.fastForward(60_000);
  await expect(page.getByRole('button',{name:'Benefícios do Clube'})).toBeVisible();
  await page.reload();
  await page.clock.fastForward(1500);
  await expect(page.getByRole('button',{name:'Benefícios do Clube'})).toBeVisible();
  await page.getByRole('button',{name:'Benefícios do Clube'}).click();
  const drawer=page.getByRole('dialog',{name:'Clube KÔMI'});
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute('data-variant','side');
  await expect(page).toHaveURL(/#home$/);
  await expect(page.locator('.kr-dock [data-tab="home"]')).toHaveAttribute('aria-current','page');
  await drawer.getByRole('button',{name:'Fechar'}).click();
  await expect(cue).toBeVisible();
  await expect(cue).toBeFocused();
  await page.getByRole('button',{name:'Diário',exact:true}).click();
  await page.getByRole('button',{name:'Início',exact:true}).click();
  await expect(cue).toBeVisible();
  await page.reload();
  await expect(cue).toBeVisible();
  await bell.click();
  await expect(page.getByRole('dialog',{name:'Avisos'})).toBeVisible();
  await page.keyboard.press('Escape');
  expect((await page.getByRole('banner').boundingBox())!.height).toBe(headerHeight);
});

test('Marmitinha mexe em mais de um ciclo sem mover os botões e respeita movimento reduzido', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app/renaissance#home');
  const mascot=page.getByRole('button',{name:/Marmitinha, abrir Clube KÔMI/});
  const bell=page.getByRole('button',{name:'Avisos e pedidos'});
  await expect(page.getByRole('button',{name:'Benefícios do Clube'})).toBeVisible();
  const rootBefore=[await mascot.boundingBox(),await bell.boundingBox()];
  const silhouette=mascot.locator('.kr-marmitinha');
  await expect(silhouette).toHaveCSS('animation-name','kr-mascot-invite');
  const samples=await silhouette.evaluate(node=>{
    const [motion]=node.getAnimations();
    if(!motion || !motion.effect)return null;
    motion.pause();
    const count=motion.effect.getTiming().iterations;
    const at=(time:number)=>{
      motion.currentTime=time;
      const matrix=getComputedStyle(node).transform;
      return matrix==='none'?0:new DOMMatrixReadOnly(matrix).m42;
    };
    return {loop:count===Infinity,first:at(293),rest:at(3000),second:at(5093)};
  });
  expect(samples?.loop).toBe(true);
  expect(samples?.first).toBeLessThan(-3.5);
  expect(samples?.rest).toBe(0);
  expect(samples?.second).toBeLessThan(-3.5);
  const invite=page.locator('.kr-club-cue');
  await expect(page.locator('.kr-club-spark')).toHaveCount(0);
  await expect(invite.locator('.kr-club-tooth')).toHaveCount(0);
  await expect(invite.locator('.kr-club-cue-shine')).toHaveCount(1);
  await expect(invite.locator('.kr-club-pointer')).toBeVisible();
  expect([await mascot.boundingBox(),await bell.boundingBox()]).toEqual(rootBefore);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(()=>silhouette.evaluate(node=>node.getAnimations().length)).toBe(0);
  await expect(page.getByRole('button',{name:'Benefícios do Clube'})).toBeVisible();
});


test('balão sai da Marmitinha ao lado do endereço, respeita zoom e some sem cobertura',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance#home');
  const invite=page.getByRole('button',{name:'Benefícios do Clube'});
  const mascot=page.getByRole('button',{name:/Marmitinha, abrir Clube KÔMI/});
  const check=async()=>{
    await expect.poll(()=>invite.evaluate(node=>{
      const rect=(s:string)=>document.querySelector(s)!.getBoundingClientRect();
      const a=node.getBoundingClientRect(), b=rect('.kr-home-search'), face=rect('.kr-club-mascot');
      const bell=rect('.kr-header-action:not(.kr-club-mascot)'), location=rect('.kr-location-trigger');
      const avatar=rect('.kr-home-identity'), tail=rect('.kr-club-pointer');
      const label=node.querySelector<HTMLElement>('.kr-club-cue-label:not([hidden])')!;
      const shown=[...node.querySelectorAll<HTMLElement>('.kr-club-cue-label')].find(part=>part.getClientRects().length>0)??label;
      const range=document.createRange(); range.selectNodeContents(shown);
      return {
        separated:location.right<=a.left && face.right<bell.left && a.y>=face.bottom-.5,
        aligned:Math.abs(tail.x+tail.width/2-face.x-face.width/2)<1 && Math.abs(avatar.y-face.y)<1 && Math.abs(bell.y-face.y)<1,
        touch:a.width>=44 && a.height>=44,
        oneLine:range.getClientRects().length===1 && shown.scrollWidth<=shown.clientWidth,
        aboveSearch:a.bottom<=b.top,
        horizontalFit:document.documentElement.scrollWidth<=document.documentElement.clientWidth,
        hit:document.elementFromPoint(a.x+a.width/2,a.y+a.height/2)?.closest('button')===node,
      };
    })).toEqual({separated:true,aligned:true,touch:true,oneLine:true,aboveSearch:true,horizontalFit:true,hit:true});
  };
  await expect(invite).toBeVisible();
  await check();
  await page.addStyleTag({content:'html { zoom: 1.15 }'});
  await check();
  await page.getByRole('button',{name:/Escolher localização/}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Tabuleiro do Norte',exact:true}).click();
  await expect(page.getByText('Ainda não temos restaurantes aqui.')).toBeVisible();
  await expect(invite).toHaveCount(0);
  await expect(mascot).toBeVisible();
  await mascot.press('Enter');
  await expect(page.getByText(/Sem cobertura nesta cidade/)).toBeVisible();
  await page.getByRole('dialog',{name:'Clube KÔMI'}).getByRole('button',{name:'Fechar'}).click();
  await page.getByRole('button',{name:/Escolher localização/}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Limoeiro do Norte',exact:true}).click();
  await expect(invite).toBeVisible();
  await invite.press('Enter');
  await expect(page.getByRole('dialog',{name:'Clube KÔMI'})).toBeVisible();
  await expect(page).toHaveURL(/#home$/);
});


test('indicador do dock tem respiro e o aviso segue a ordem do teclado',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance#home');
  const dock=page.getByRole('navigation',{name:'Navegação principal'});
  const tabs=dock.getByRole('button');
  await expect(tabs).toHaveCount(4);
  const club=dock.getByRole('button',{name:'Clube',exact:true});
  await expect(club).toBeVisible();
  expect(await dock.evaluate(n=>parseFloat(getComputedStyle(n).paddingBottom))).toBeGreaterThanOrEqual(5);
  const current=dock.getByRole('button',{name:'Início',exact:true});
  expect(await current.evaluate(n=>getComputedStyle(n,'::after').top)).toBe('2px');
  const bell=page.getByRole('button',{name:'Avisos e pedidos'});
  await page.locator('.kr-home-location').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button',{name:'Benefícios do Clube'})).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog',{name:'Clube KÔMI'})).toBeVisible();
  await expect(page).toHaveURL(/#home$/);
  await expect(page.locator('.kr-dock [data-tab=home]')).toHaveAttribute('aria-current','page');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Benefícios do Clube'})).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button',{name:/Marmitinha, abrir Clube/})).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(bell).toBeFocused();
  await club.click();
  await expect(page).toHaveURL(/#club$/);
  await expect(club).toHaveAttribute('aria-current','page');
});


test('toque da pílula faz a Marmitinha reagir sem mover o sino antes da gaveta',async({page,hasTouch})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app/renaissance#home');
  const cue=page.getByRole('button',{name:'Benefícios do Clube'});
  await cue.evaluate(node=>node.addEventListener('click',()=>{
    const header=node.closest('header')!;
    requestAnimationFrame(()=>{
      const bell=header.querySelector('.kr-inbox-bell svg')!;
      const pill=header.querySelector('.kr-club-cue-surface')!;
      const mascot=header.querySelector('.kr-club-mascot .kr-marmitinha')!;
      document.documentElement.dataset.clubMotion=[getComputedStyle(bell).animationName,getComputedStyle(pill).animationName,getComputedStyle(mascot).animationName].join('/');
    });
  },{once:true}));
  if(hasTouch) await cue.tap(); else await cue.click();
  await expect(page.locator('html')).toHaveAttribute('data-club-motion','none/kr-club-pill-bump/kr-club-marmitinha-recoil');
  await expect(page.getByRole('dialog',{name:'Clube KÔMI'})).toBeVisible();
  await expect(page).toHaveURL(/#home$/);
});


test('Marmitinha lança o passe, abas da gaveta funcionam e o Clube completo é opcional',async({page,hasTouch})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app/renaissance#home');
  const mascot=page.getByRole('button',{name:/Marmitinha, abrir Clube/});
  if(hasTouch) await mascot.tap(); else await mascot.press('Enter');
  const pass=page.locator('.kr-club-flying-pass');
  await expect(pass).toHaveCSS('animation-name','kr-club-pass-flight');
  await expect(pass).toHaveCSS('animation-duration','0.62s');
  const drawer=page.getByRole('dialog',{name:'Clube KÔMI'});
  await expect(drawer.getByRole('tab',{name:'Seu passe'})).toHaveAttribute('aria-selected','true');
  await expect(drawer.getByRole('tabpanel')).toHaveText(/Seu passe/);
  await expect(drawer.getByText('Sua economia')).toHaveCount(0);
  await drawer.getByRole('tab',{name:'Seu passe'}).press('ArrowRight');
  await expect(drawer.getByRole('tab',{name:'Benefícios'})).toBeFocused();
  await expect(drawer.getByRole('tabpanel').locator('img')).toHaveCount(2);
  await expect(page).toHaveURL(/#home$/);
  await drawer.getByRole('button',{name:'Ver Clube completo'}).click();
  await expect(page).toHaveURL(/#club$/);
  await expect(drawer).toHaveCount(0);
  await expect(page.getByText('Sua economia')).toBeVisible();
});


test('saudação aparece uma vez e a foto escolhida permanece no navegador', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app/renaissance#home');
  const greeting=page.locator('.kr-home-hello');
  await expect(greeting).toHaveAttribute('data-first-greeting','true');
  const avatar=page.getByRole('button',{name:'Abrir menu do perfil',exact:true});
  await avatar.click();
  await page.getByRole('dialog',{name:'Menu do perfil'}).getByRole('button',{name:'Editar nome e foto'}).click();
  const profile=page.getByRole('dialog',{name:'Seu perfil'});
  await profile.getByRole('textbox',{name:'Como podemos chamar você?'}).fill('Georlan Teste');
  await profile.locator('input[type=file]').setInputFiles({name:'avatar-qa.png',mimeType:'image/png',
    buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAFElEQVR4nGNc2xTCAANMDEgANwcATPMBi8h36CQAAAAASUVORK5CYII=','base64')});
  await expect(profile.getByRole('button',{name:'Trocar foto'})).toBeVisible();
  await profile.getByRole('button',{name:'Salvar perfil'}).click();
  await expect(greeting).toHaveText('Oi, Georlan');
  await page.reload();
  await expect(greeting).toHaveText('Oi, Georlan');
  const stored=page.getByRole('button',{name:'Abrir menu do perfil de Georlan'});
  await expect(stored.locator('img')).toHaveAttribute('src',/^data:image\/jpeg;base64,/);
  await expect(greeting).not.toHaveAttribute('data-first-greeting','true');
});
