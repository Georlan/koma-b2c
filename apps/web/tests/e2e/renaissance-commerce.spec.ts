import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1','Experiência de QA isolada');
const base='/app/renaissance?estudo-guia=1';
const btn=(page:Page,name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'});
async function check(page: Page) {
  await expect(page.locator('main')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const result=await new AxeBuilder({page}).include('.kr').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
}
test('primeiro uso, cidade sem parceiros, acesso direto e navegação por teclado',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base);
  await btn(page,'Escolher cidade').press('Enter');
  await btn(page,/Tabuleiro do Norte/).click();
  await expect(page.getByText(/Ainda não temos restaurantes/)).toBeVisible();
  await expect(page.locator('.kr-cover')).toHaveCount(0);
  await btn(page,'Explorar').click();
  await expect(page.getByRole('heading',{name:'O Guia ainda não chegou aqui'})).toBeVisible();
  await page.goto(base+'#dish/rest-01/item-01');
  await expect(btn(page,/Adicionar ·/)).toHaveCount(0);
  await btn(page,'Mudar para Limoeiro do Norte').click();
  await expect(btn(page,/Escolha as opções/)).toBeDisabled();
  await page.reload();
  await expect(page.getByRole('heading',{name:'Smash Duplo da Casa'})).toBeVisible();
  await btn(page,'Clube').click();
  await expect(page.getByText('Sem cobertura nesta cidade')).toBeVisible();
  await check(page);
});
test('sacola reidratada, simulação, avanço separado de pagamento e recompra',async({page})=>{
  await page.goto(base+'#home');
  await check(page);
  await btn(page,/Brasa do Vale Burger.*Hamburgueria/).click();
  await btn(page,'Conteúdo').click();
  await expect(btn(page,/Duplo na chapa/)).toBeVisible();
  await btn(page,'Avaliações').click();
  await expect(page.getByText(/Sem comentários públicos/)).toBeVisible();
  await btn(page,'Cardápio').click();
  await btn(page,/Smash Duplo da Casa/).click();
  await page.getByLabel('Triplo 270g',{exact:false}).check();
  await page.getByLabel(/Bacon crocante/).check();
  await btn(page,/Adicionar · R\$\s*43,00/).click();
  await expect(page).toHaveURL(/#store\/rest-01$/);
  await btn(page,/Ver sacola ·/).click();
  await expect(page.getByRole('heading',{name:'Sua sacola'})).toBeVisible();
  await page.reload();
  await btn(page,'Retirada').click();
  await btn(page,'Continuar').click();
  await btn(page,'Simular pedido').click();
  await expect(page.getByRole('heading',{name:'Aguardando aceite'})).toBeVisible();
  await expect(btn(page,'Registrar no Diário')).toHaveCount(0);
  await expect(page.getByText(/Nenhum valor cobrado/)).toBeVisible();
  await page.getByText('Controles de teste').click();
  for (const step of ['Simular aceite e preparo','Simular prato pronto','Simular retirada']) await btn(page,step).click();
  await expect(page.getByRole('heading',{name:'Concluído'})).toBeVisible();
  await page.reload();
  await btn(page,'Registrar no Diário').click();
  await expect(page).toHaveURL(/#register\/rest-01\/item-01$/);
  await expect(page.locator('main select').first()).toHaveValue('rest-01');
  await page.goBack();
  await btn(page,'Refazer sacola com preços atuais').click();
  await expect(page.getByText(/Bacon crocante/)).toBeVisible();
  await btn(page,'Início').click();
  await expect(page.getByRole('region',{name:'Peça de novo'})).toContainText('Brasa do Vale Burger');
  await expect(page.locator('.kr-venue').filter({hasText:'Brasa do Vale Burger'})).toHaveCount(1);
});
test('recupera falha de rede com chave estável e permite cancelar antes do aceite',async({page})=>{
  const keys:string[]=[];
  await page.route('**/api/prototype/orders/simulate',async route=>{
    keys.push(route.request().headers()['idempotency-key']);
    if(keys.length===1){await route.fetch();return route.abort()}
    return route.continue();
  });
  await page.goto(base+'#dish/rest-01/item-04');
  await btn(page,/Adicionar ·/).click();
  await btn(page,'Continuar').click();
  await page.getByLabel('Endereço fictício de entrega').selectOption({index:1});
  await btn(page,'Simular pedido').click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Sua sacola continua salva');
  await page.reload();
  await page.getByLabel('Endereço fictício de entrega').selectOption({index:1});
  await btn(page,'Simular pedido').click();
  await btn(page,'Cancelar simulação').click();
  await btn(page,'Sim, cancelar').click();
  await expect(page.getByRole('heading',{name:'Cancelado'})).toBeVisible();
  await expect(btn(page,'Registrar no Diário')).toHaveCount(0);
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBeTruthy();
  expect(keys[1]).toBe(keys[0]);
});
test('perfil local separado do visitante, privacidade e tema',async({page})=>{
  await page.goto(base+'#home');
  await btn(page,/Salvar Brasa/).click();
  await btn(page,'Perfil').click();
  await btn(page,'Entrar').click();
  await btn(page,'Criar perfil de teste').click();
  await page.getByLabel('Apelido de teste').fill('Canela QA');
  await btn(page,'Criar e entrar').click();
  await expect(page.getByRole('heading',{name:'Canela QA'})).toBeVisible();
  await expect(btn(page,/0\s*Quero Provar/)).toBeVisible();
  await btn(page,'Configurações').click();
  await page.getByLabel('Aparência').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-koma-theme','dark');
  await btn(page,'Privacidade e dados').click();
  await check(page);
  await btn(page,/Apagar dados deste perfil/).click();
  await btn(page,'Confirmar exclusão local').click();
  await btn(page,'Início').click();
  await expect(btn(page,/Remover Brasa/)).toBeVisible();
});

test('cartazes acompanham o gesto, teclado e retorno da loja sem abrir dois destinos',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base+'#home');
  const poster=page.getByRole('region',{name:'Restaurantes em destaque'});
  const cover=poster.getByRole('button',{name:/Ver cardápio/});
  await expect(cover).toBeVisible();
  const original=await cover.getAttribute('data-theme');
  const bounds=(await cover.boundingBox())!;
  await page.mouse.move(bounds.x+bounds.width*.8,bounds.y+bounds.height*.45);
  await page.mouse.down();
  await page.mouse.move(bounds.x+bounds.width*.2,bounds.y+bounds.height*.43,{steps:12});
  await page.mouse.up();
  await expect(cover).not.toHaveAttribute('data-theme',original!);
  await expect(page).toHaveURL(/#home$/);
  await cover.press('ArrowLeft');
  await expect(cover).toHaveAttribute('data-theme',original!);
  await btn(page,/Próximo cartaz/).click();
  const selected=await cover.getAttribute('data-theme');
  await cover.press('Enter');
  await expect(page).toHaveURL(new RegExp('#store/'+(selected==='raiz'?'rest-02':'rest-01')+'$'));
  await page.goBack();
  await expect(cover).toHaveAttribute('data-theme',selected!);
  await check(page);
});

test('avisos por perfil, acesso à lista, sacola contextual e pedido lido depois de reabrir',async({page})=>{
  await page.goto(base+'#home');
  const bell=btn(page,/Avisos e pedidos/);
  await expect(btn(page,/^Sacola/)).toHaveCount(0);
  await btn(page,/Salvar Brasa/).click();
  await page.getByRole('button',{name:'Ver',exact:true}).click();
  await expect(page).toHaveURL(/#saved$/);
  await page.goto(base+'#dish/rest-01/item-04');
  await btn(page,/Adicionar ·/).click();
  await btn(page,'Início').click();
  await btn(page,/^Sacola · 1/).click();
  await btn(page,'Retirada').click();
  await btn(page,'Continuar').click();
  await btn(page,'Simular pedido').click();
  await expect(page.getByRole('heading',{name:'Aguardando aceite'})).toBeVisible();
  await btn(page,'Início').click();
  await expect(bell).toContainText('1');
  await bell.click();
  await page.getByRole('dialog').getByRole('button',{name:/Aguardando aceite/}).click();
  await expect(page).toHaveURL(/#orders\//);
  await btn(page,'Início').click();
  await page.reload();
  await expect(btn(page,'Avisos e pedidos')).toBeVisible();
  await btn(page,/Aguardando aceite · Simulação/).click();
  await expect(btn(page,'Cancelar simulação')).toBeVisible();
});

test('filtros do cardápio, menu de prato e cancelamento por Escape preservam a ficha',async({page})=>{
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto(base+'#store/rest-01');
  await btn(page,'Categorias').click();
  await btn(page,'Bebidas').click();
  await expect(btn(page,/Smash Duplo/)).toHaveCount(0);
  await btn(page,/Limonada com Hortelã/).click();
  await btn(page,'Ver detalhes do prato').click();
  await btn(page,'Opções do prato').click();
  await expect(page.getByRole('dialog').getByText('Registrar no Diário')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(btn(page,'Opções do prato')).toBeFocused();
  await btn(page,'Voltar').click();
  await expect(btn(page,'Bebidas')).toBeVisible();
  await expect(btn(page,/Smash Duplo/)).toHaveCount(0);
  await check(page);
});

test('confere o novo valor antes de reenviar e troca a modalidade sem perder o endereço',async({page})=>{
  const sent:number[]=[];
  await page.route('**/api/prototype/orders/simulate',async route=>{
    const payload=route.request().postDataJSON();
    sent.push(payload.expected_total_cents);
    await route.fulfill({status:409,json:{detail:{error:'PRICE_CHANGED',authoritative_total_cents:3500,
      lines:[{...payload.lines[0],unit_price_cents:3500,line_total_cents:3500}]}}});
  });
  await page.goto(base+'#dish/rest-01/item-04');
  await btn(page,/Adicionar ·/).click();
  await btn(page,'Continuar').click();
  const address=page.getByLabel('Endereço fictício de entrega');
  const payment=page.getByLabel('Forma de pagamento simulada');
  await address.selectOption({index:1});
  await payment.selectOption('Cartão de teste');
  for(const mode of ['Retirada','Entrega']){
    await btn(page,'Alterar').click();
    await page.getByRole('dialog').getByRole('button',{name:mode,exact:true}).click();
  }
  await expect(address).toHaveValue(/Casa/);
  await expect(payment).toHaveValue('Cartão de teste');
  await btn(page,'Simular pedido').click();
  const alert=page.getByRole('main').getByRole('alert');
  await expect(alert).toContainText(/9,50.*35,00/);
  await expect(alert).toBeInViewport({ratio:1});
  await expect(btn(page,'Confirmar novo total')).toBeInViewport({ratio:1});
  expect(sent).toEqual([950]);
  await btn(page,'Confirmar novo total').click();
  await expect.poll(()=>sent).toEqual([950,3500]);
  await btn(page,'Voltar').click();
  await expect(page).toHaveURL(/#cart$/);
});

test('os avisos pausam o filme e respeitam a pausa manual ao fechar',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(base+'#explore');
  const film=page.locator('main video');
  await expect(film).toHaveJSProperty('paused',false);
  const bell=btn(page,/Avisos e pedidos/);
  await bell.click();
  await expect(film).toHaveJSProperty('paused',true);
  await page.keyboard.press('Escape');
  await expect(film).toHaveJSProperty('paused',false);
  await btn(page,'Pausar vídeo').click();
  await bell.click();
  await page.keyboard.press('Escape');
  await expect(film).toHaveJSProperty('paused',true);
});

test('rolagem interna volta ao mesmo ponto da Home com sacola',async({page})=>{
  await page.setViewportSize({width:320,height:640});
  await page.goto(base+'#dish/rest-01/item-04');
  await btn(page,/Adicionar ·/).click();
  await btn(page,'Início').click();
  const rail=page.locator('.kr-home[data-scroll-page]');
  await rail.evaluate(node=>{node.scrollTop=node.scrollHeight});
  const offset=await rail.evaluate(node=>node.scrollTop);
  expect(offset).toBeGreaterThan(50);
  await btn(page,'Roteiros e coleções').click();
  await expect(page).toHaveURL(/#collections$/);
  await page.goBack();
  await expect.poll(()=>rail.evaluate(node=>node.scrollTop)).toBe(offset);
  await btn(page,'Início').click();
  await expect.poll(()=>rail.evaluate(node=>node.scrollTop)).toBe(0);
});
