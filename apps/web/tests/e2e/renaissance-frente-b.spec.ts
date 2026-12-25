import {expect,test} from '@playwright/test';
test.skip(process.env.KOMI_RENAISSANCE_QA !== '1','Prévia isolada QA.');
test('vazio oferece parceiros que aceitam pedidos; marcador da ficha leva ao mesmo caderno',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance#saved');
  const main=page.getByRole('main');
  await expect(main.getByText(/Seus quatro favoritos ficam separados/)).toBeVisible();
  const section=main.getByRole('region',{name:'Casas aceitando pedidos'});
  await expect(section.getByText('Aceita pedidos',{exact:true}).first()).toBeVisible();
  await expect(section.getByText('Fechado',{exact:true})).toHaveCount(0);
  await section.getByRole('button',{name:/Brasa do Vale Burger.*Aceita pedidos/}).click();
  const mark=page.getByRole('button',{name:'Salvar Brasa do Vale Burger em Quero Provar'});
  await expect(mark).toBeVisible();
  await mark.click();
  await expect(page.getByRole('status').filter({hasText:'Salvo em Quero Provar'})).toBeVisible();
  const toast=page.locator('.kr-notice');
  await expect(toast).toHaveCSS('pointer-events','none');
  await expect(toast.getByRole('button',{name:'Ver',exact:true})).toHaveCSS('pointer-events','auto');
  await expect(toast.getByRole('button',{name:'Dispensar aviso'})).toHaveCSS('pointer-events','auto');
  await page.getByRole('button',{name:'Ver',exact:true}).click();
  await expect(main.getByText('Você guardou esta casa',{exact:false})).toBeVisible();
  await expect(main.getByRole('button',{name:'Remover Brasa do Vale Burger em Quero Provar'})).toHaveAttribute('aria-pressed','true');
  await main.getByRole('button',{name:'Remover Brasa do Vale Burger em Quero Provar'}).click();
  await expect(section).toBeVisible();
  await section.getByRole('button',{name:'Salvar Brasa do Vale Burger em Quero Provar'}).click();
  await page.getByRole('navigation',{name:'Navegação principal'}).getByRole('button',{name:'Início'}).click();
  const next=main.getByRole('region',{name:'Próxima experiência'});
  await expect(next).toContainText('Você guardou em Quero Provar');
  await main.getByRole('searchbox',{name:'Buscar restaurante ou cozinha'}).fill('não encontra');
  await expect(next).toHaveCount(0);

});


test('aviso de guardar não bloqueia o registro na ficha',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance#store/rest-01');
  const main=page.getByRole('main');
  await main.getByRole('button',{name:'Salvar Brasa do Vale Burger em Quero Provar'}).click();
  await expect(page.getByRole('status').filter({hasText:'Salvo em Quero Provar'})).toBeVisible();
  await main.getByRole('region',{name:'Meu Diário nesta casa'}).getByRole('button',{name:'Registrar visita',exact:true}).click({timeout:4000});
  await expect(main.getByLabel('Lugar do Guia')).toHaveValue('rest-01');
});
