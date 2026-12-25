import {expect,test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.skip(process.env.KOMI_RENAISSANCE_QA !== '1','Apenas QA isolado.');
test('página identifica memória pessoal e carimbo de nota, sem publicar nada',async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app/renaissance#profile');
  const main=page.getByRole('main');
  await main.getByRole('button',{name:'Registrar no Diário'}).click();
  await expect(main.getByText(/Memória pessoal/)).toBeVisible();
  await main.getByLabel('Onde você comeu?').fill('Minha cozinha de teste');
  await main.getByLabel('Impressões').fill('Receita de teste, informação fictícia.');
  await main.getByRole('button',{name:'Nota 4 de 5'}).click();
  await expect(main.getByRole('button',{name:'Nota 4 de 5'})).toHaveAttribute('aria-pressed','true');
  await expect(main.getByLabel('Quando?')).toBeVisible();
  await expect(main.getByLabel('Adicionar foto')).toBeVisible();
  await main.getByLabel('Adicionar foto').setInputFiles('public/images/burger-hero.jpg');
  await expect(main.getByRole('img',{name:'Foto selecionada'})).toBeVisible();
  await expect(main.getByRole('figure')).toContainText('Minha cozinha de teste');
  const axe=await new AxeBuilder({page}).include('.ki-form').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(axe.violations.map(v=>v.id)).toEqual([]);
  await main.getByRole('button',{name:'Salvar registro'}).click();
  await expect(main.getByText('Uma nova página no seu Diário.',{exact:false})).toBeVisible();
  await main.getByRole('button',{name:'Ver Diário'}).click();
  await expect(main.getByRole('article')).toContainText('Minha cozinha de teste');
  await expect(main.getByRole('article')).toContainText('Receita de teste, informação fictícia.');
});
