import { expect, test } from '@playwright/test';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1', 'Prévia local Renaissance.');

test('salva a casa, registra sem pedir e recupera a última visita na ficha', async ({ page }) => {
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  const main = page.getByRole('main');
  await main.getByRole('button', { name: /Salvar Brasa do Vale Burger/ }).click();
  const visit = main.getByRole('region', { name: 'Meu Diário nesta casa' });
  await visit.getByRole('button', { name: 'Registrar visita', exact: true }).click({ timeout: 4000 });
  await expect(main.getByLabel('Lugar do Guia')).toHaveValue('rest-01');
  await main.getByLabel('Prato ou bebida').fill('Hambúrguer da visita');
  await main.getByLabel('Impressões').fill('Lembrança particular da visita');
  await main.getByText('Sabores e preferências', { exact: true }).click();
  await main.getByRole('checkbox', { name: 'Repetiria' }).check();
  await main.getByRole('button', { name: 'Salvar registro' }).click();
  await main.getByRole('button', { name: 'Ver Diário', exact: true }).click();
  await expect(main.getByRole('article')).toContainText('Hambúrguer da visita');

  await page.goto('/app/renaissance?estudo-guia=1#store/rest-02');
  await expect(visit).not.toContainText('Hambúrguer da visita');
  await expect(main).not.toContainText('Lembrança particular da visita');
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-01');
  await expect(visit).toContainText('Última visita');
  await expect(visit).toContainText('Hambúrguer da visita');
  await expect(visit).toContainText('Repetiria');
  await expect(visit).not.toContainText('Lembrança particular da visita');
  await expect(main.getByRole('button', { name: /Remover Brasa do Vale Burger/ })).toHaveAttribute('aria-pressed', 'true');

  await visit.getByRole('button', { name: 'Ver no Diário' }).click();
  await expect(main.getByRole('article')).toContainText('Lembrança particular da visita');
  await expect(main.getByRole('button', { name: 'Todas as visitas', exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('button', { name: 'Diário', exact: true }).click();
  await expect(main.getByRole('button', { name: 'Todas as visitas', exact: true })).toHaveCount(0);
});

test('recupera memória por prato ou cidade sem acento e limpa busca vazia', async ({page})=>{
  await page.goto('/app/renaissance?estudo-guia=1#register');
  const main=page.getByRole('main');
  await main.getByLabel('Onde você comeu?').fill('Café de teste');
  await main.getByLabel('Cidade', {exact:true}).fill('São Paulo');
  await main.getByLabel('Prato ou bebida').fill('Pão na chapa');
  await main.getByRole('button',{name:'Salvar registro'}).click();
  await main.getByRole('button',{name:'Ver Diário', exact:true}).click();
  const search=main.getByRole('searchbox',{name:'Buscar no Diário'});
  await search.fill('pao chapa',{timeout:3500});
  await expect(main.getByRole('article')).toContainText('Pão na chapa');
  await search.fill('sao paulo');
  await expect(main.getByRole('article')).toHaveCount(1);
  await search.fill('recife');
  await expect(main.getByRole('article')).toHaveCount(0);
  await main.getByRole('button',{name:'Limpar busca'}).click();
  await expect(search).toBeFocused();
  await expect(main.getByRole('article')).toHaveCount(1);
});

test('casa Só no Guia registra uma visita sem habilitar pedido', async ({page})=>{
  await page.goto('/app/renaissance?estudo-guia=1#store/rest-03');
  const main=page.getByRole('main');
  await expect(main.getByRole('heading',{name:'Cantina do Sertão'})).toBeVisible();
  await expect(main.getByText('Só no Guia',{exact:true})).toBeVisible();
  await expect(main.getByRole('button',{name:'Ver cardápio',exact:true})).toHaveCount(0);
  await main.getByRole('region',{name:'Meu Diário nesta casa'}).getByRole('button',{name:'Registrar visita'}).click();
  await expect(main.getByLabel('Lugar do Guia')).toHaveValue('rest-03');
  await main.getByLabel('Prato ou bebida').fill('Baião da casa');
  await main.getByRole('button',{name:'Salvar registro'}).click();
  await main.getByRole('button',{name:'Ver Diário',exact:true}).click();
  await expect(main.getByRole('article')).toContainText('Baião da casa');
});
