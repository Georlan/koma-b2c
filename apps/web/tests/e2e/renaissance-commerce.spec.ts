import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1','Experiência de QA isolada');
const base='/app/renaissance';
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
  await btn(page,/Ver vídeo/).click();
  await btn(page,'Ver prato').click();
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
  await expect(page.getByRole('heading',{name:'Sua sacola'})).toBeVisible();
  await page.reload();
  await btn(page,'Retirada').click();
  await btn(page,'Continuar').click();
  await btn(page,'Simular pedido').click();
  await expect(page.getByRole('heading',{name:'Aguardando aceite'})).toBeVisible();
  await expect(page.getByText(/Nenhum valor cobrado/)).toBeVisible();
  await page.getByText('Controles de teste').click();
  for (const step of ['Simular aceite e preparo','Simular prato pronto','Simular retirada']) await btn(page,step).click();
  await expect(page.getByRole('heading',{name:'Concluído'})).toBeVisible();
  await page.reload();
  await btn(page,'Refazer sacola com preços atuais').click();
  await expect(page.getByText(/Bacon crocante/)).toBeVisible();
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
