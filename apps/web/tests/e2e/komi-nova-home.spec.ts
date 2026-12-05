import { expect, test } from '@playwright/test';
import { selectKomiCity, setKomiBrowseAddress } from './support/komi-city';

test('mantém os filtros de categoria alinhados e acessíveis na Home', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');

  const categories = page.getByRole('group', { name: 'Categorias gastronômicas' });
  const all = categories.getByRole('button', { name: 'Todas', exact: true });
  const burgers = categories.getByRole('button', { name: 'Hamburguerias', exact: true });
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => document.fonts.ready);
  await expect(categories.getByRole('button', { name: 'Marmitarias', exact: true })).toBeInViewport({ ratio: 1 });
  await expect(burgers).toHaveCSS('align-items', 'center');
  const bounds = await burgers.boundingBox();
  expect(bounds?.width).toBeGreaterThanOrEqual(44);
  expect(bounds?.height).toBeGreaterThanOrEqual(44);

  await all.focus();
  await page.keyboard.press('Tab');
  await expect(burgers).toBeFocused();
  await expect(burgers).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(burgers).toHaveAttribute('aria-pressed', 'true');
  await expect(all).toHaveAttribute('aria-pressed', 'false');
});

test('mantém o ritmo do feed e libera o último atalho acima da navegação', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');

  await page.getByRole('button', { name: /^Ver cardápio de Brasa do Vale Burger/ }).click();
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  const occasions = page.getByRole('region', { name: 'Escolha pela ocasião' });
  const feed = page.locator('.local-home');
  const readLayout = () => feed.evaluate(home => {
    const regions = Array.from(home.children).filter(child => child.matches('section, .komi-club-home'));
    const bounds = regions.map(region => region.getBoundingClientRect());
    return {
      sectionGaps: bounds.slice(1).map((region, i) => Math.round(region.top - bounds[i].bottom)),
      pageOverflow: document.documentElement.scrollWidth - innerWidth,
    };
  });

  await expect(occasions).toBeVisible();
  await selectKomiCity(page, 'Todas as cidades');
  await expect(page.getByRole('region', { name: 'Hora do almoço' })).toBeVisible();
  const { sectionGaps, pageOverflow } = await readLayout();
  const mainGap = sectionGaps[0];
  expect(mainGap).toBeGreaterThanOrEqual(20);
  expect(sectionGaps).toEqual([mainGap, mainGap, mainGap, mainGap, mainGap]);
  expect(pageOverflow).toBe(0);

  await selectKomiCity(page, 'Limoeiro do Norte');
  const offers = page.getByRole('region', { name: 'Ofertas da cidade' });
  const cards = await offers.getByRole('article').evaluateAll(articles => articles.map(article => ({
    top: article.getBoundingClientRect().top,
    width: article.getBoundingClientRect().width,
  })));
  expect(cards).toHaveLength(2);
  if (page.viewportSize()!.width < 530) {
    expect(cards[1].top).toBeGreaterThan(cards[0].top);
    expect(cards[1].width).toBe(cards[0].width);
  }

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.getByRole('region', { name: 'Seu KÔMI' })).toHaveCount(0);
  const club = page.getByRole('button', { name: 'Conhecer o Clube KÔMI, prévia' });
  await club.scrollIntoViewIfNeeded();
  const dock = page.getByRole('navigation', { name: 'Navegação principal do aplicativo' });
  const target = await club.boundingBox();
  const navigation = await dock.boundingBox();
  expect(target!.y + target!.height).toBeLessThan(navigation!.y);
  await dock.getByRole('tab', { name: 'Pedidos' }).click();
  await expect(page.getByRole('heading', { name: 'Sua Sacola' })).toBeVisible();
});

test('volta à sugestão mesmo quando abrir o restaurante cria a seção de recentes', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-04T15:00:00Z'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  await selectKomiCity(page, 'Todas as cidades');
  const suggestion = page.getByRole('button', { name: 'Ver Cantina do Sertão', exact: true });
  await suggestion.evaluate(button => {
    button.addEventListener('click', () => {
      sessionStorage.setItem('qa-suggestion-top', String(button.getBoundingClientRect().top));
    }, { once: true });
  });
  await suggestion.click();
  const before = await page.evaluate(() => sessionStorage.getItem('qa-suggestion-top'));
  expect(before).not.toBeNull();
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await expect(suggestion).toBeFocused();
  await expect(page.getByRole('region', { name: 'Vistos recentemente' })).toBeVisible();
  await expect(suggestion).toBeInViewport({ ratio: 1 });
  const after = (await suggestion.boundingBox())!.y;
  expect(Math.abs(after - Number(before))).toBeLessThanOrEqual(24);
});

