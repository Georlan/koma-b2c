import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia isolada de QA');

test('perfil mostra pagamentos, pedidos e endereços sem esconder ações no menu', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance#profile');
  const main=page.getByRole('main');
  const payment=main.getByRole('button',{name:/Formas de pagamento/});
  await expect(payment).toBeInViewport();
  await expect(main.getByRole('button',{name:/Meus pedidos/})).toBeVisible();
  await expect(main.getByRole('button',{name:/Meus endereços/})).toBeVisible();
  await payment.click();
  await expect(main.getByRole('heading',{name:'Formas de pagamento'})).toBeVisible();
  await expect(main.getByText('Nenhum cartão de teste salvo')).toBeVisible();
  await main.getByRole('button',{name:'Adicionar cartão de teste'}).click();
  const dialog=page.getByRole('dialog',{name:'Adicionar cartão de teste'});
  await expect(dialog.getByRole('textbox')).toHaveCount(0); // Nunca solicitar número ou CVV.
  await dialog.getByRole('button',{name:/Visa de teste/}).click();
  await expect(main.getByText('Visa de teste •••• 4242')).toBeVisible();
  await page.evaluate(()=>{const key='komi-renaissance:v1:guest';const data=JSON.parse(localStorage.getItem(key)||'{}');localStorage.setItem(key,JSON.stringify({...data,demoPaymentCards:['visa-demo','visa-demo','unknown-fixture']}));});
  await page.reload();
  await expect(main.getByText('Visa de teste •••• 4242')).toHaveCount(1);
  await expect(main.getByText('unknown-fixture')).toHaveCount(0);
  await expect(page.getByRole('navigation').getByRole('button',{name:'Perfil'})).toHaveAttribute('aria-current','page');
  await main.getByRole('button',{name:/Remover Visa de teste/}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Remover cartão de teste'}).click();
  await expect(main.getByText('Nenhum cartão de teste salvo')).toBeVisible();
});

test('cartão fictício aparece no checkout e fica isolado por perfil',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance#profile/payments');
  const main=page.getByRole('main');
  const label='Visa de teste •••• 4242';
  await main.getByRole('button',{name:'Adicionar cartão de teste'}).click();
  await page.getByRole('dialog').getByRole('button',{name:/Visa de teste/}).click();
  // Stored value is a whitelisted fixture ID, not financial data.
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('komi-renaissance:v1:guest')||'{}').demoPaymentCards)).toEqual(['visa-demo']);
  await page.goto('/app/renaissance#dish/rest-01/item-04');
  await main.getByRole('button',{name:/Adicionar ·/}).click();
  await main.getByRole('button',{name:'Continuar',exact:true}).click();
  const payment=main.getByLabel('Forma de pagamento simulada');
  await expect(payment).toHaveValue('Pix de teste');
  await payment.selectOption({label});
  await expect(payment).toHaveValue(label);
  await page.getByRole('navigation').getByRole('button',{name:'Perfil'}).click();
  await main.getByRole('button',{name:'Entrar',exact:true}).click();
  await main.getByRole('button',{name:'Criar perfil de teste'}).click();
  await main.getByLabel('Apelido de teste').fill('Outra Pessoa QA');
  await main.getByRole('button',{name:'Criar e entrar'}).click();
  await main.getByRole('button',{name:/Formas de pagamento/}).click();
  await expect(main.getByText('Nenhum cartão de teste salvo')).toBeVisible();
  await page.goto('/app/renaissance#profile/public');
  await expect(main.getByText(/Formas de pagamento|Visa de teste/)).toHaveCount(0);
});

for (const colorScheme of ['light','dark'] as const) {
  test(`carteira legível e acessível no tema ${colorScheme}`,async({page})=>{
    await page.emulateMedia({colorScheme,reducedMotion:'reduce'});
    await page.goto('/app/renaissance#profile/payments');
    const main=page.getByRole('main');
    await expect(main.getByRole('heading',{name:'Formas de pagamento'})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const axe=await new AxeBuilder({page}).include('.kr').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  });
}
