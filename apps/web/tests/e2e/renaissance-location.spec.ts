import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA');
const home = '/app/renaissance#home';
const limoeiro = { latitude: -5.1512, longitude: -38.1054, accuracy: 25 };
const russas = { latitude: -4.943, longitude: -37.976, accuracy: 35 };
const btn = /Escolher localização/;

test('endereço com apelido persiste no perfil local e o mascote abre o Clube', async ({ page }) => {
  await page.goto(home);
  const header = page.getByRole('banner');
  await expect(header.locator('.kr-brand')).toHaveCount(0);
  await header.getByRole('button', { name: btn }).click();
  const sheet = page.getByRole('dialog', { name: 'Sua localização' });
  await sheet.getByRole('button', { name: 'Adicionar endereço' }).click();
  await sheet.getByLabel('Apelido').fill('Casa');
  await sheet.getByLabel('Rua').fill('Rua Exemplo');
  await sheet.getByLabel('Número').fill('25');
  await sheet.getByRole('button', { name: 'Salvar endereço' }).click();
  await expect(header.getByRole('button', { name: /Endereço de entrega: Rua Exemplo, 25/ })).toBeFocused();
  await page.reload();
  await expect(header.getByRole('button', { name: /Endereço de entrega: Rua Exemplo, 25/ })).toBeVisible();
  await page.getByRole('button', { name: /Brasa do Vale Burger.*Hamburgueria/ }).click();
  await page.getByRole('button', { name: /Limonada com Hortelã/ }).click();
  await page.getByRole('button', { name: /Adicionar ·/ }).click();
  await page.getByRole('button', { name: /Ver sacola ·/ }).click();
  await page.getByRole('button', { name: 'Entrega' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByLabel('Endereço fictício de entrega')).toHaveValue(/^saved:/);
  await page.getByRole('button', { name: 'Início' }).click();
  const mascot = header.getByRole('button', { name: /Marmitinha, abrir Clube/ });
  await expect(mascot.locator('img[src$="entry-v2/face.png"]')).toBeVisible();
  await expect(mascot.locator('.kr-marmitinha')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await mascot.click();
  await expect(page).toHaveURL(/#home$/);
  await expect(page.getByRole('dialog',{name:'Clube KÔMI'}).getByRole('heading', { name: 'Clube KÔMI' })).toBeVisible();
});

test('último endereço na Home; a troca por distância só é oferecida ao concluir entrega', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation(limoeiro);
  await page.goto(home);
  const header = page.getByRole('banner');
  const pick = async () => {
    await page.getByRole('button', { name:/Brasa do Vale Burger.*Hamburgueria/ }).click();
    await page.getByRole('button', { name:/Limonada com Hortelã/ }).click();
    await page.getByRole('button', { name: /Adicionar ·/ }).click();
    await page.getByRole('button', { name: /Ver sacola ·/ }).click();
    await page.getByRole('button', { name: 'Entrega', exact:true }).click();
    await page.getByRole('button', { name: 'Continuar' }).click();
  };
  await pick();
  const address = page.getByLabel('Endereço fictício de entrega');
  await address.selectOption({index:1});
  const chosen = await address.inputValue();
  await page.getByRole('button', { name:'Simular pedido', exact:true }).click();
  await expect(page.getByRole('heading', { name:'Aguardando aceite' })).toBeVisible();
  await context.setGeolocation(russas);
  await page.getByRole('button',{name:'Início',exact:true}).click();
  await page.reload();
  await expect(header).toContainText('Rua Exemplo, 12');
  await expect(header).not.toContainText(/GPS:|Você mudou de local/);
  await pick();
  await expect(address).toHaveValue(chosen);
  let submitted=0;
  await page.route('**/api/prototype/orders/simulate', route => { submitted++; return route.continue(); });
  await page.getByRole('button', { name:'Simular pedido', exact:true }).click();
  const prompt = page.getByRole('dialog', { name:'Entregar em outro endereço?' });
  await expect(prompt).toBeVisible();
  expect(submitted).toBe(0);
  await prompt.getByRole('button', { name:'Trocar endereço' }).click();
  await expect(address).toBeFocused();
  await expect(address).toHaveValue(chosen);
  await page.getByRole('button', { name:'Simular pedido', exact:true }).click();
  await prompt.getByRole('button', { name:'Manter endereço' }).click();
  await expect(page.getByRole('heading', { name:'Aguardando aceite' })).toBeVisible();
  expect(submitted).toBe(1);
  const persisted = await page.evaluate(() => JSON.stringify(localStorage));
  expect(persisted).not.toMatch(/latitude|longitude|-4\.943|-37\.976/);
});

test('GPS negado mantém a cidade e o cadastro manual disponível', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'geolocation', { value: {
    getCurrentPosition: (_: unknown, fail: (error: { code: number }) => void) => fail({ code: 1 }),
  }}));
  await page.goto(home);
  await page.getByRole('button', { name: btn }).click();
  const sheet = page.getByRole('dialog', { name: 'Sua localização' });
  await sheet.getByRole('button', { name: /Usar minha localização/ }).click();
  await expect(sheet.getByRole('status')).toContainText('A localização não foi permitida');
  await expect(sheet.getByRole('button', { name: 'Adicionar endereço' })).toBeVisible();
});