test('liga atalhos, ocasiões, busca de pratos e histórico da cidade', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  const actions = page.getByRole('navigation', { name: 'Atalhos da experiência' });
  const compactActions = await actions.getByRole('button').evaluateAll(buttons => buttons.map(button => {
    const { width, height } = button.getBoundingClientRect();
    return { width, height };
  }));
  expect(compactActions).toHaveLength(3);
  await expect(actions.getByRole('button', { name: 'Registrar visita' })).toHaveCount(0);
  await page.getByRole('tab', { name: 'Registrar' }).click();
  await expect(page.getByRole('heading', { name: 'Registrar visita' })).toBeVisible();
  await page.getByRole('tab', { name: 'Início' }).click();
  for (const { width, height } of compactActions) {
    expect(width).toBeGreaterThanOrEqual(44);
    expect(height).toBeGreaterThanOrEqual(44);
    expect(height).toBeLessThanOrEqual(48);
  }
  await actions.getByRole('button', { name: 'Pedir agora', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Aceita pedidos agora', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('tab', { name: 'Início' }).click();

  await actions.getByRole('button', { name: 'Por ocasião' }).click();
  await expect(page.getByRole('heading', { name: 'Escolha pela ocasião' })).toBeFocused();
  await page.getByRole('region', { name: 'Escolha pela ocasião' }).getByRole('button', { name: /Para o almoço/ }).click();
  await expect(page.getByRole('button', { name: /Para o almoço/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('region', { name: 'Restaurantes do guia' }).getByRole('article')).toHaveCount(1);

  await page.getByRole('tab', { name: 'Início' }).click();
  await page.getByRole('searchbox', { name: 'Buscar restaurante' }).fill('frango grelhado');
  await page.getByRole('button', { name: 'Buscar pratos no Guia' }).click();
  await expect(page.getByRole('searchbox')).toHaveValue('frango grelhado');
  await page.getByRole('region', { name: 'Pratos encontrados' }).getByRole('button', { name: /Marmita M Frango Grelhado/ }).click();
  await expect(page.getByRole('dialog', { name: 'Marmita M Frango Grelhado' })).toBeVisible();
  await page.getByRole('button', { name: 'Registrar no diário' }).click();
  await expect(page.getByRole('combobox', { name: 'Prato (opcional)' })).toHaveValue('item-03');

  await page.reload();
  const recents = page.getByRole('region', { name: 'Vistos recentemente' });
  await recents.getByRole('button', { name: 'Reabrir Marmitaria Raiz' }).click();
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await expect(recents.getByRole('button', { name: 'Reabrir Marmitaria Raiz' })).toBeFocused();
  await selectKomiCity(page, 'Russas');
  await expect(recents).toHaveCount(0);
  await selectKomiCity(page, 'Tabuleiro do Norte');
  await expect(page.getByRole('heading', { name: /Ainda não chegamos/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Quero o KÔMI na minha cidade/ })).toBeVisible();
});

test('liga oferta, endereço local e aviso do recibo sem alterar o preço nem reenviar o pedido', async ({ page }) => {
  await page.addInitScript(() => {
    const probe = window as Window & { __bellRuns?: number };
    probe.__bellRuns = 0;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.closest('[data-komi-symbol="aviso"]')) probe.__bellRuns = (probe.__bellRuns ?? 0) + 1;
      return animate.apply(this, args);
    };
  });
  const bellRuns = () => page.evaluate(() => (window as Window & { __bellRuns?: number }).__bellRuns ?? 0);
  let submissions = 0;
  page.on('request', request => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/prototype/orders/simulate') {
      submissions++;
      expect(request.postData()).not.toContain('Travessa de Teste');
    }
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/app');
  await expect(page.getByRole('button', { name: 'Endereço de entrega' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Cidade, Limoeiro do Norte/ })).toBeVisible();
  await page.getByRole('button', { name: 'Avisos', exact: true }).click();
  const inbox = page.getByRole('dialog', { name: 'Avisos' });
  await expect(inbox).toContainText('Nenhum aviso');
  await inbox.getByRole('checkbox', { name: 'Avisos de ofertas' }).check();
  expect(await bellRuns()).toBe(0); // uma oferta demonstrativa não toca o sino
  await inbox.getByRole('button', { name: /Marmita M Frango Grelhado/ }).click();

  const offer = page.getByRole('dialog', { name: 'Condições da oferta' });
  await expect(offer).toContainText('Demonstração');
  await expect(offer).toContainText(/18,70/);
  await offer.getByRole('button', { name: 'Ver prato' }).click();
  const dish = page.getByRole('dialog', { name: 'Marmita M Frango Grelhado' });
  await dish.getByRole('radio', { name: 'Tamanho M' }).check();
  await dish.getByRole('radio', { name: 'Baião' }).check();
  await expect(dish.getByRole('button', { name: /^Adicionar/ })).toContainText(/22,00/);
  await dish.getByRole('button', { name: /^Adicionar/ }).click();
  await page.getByRole('button', { name: /1 item na sacola/ }).click();

  await page.getByRole('button', { name: 'Selecionar endereço' }).click();
  const address = page.getByRole('dialog', { name: 'Endereço de entrega' });
  await address.getByRole('button', { name: 'Novo endereço' }).click();
  await address.getByLabel('Apelido').fill('Casa QA');
  await address.getByLabel('Cidade do endereço').selectOption('Russas');
  await address.getByLabel('Rua').fill('Travessa de Teste');
  await address.getByLabel('Número', { exact: true }).fill('42');
  await address.getByRole('button', { name: 'Salvar endereço' }).click();
  await address.getByRole('button', { name: 'Fechar' }).click();
  await expect(page.getByText(/Travessa de Teste, 42/)).toBeVisible();
  await page.getByRole('button', { name: 'Trocar endereço' }).click();
  await address.getByRole('button', { name: 'Editar Casa QA' }).click();
  await address.getByLabel('Número', { exact: true }).fill('43');
  await address.getByRole('button', { name: 'Salvar endereço' }).click();
  await expect(address.getByText(/Travessa de Teste, 43/)).toBeVisible();
  await address.getByRole('button', { name: 'Fechar' }).click();
  await expect(page.getByText('Endereço de outra cidade. A entrega é simulada.')).toBeVisible();
  await page.getByRole('button', { name: 'Retirada', exact: true }).click();
  await expect(page.getByText('Travessa de Teste', { exact: false })).toHaveCount(0);
  await page.getByRole('button', { name: 'Finalizar Pedido (Simulado)' }).click();
  const receipt = page.getByRole('region', { name: 'Confirmação simulada do pedido' });
  await expect(receipt).toContainText(/22,00/);
  const orderHeading = await receipt.getByRole('heading').innerText();
  await receipt.getByRole('button', { name: 'Voltar ao início' }).click();
  await expect.poll(bellRuns).toBe(3); // confirmação simulada, três camadas simultâneas em um único evento
  await page.getByRole('button', { name: /^Avisos/ }).click();
  await inbox.getByRole('button', { name: /Pedido simulado confirmado/ }).click();
  await expect(receipt.getByRole('heading')).toHaveText(orderHeading);
  expect(submissions).toBe(1);
  expect(await bellRuns()).toBe(3);

  await receipt.getByRole('button', { name: 'Voltar ao início' }).click();
  await selectKomiCity(page, 'Todas as cidades');
  const offers = page.getByRole('region', { name: 'Ofertas da cidade' });
  await expect(offers.getByRole('article')).toHaveCount(0);
  await offers.getByRole('button', { name: 'Escolher cidade' }).click();
  await setKomiBrowseAddress(page.getByRole('dialog', { name: 'Localização para explorar' }), 'Russas');
  await expect(offers).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: 'Sem benefícios demonstrativos disponíveis nesta cidade.' })).toBeVisible();
  await expect(page.locator('#local-restaurants')).toBeFocused();

  await expect(page.getByRole('button', { name: /Entregar em Casa QA|Selecionar endereço/ })).toHaveCount(0);
});

