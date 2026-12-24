import {expect,test} from '@playwright/test';
test.skip(process.env.KOMI_RENAISSANCE_QA!=='1','Ambiente QA isolado');
test('passaporte declara página do piloto sem fingir visita e insígnia indica sua próxima ação real',async({page})=>{
  await page.goto('/app/renaissance#passport');
  const main=page.getByRole('main');
  await expect(main.getByText('Limoeiro do Norte',{exact:true})).toBeVisible();
  await expect(main.getByText('Aguardando seu registro',{exact:true})).toBeVisible();
  await expect(main.getByText('Registre uma experiência nesta cidade.')).toBeVisible();
  await page.goto('/app/renaissance#badges');
  await expect(main.getByRole('region',{name:'Sua próxima insígnia'})).toContainText('Primeira página');
  await expect(main.getByRole('region',{name:'Sua próxima insígnia'})).toContainText('Registre uma experiência no Diário.');
  await main.getByRole('button',{name:'Registrar próxima experiência',exact:true}).click();
  await expect(page).toHaveURL(/#register$/);
});
test('cidade pessoal é carimbada apenas com registro e não apresentada como cobertura',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('komi-renaissance:v1:guest',JSON.stringify({identity:{
    favoriteStores:[],favoriteDishes:[],entries:[{id:'qa',restaurantId:'',restaurantName:'Lugar pessoal QA',itemId:'',dishName:'',date:'2025-11-01',rating:null,note:''}],
    details:{qa:{city:'Cidade pessoal QA'}},awards:[],showcase:[]
  }})));
  await page.goto('/app/renaissance#passport');
  const main=page.getByRole('main');
  await expect(main.getByRole('article').filter({hasText:'Cidade pessoal QA'})).toContainText('Memória pessoal');
  await expect(main.getByRole('article').filter({hasText:'Cidade pessoal QA'})).toContainText('Carimbo registrado');
});