test('o endereço escolhido na Home prevalece após recarregar e chega à revisão do pedido', async ({page}) => {
  const city='Limoeiro do Norte';
  const first={id:'a',label:'Casa antiga',street:'Rua Fictícia A',number:'12',city,complement:''};
  const second={id:'b',label:'Trabalho novo',street:'Rua Fictícia B',number:'45',city,complement:''};
  await page.addInitScript(({first,second,city})=>{
    const key='komi-renaissance:v1:guest';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({city,homePersonal:{
      addresses:[first,second],activeAddressId:'a',lastDeliveryAddress:first
    }}));
  },{first,second,city});
  let submissions=0;
  await page.route('**/api/prototype/orders/simulate',route=>{ submissions++; return route.abort(); });
  await page.goto(home);
  const header=page.getByRole('banner');
  await expect(header.getByRole('button',{name:'Endereço de entrega: Rua Fictícia A, 12'})).toBeVisible();
  await header.getByRole('button',{name:'Endereço de entrega: Rua Fictícia A, 12'}).click();
  const sheet=page.getByRole('dialog',{name:'Sua localização'});
  await sheet.getByRole('button',{name:/^Trabalho novo/}).click();
  const destination=header.getByRole('button',{name:'Endereço de entrega: Rua Fictícia B, 45'});
  await expect(destination).toBeFocused();
  await page.reload();
  await expect(destination).toBeVisible();
  await page.getByRole('button',{name:/Brasa do Vale Burger.*Hamburgueria/}).click();
  await page.getByRole('button',{name:/Limonada com Hortelã/}).click();
  await page.getByRole('button',{name:/Adicionar ·/}).click();
  await page.getByRole('button',{name:/Ver sacola ·/}).click();
  await page.getByRole('button',{name:'Entrega',exact:true}).click();
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await expect(page.getByLabel('Endereço fictício de entrega')).toHaveValue('saved:b');
  expect(submissions).toBe(0);
});

test('uma escolha não vaza para outra cidade nem sobrevive à remoção', async ({page})=>{
  const city='Limoeiro do Norte';
  await page.addInitScript(city=>{
    const k='komi-renaissance:v1:guest';
    if(localStorage.getItem(k)) return;
    const a={id:'a',label:'Casa',street:'Rua Fictícia A',number:'12',city,complement:''};
    const b={id:'b',label:'Trabalho',street:'Rua Fictícia B',number:'45',city,complement:''};
    localStorage.setItem(k,JSON.stringify({city,homePersonal:{addresses:[a,b],activeAddressId:'a',lastDeliveryAddress:a}}));
  },city);
  await page.goto(home);
  const trigger=page.locator('.kr-home-location');
  const sheet=page.getByRole('dialog',{name:'Sua localização'});
  await trigger.click();
  await sheet.getByRole('button',{name:/^Trabalho /}).click();
  await expect(trigger).toContainText('Rua Fictícia B');
  await trigger.click();
  await sheet.getByRole('button',{name:'Tabuleiro do Norte',exact:true}).click();
  await expect(trigger).toHaveAccessibleName('Escolher localização: Tabuleiro do Norte');
  await trigger.click();
  await sheet.getByRole('button',{name:city,exact:true}).click();
  await expect(trigger).toContainText('Rua Fictícia B');
  await trigger.click();
  await sheet.getByRole('button',{name:'Remover Trabalho',exact:true}).click();
  await sheet.getByRole('button',{name:'Confirmar remoção',exact:true}).click();
  await sheet.getByRole('button',{name:'Fechar',exact:true}).click();
  await expect(trigger).toContainText('Rua Fictícia A');
  await page.reload();
  await expect(trigger).toContainText('Rua Fictícia A');
});