test('Quero Provar é global e volta à mesma vitrine sem limpar filtros', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  await page.getByRole('button', { name: 'Salvar Marmitaria Raiz em Quero Provar' }).click();
  await selectKomiCity(page, 'Russas');
  await page.getByRole('tab', { name: 'Explorar' }).click();
  await page.getByRole('button', { name: 'Salvar Cantina do Sertão em Quero Provar' }).click();
  await page.getByRole('tab', { name: 'Início' }).click();
  await page.getByRole('button', { name: 'Retirada', exact: true }).click();
  const actions = page.getByRole('navigation', { name: 'Atalhos da experiência' });
  const shortcut = actions.getByRole('button', { name: 'Quero Provar' });
  await shortcut.evaluate(button => {
    button.addEventListener('click', () => sessionStorage.setItem('qa-home-y', String(window.scrollY)), { once: true });
  });
  await shortcut.click();
  const profile = page.getByRole('region', { name: 'Quero Provar' });
  await expect(profile.getByRole('heading')).toBeFocused();
  await expect(profile.getByRole('button', { name: /Marmitaria Raiz, Limoeiro/ })).toBeVisible();
  await expect(profile.getByRole('button', { name: /Cantina do Sertão, Russas/ })).toBeVisible();
  await profile.getByRole('button', { name: 'Remover Marmitaria Raiz de Quero Provar' }).click();
  await expect(profile).not.toContainText('Marmitaria Raiz');
  await profile.getByRole('button', { name: 'Voltar ao início' }).click();
  await expect(page.getByRole('tab', { name: 'Início' })).toHaveAttribute('aria-selected', 'true');
  await expect(shortcut).toBeFocused();
  await expect(page.getByRole('button', { name: 'Retirada', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Cidade, Russas' })).toBeVisible();
  expect(await page.evaluate(() => Math.abs(window.scrollY - Number(sessionStorage.getItem('qa-home-y'))))).toBeLessThanOrEqual(2);
  await page.reload();
  await actions.getByRole('button', { name: 'Quero Provar' }).click();
  await expect(profile).toContainText('Cantina do Sertão');
  await expect(profile).not.toContainText('Marmitaria Raiz');
});

test('mantém legenda e arte em colunas separadas no carrossel', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  const banner = page.getByRole('complementary', { name: 'Destaque editorial da cidade' });
  const choices = banner.getByRole('group', { name: 'Escolher campanha' }).getByRole('button');
  await expect(choices.nth(1)).toBeVisible();
  for (const choice of await choices.all()) {
    await choice.click();
    await expect(choice).toHaveAttribute('aria-current', 'true');
    const campaign = await choice.getAttribute('aria-label');
    const [copy, art] = await Promise.all([
      banner.locator('.local-campaign-copy').boundingBox(),
      banner.locator('.local-campaign-art').boundingBox(),
    ]);
    if (!copy || !art) throw new Error(`Texto e arte devem estar visíveis: ${campaign}`);
    // The art leads in open-album and follows the copy in angular-landing.
    const gap = Math.max(art.x - (copy.x + copy.width), copy.x - (art.x + art.width));
    expect(gap, `Colunas de texto e arte se sobrepõem: ${campaign}`).toBeGreaterThanOrEqual(-1);
  }
});

test('falha de persistência não confirma salvamento nem remoção', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'komi-home-saved-v1') throw new Error('Bancada: armazenamento indisponível');
      return original.call(this, key, value);
    };
  });
  await page.goto('/app');
  for (const [name, state] of [
    ['Salvar Marmitaria Raiz em Quero Provar', 'false'],
    ['Remover Brasa do Vale Burger de Quero Provar', 'true'],
  ]) {
    const control = page.getByRole('button', { name, exact: true });
    await control.click();
    await expect(control).toHaveAttribute('aria-pressed', state);
    await expect(page.getByText('Não foi possível atualizar Quero Provar. Tente novamente.')).toBeVisible();
  }
});


test('mantém marca e cidade ancoradas ao abrir o cardápio no celular', async ({ page }, testInfo) => {
  test.skip(testInfo.project.use.isMobile !== true, 'alinhamento específico do cabeçalho mobile');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app');
  const logo = page.getByRole('img', { name: 'KÔMI', exact: true }).first();
  const city = page.getByRole('button', { name: 'Cidade, Limoeiro do Norte' });
  await page.evaluate(() => document.fonts.ready);
  const before = await Promise.all([logo.boundingBox(), city.boundingBox()]);
  const open = page.getByRole('button', { name: 'Ver cardápio de Marmitaria Raiz' });
  await open.click();
  await expect(page.getByRole('heading', { name: 'Marmitaria Raiz', exact: true })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const after = await Promise.all([logo.boundingBox(), city.boundingBox()]);
  before.forEach((box,i) => {
    const next = after[i]!;
    // The wordmark is left-anchored, the city control right-anchored.
    expect(Math.abs(i === 0 ? next.x - box!.x : next.x + next.width - box!.x - box!.width)).toBeLessThanOrEqual(2);
    expect(Math.abs(next.y - box!.y)).toBeLessThanOrEqual(2);
  });
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await expect(open).toBeFocused();
  await expect(city).toBeVisible();
});
