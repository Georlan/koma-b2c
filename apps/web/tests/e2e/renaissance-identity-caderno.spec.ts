import { expect, test } from '@playwright/test';
test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada QA; nenhuma informação real.');

test('caderno não apresenta zero seco e indica a próxima experiência', async ({page},info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app/renaissance#profile');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading',{name:'Sua conta'})).toBeVisible();
  await expect(main.getByRole('heading',{name:'Seu caderno'})).toBeVisible();
  await expect(main.getByRole('button',{name:/Favoritos/})).toContainText('Escolha seus quatro');
  if(process.env.KOMI_CADERNO_EVIDENCE)await page.screenshot({path:process.env.KOMI_CADERNO_EVIDENCE+'/'+info.project.name+'-perfil.png'});
  await main.getByRole('button',{name:'DNA gastronômico'}).click();
  await expect(main.getByText('Sua primeira página de sabores')).toBeVisible();
  await expect(main.getByRole('img',{name:/Frequência dos sabores/})).toHaveCount(0);
  await main.getByRole('button',{name:'Retrospectiva'}).click();
  await expect(main.getByText('A primeira página ainda está em branco')).toBeVisible();
});

test('favoritos preservam ordem escolhida, DNA mostra contagem real e álbum inclui um único registro', async ({page},info) => {
  await page.addInitScript(()=>{
    if(localStorage.getItem('komi-renaissance:v1:guest'))return;
    localStorage.setItem('komi-renaissance:v1:guest',JSON.stringify({identity:{
      favoriteStores:['rest-02','rest-01'],favoriteDishes:[],awards:[],showcase:[],bio:'',avatar:'',
      entries:[{id:'memoria-qa',restaurantId:'rest-01',itemId:'',dishName:'Anotação QA',date:'2025-11-05',rating:5,note:'Minha frase de teste'}],
      details:{'memoria-qa':{flavors:['Doce','Salgado']}}
    }}));
  });
  await page.goto('/app/renaissance#profile/favorites');
  const section=page.getByRole('region',{name:'Restaurantes favoritos'});
  await expect(section.getByRole('listitem').nth(0)).toContainText('Marmitaria');
  await section.getByRole('button',{name:'Editar ordem'}).click();
  await section.getByRole('button',{name:'Mover Brasa do Vale Burger para cima'}).click();
  await section.getByRole('button',{name:'Salvar ordem'}).click();
  await expect(section.getByRole('listitem').nth(0)).toContainText('Brasa do Vale Burger');
  await expect(section.getByRole('listitem').nth(0)).toContainText('Minha frase de teste');
  await page.reload();
  await expect(section.getByRole('listitem').nth(0)).toContainText('Brasa do Vale Burger');
  if(info.project.name==='desktop-1366'){
    await section.getByRole('button',{name:'Editar ordem'}).click();
    const handle=section.getByRole('button',{name:'Arrastar Marmitaria Raiz'});
    const source=await handle.boundingBox();
    const target=await section.getByRole('listitem').nth(0).boundingBox();
    await page.mouse.move(source!.x+source!.width/2,source!.y+source!.height/2);
    await page.mouse.down();
    await page.mouse.move(target!.x+target!.width/2,target!.y+target!.height/2,{steps:5});
    await page.mouse.up();
    await expect(section.getByRole('listitem').nth(0)).toContainText('Marmitaria Raiz');
    await section.getByRole('button',{name:'Cancelar'}).click();
    await expect(section.getByRole('listitem').nth(0)).toContainText('Brasa do Vale Burger');
  }
  if(process.env.KOMI_CADERNO_EVIDENCE)await page.screenshot({path:process.env.KOMI_CADERNO_EVIDENCE+'/'+info.project.name+'-favoritos.png'});
  await page.goto('/app/renaissance#dna');
  await expect(page.getByRole('main')).toContainText('1 registro com sabores');
  await expect(page.getByRole('img',{name:/Frequência dos sabores/})).toHaveCount(0);
  await page.goto('/app/renaissance#dna/year');
  await expect(page.getByRole('main')).toContainText('novembro');
  await expect(page.getByRole('main')).toContainText('Minha frase de teste');
  if(process.env.KOMI_CADERNO_EVIDENCE)await page.screenshot({path:process.env.KOMI_CADERNO_EVIDENCE+'/'+info.project.name+'-retrospectiva.png'});
});

test('DNA com três registros apresenta eixos reais e sem colisão nas larguras alvo', async ({page},info)=>{
  await page.addInitScript(()=>{
    const entries=Array.from({length:3},(_,i)=>({id:'r'+i,restaurantId:'rest-01',itemId:'',dishName:'Prato QA',date:'2025-10-0'+(i+1),rating:4,note:''}));
    localStorage.setItem('komi-renaissance:v1:guest',JSON.stringify({identity:{favoriteStores:[],favoriteDishes:[],awards:[],showcase:[],entries,details:{r0:{flavors:['Doce']},r1:{flavors:['Salgado']},r2:{flavors:['Doce','Salgado']}}}}));
  });
  await page.emulateMedia({reducedMotion:'reduce',colorScheme:'dark'});
  await page.goto('/app/renaissance#dna');
  await expect(page.getByRole('img',{name:/Frequência dos sabores/})).toBeVisible();
  await expect(page.locator('.ki-radar-list').getByText('2 de 3')).toHaveCount(2);
  await expect(page.locator('.ki-radar-list').getByText('0 de 3')).toHaveCount(5);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
  if(process.env.KOMI_CADERNO_EVIDENCE) {
    await page.screenshot({path:process.env.KOMI_CADERNO_EVIDENCE+'/'+info.project.name+'-dna-dark.png'});
  }
});
