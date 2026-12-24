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
  await dialog.getByRole('button',{name:'Preencher exemplo Visa'}).click();
  await dialog.getByRole('button',{name:'Salvar cartão de teste'}).click();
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
  await page.getByRole('dialog').getByRole('button',{name:'Preencher exemplo Visa'}).click();
  await page.getByRole('dialog').getByRole('button',{name:'Salvar cartão de teste'}).click();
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
    await main.getByRole('button',{name:'Adicionar cartão de teste'}).click();
    const dialog=page.getByRole('dialog',{name:'Adicionar cartão de teste'});
    await expect(dialog.getByLabel('Número de teste')).toBeVisible();
    const formAxe=await new AxeBuilder({page}).include('dialog[open]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
    expect(formAxe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([]);
  });
}

test('formulário acompanha foco, gira no código e aceita somente cartões fictícios conhecidos',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance#profile/payments');
  await page.getByRole('button',{name:'Adicionar cartão de teste'}).click();
  const dialog=page.getByRole('dialog',{name:'Adicionar cartão de teste'});
  const card=dialog.getByTestId('card-preview');
  const number=dialog.getByLabel('Número de teste');
  const save=dialog.getByRole('button',{name:'Salvar cartão de teste'});
  await expect(save).toBeDisabled();
  await number.fill('4111111111111111');
  await expect(number).toHaveValue('');
  await expect(dialog.getByRole('alert')).toContainText('exemplo');
  await number.fill('4242424242424242');
  await expect(number).toHaveValue('4242 4242 4242 4242');
  await expect(card).toHaveAttribute('data-focus','number');
  await expect(card).toContainText('4242 •••• •••• 4242');
  await dialog.getByLabel('Titular fictício').fill('Pessoa QA');
  await expect(card).toHaveAttribute('data-focus','holder');
  await expect(card).toContainText('Pessoa QA');
  await dialog.getByLabel('Mês de validade').selectOption('12');
  await dialog.getByLabel('Ano de validade').selectOption({index:2});
  const cvv=dialog.getByLabel('Código de teste');
  await cvv.fill('123');
  await expect(card).toHaveAttribute('data-side','back');
  await expect(card).not.toContainText('123');
  await expect(cvv).toHaveAttribute('type','password');
  await expect(card).toHaveCSS('perspective','1000px');
  await number.focus();
  await expect(card).toHaveAttribute('data-side','front');
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.getByText('Visa de teste •••• 4242')).toBeVisible();
  const storage=await page.evaluate(()=>localStorage.getItem('komi-renaissance:v1:guest')||'');
  expect(storage).toContain('visa-demo');
  expect(storage).not.toContain('4242424242424242');
  expect(storage).not.toContain('Pessoa QA');
});
