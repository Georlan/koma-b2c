import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('vai do Guia ao Diário, Perfil e Pedidos sem confundir as listas nem repetir a simulação', async ({ page }) => {
  const submissions: string[] = [];
  page.on('request', request => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/prototype/orders/simulate') {
      submissions.push(request.url());
    }
  });
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();

  const guide = page.getByRole('region', { name: 'Restaurantes do guia' });
  const occasion = page.getByRole('region', { name: 'Por ocasião' }).getByRole('button', { name: /Para o almoço/ });
  await occasion.click();
  await expect(occasion).toHaveAttribute('aria-pressed', 'true');
  await expect(guide.getByRole('article')).toHaveCount(1);
  await expect(guide).toContainText('Marmitaria Raiz');
  await guide.getByRole('button', { name: /Salvar Marmitaria Raiz/ }).click();
  await guide.getByRole('button', { name: 'Ver cardápio de Marmitaria Raiz' }).click();
  await page.getByRole('button', { name: 'Registrar visita' }).click();

  await expect(page.getByRole('combobox', { name: 'Restaurante', exact: true })).toHaveValue('rest-02');
  await page.getByRole('combobox', { name: 'Prato (opcional)', exact: true }).selectOption('item-03');
  await page.getByRole('combobox', { name: 'Sua nota (opcional)' }).selectOption('5');
  await page.getByLabel('Anotação').fill('Gostei da macaxeira.');
  await page.getByRole('button', { name: 'Salvar experiência' }).click();
  await expect(page.getByRole('region', { name: 'Suas visitas' })).toContainText('Gostei da macaxeira.');

  await page.getByRole('tab', { name: 'Perfil' }).click();
  await page.getByRole('button', { name: 'Favoritar Marmitaria Raiz' }).click();
  await page.getByRole('button', { name: 'Favoritar Marmita M Frango Grelhado' }).click();
  await expect(page.getByRole('region', { name: 'Restaurantes favoritos' })).toContainText('1/4');
  await expect(page.getByRole('region', { name: 'Pratos favoritos' })).toContainText('1/4');
  await expect(page.getByRole('region', { name: 'Quero Provar' })).toContainText('Marmitaria Raiz');

  await page.reload();
  await page.getByRole('tab', { name: 'Explorar' }).click();
  await guide.getByRole('button', { name: 'Já provei', exact: true }).click();
  await expect(guide.getByRole('article')).toHaveCount(1);
  await expect(guide).toContainText('Marmitaria Raiz');
  await page.getByRole('tab', { name: 'Perfil' }).click();
  await expect(page.getByRole('button', { name: 'Remover dos favoritos Marmitaria Raiz' })).toBeVisible();
  await page.getByRole('button', { name: 'Ver diário' }).click();
  await expect(page.getByRole('region', { name: 'Suas visitas' })).toContainText('Gostei da macaxeira.');

  await page.getByRole('tab', { name: 'Pedidos' }).click();
  await page.getByRole('button', { name: 'Explorar restaurantes' }).click();
  await page.getByRole('searchbox').fill('frango grelhado');
  await page.getByRole('button', { name: 'Pratos', exact: true }).click();
  await page.getByRole('region', { name: 'Pratos encontrados' }).getByRole('button', { name: /Marmita M Frango Grelhado/ }).click();
  const dish = page.getByRole('dialog');
  await dish.getByRole('radio', { name: 'Tamanho M' }).check();
  await dish.getByRole('radio', { name: 'Baião' }).check();
  await dish.getByRole('button', { name: /^Adicionar/ }).click();
  await page.getByRole('button', { name: /1 item na sacola/ }).click();
  await page.getByRole('button', { name: 'Retirada', exact: true }).click();
  await page.getByRole('button', { name: 'Finalizar Pedido (Simulado)' }).click();

  const receipt = page.getByRole('region', { name: 'Confirmação simulada do pedido' });
  await expect(receipt).toContainText('Marmitaria Raiz');
  await expect(receipt).toContainText(/RETIRADA/);
  await expect(receipt).toContainText('aguardando aceite do restaurante');
  const heading = await receipt.getByRole('heading').innerText();
  await receipt.getByRole('button', { name: 'Voltar ao início' }).click();
  await page.getByRole('tab', { name: 'Pedidos' }).click();
  await expect(page.getByText('Sacola vazia.')).toBeVisible();
  await page.getByRole('button', { name: 'Ver pedido' }).click();
  await expect(receipt.getByRole('heading')).toHaveText(heading);
  await receipt.getByRole('button', { name: 'Ver cardápio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Marmitaria Raiz' })).toBeVisible();
  expect(submissions).toHaveLength(1);
});

test('dá um caminho da sacola vazia ao catálogo e suporta teclado nos novos painéis', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Pedidos' }).click();
  const explore = page.getByRole('button', { name: 'Explorar restaurantes' });
  await explore.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Guia da cidade' })).toBeVisible();
  for (const tab of ['Registrar', 'Perfil']) {
    await page.getByRole('tab', { name: tab }).click();
    const report = await new AxeBuilder({ page }).include('.komi-journey').withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(report.violations.map(({ id, nodes }) => ({ id, elements: nodes.map(node => node.target) }))).toEqual([]);
  }
});

test('abre o diário pelo prato e aceita uma visita fora do catálogo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  await page.getByRole('searchbox').fill('smash duplo');
  await page.getByRole('button', { name: 'Pratos', exact: true }).click();
  await page.getByRole('region', { name: 'Pratos encontrados' }).getByRole('button', { name: /Smash Duplo/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Registrar no diário' }).click();
  const restaurant = page.getByRole('combobox', { name: 'Restaurante', exact: true });
  await expect(restaurant).toHaveValue('rest-01');
  await expect(page.getByRole('combobox', { name: 'Prato (opcional)' })).toHaveValue('item-01');

  await restaurant.selectOption('manual');
  await page.getByRole('textbox', { name: 'Nome do restaurante' }).fill('Café da Vila QA');
  await page.getByRole('textbox', { name: 'Prato (opcional)' }).fill('Bolo de milho');
  await page.getByRole('button', { name: 'Salvar experiência' }).click();
  await expect(page.getByRole('region', { name: 'Suas visitas' })).toContainText('Café da Vila QA');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  await expect(page.getByRole('button', { name: 'Já provei', exact: true })).toHaveCount(0);
});
