import { selectKomiCity } from './support/komi-city';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

function auditAccessibility(page: Page) {
  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
}

test.describe('KÔMA Local — Consumer App, Environments, A11y & Responsive', () => {
  test('public marketplace home is clean, shows restaurants in the mobile and desktop first fold, and has no overflow', async ({ page }, testInfo) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));
    page.on('requestfailed', (request) => failedRequests.push(new URL(request.url()).pathname));
    page.on('response', (response) => {
      if (response.status() >= 400) failedRequests.push(`${response.status()} ${new URL(response.url()).pathname}`);
    });

    await page.goto('/app');
    await expect(page.locator('h1')).toContainText('Restaurantes da cidade');

    // Consumer isolation: zero admin/gestor/QR buttons in consumer UI
    await expect(page.locator('button:has-text("Gestor B2C"), a:has-text("QRs"), header a:has-text("App")')).toHaveCount(0);
    await expect(page.locator('a[href*="/admin"], a[href*="/gestor"], a[href^="/dev"]')).toHaveCount(0);

    // 5 approved tabs
    await expect(page.locator('[role="tab"]')).toHaveCount(5);

    // First restaurant card visible above bottom tab bar
    const firstCard = page.locator('article').first();
    await expect(firstCard).toBeVisible();
    const box = await firstCard.boundingBox();
    expect(box).not.toBeNull();
    if (['mobile-360', 'desktop-1366'].includes(testInfo.project.name) && box) {
      expect(box.y).toBeLessThan(720);
      const restaurantName = firstCard.getByRole('heading');
      const nameBox = await restaurantName.boundingBox();
      const actionBox = await firstCard.getByRole('button', { name: /Ver cardápio/ }).boundingBox();
      const navBox = await page.getByRole('navigation', { name: 'Navegação principal do aplicativo' }).boundingBox();
      expect(nameBox).not.toBeNull();
      expect(actionBox).not.toBeNull();
      expect(navBox).not.toBeNull();
      expect(nameBox!.y + nameBox!.height).toBeLessThan(navBox!.y);
      expect(actionBox!.y + actionBox!.height).toBeLessThan(navBox!.y);
    }

    // Zero horizontal overflow
    const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(contentWidth).toBeLessThanOrEqual(page.viewportSize()!.width);
    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test('navigates all 5 tabs, searches, favorites, customizes dish, and updates cart', async ({ page }) => {
    await page.goto('/app');

    // Search filter
    const search = page.getByLabel('Buscar restaurante', { exact: true });
    await search.fill('Marmitaria');
    await expect(page.locator('article')).toHaveCount(1);
    await expect(page.locator('article').first()).toContainText('Marmitaria Raiz');
    await search.fill('');

    // Favorite toggle ("Quero Provar")
    const favBtn = page.getByLabel('Salvar Marmitaria Raiz em Quero Provar');
    await favBtn.click();

    // Explore opens a restaurant before showing its dishes.
    await page.getByRole('tab', { name: /Explorar/i }).click();
    await page.getByRole('button', { name: 'Ver cardápio de Brasa do Vale Burger' }).click();
    await page.getByRole('button', { name: /Personalizar Smash Duplo da Casa|Ver detalhes de Smash Duplo da Casa/ }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByText('Duplo 180g (Padrão)', { exact: true }).click();
    await dialog.locator('button:has-text("Adicionar")').click();

    // Navigate through all 5 tabs
    await page.getByRole('tab', { name: /Explorar/i }).click();
    await expect(page.getByRole('region', { name: 'Restaurantes do guia' })).toBeVisible();
    await page.getByRole('tab', { name: /Perfil/i }).click();
    await expect(page.getByRole('heading', { name: 'Quero Provar (2)' })).toBeVisible();

    await page.getByRole('tab', { name: /Registrar/i }).click();
    await expect(page.getByText('Diário Gastronômico')).toBeVisible();

    await page.getByRole('tab', { name: /Pedidos/i }).click();
    await expect(page.getByText('Sua Sacola')).toBeVisible();
    await page.getByLabel(/Aumentar/).first().click();
    await page.locator('button:has-text("Finalizar Pedido")').click();
    await expect(page.getByText(/Simulação demonstrativa/)).toBeVisible();

    // Theme switching in Perfil
    await page.getByRole('tab', { name: /Perfil/i }).click();
    await page.locator('button:has-text("Escuro")').click();
    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', 'dark');
    await page.locator('button:has-text("Claro")').click();
    await expect(page.locator('html')).toHaveAttribute('data-koma-theme', 'light');
  });

  test('executes 10-step vertical slice: Home -> Menu -> DishDetail -> FloatingCart -> PaymentConfirmation', async ({ page }) => {
    const checkouts: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/prototype/orders/simulate') {
        checkouts.push(request.url());
      }
    });
    await page.goto('/app');

    // 1-2. Select restaurant from Home
    await page.getByRole('button', { name: /Ver cardápio de/ }).first().click();
    await expect(page.locator('h1')).toContainText('Brasa do Vale Burger');

    // 3. Navigate menu categories and toggle density (grid/list)
    await page.getByLabel('Visualização em lista').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.getByLabel('Visualização em grade horizontal').click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(page.viewportSize()!.width);

    // 4-6. Quick-add simple item with integrated QuantityStepper + open DishDetail for configurable item
    await page.getByLabel('Adicionar Limonada com Hortelã').click();
    await expect(page.getByLabel('Aumentar Limonada com Hortelã')).toBeVisible();

    await page.getByLabel('Adicionar Smash Duplo da Casa').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Ingredientes cadastrados')).toBeVisible();
    await expect(dialog.getByRole('button', { name: /^Adicionar/ })).toBeDisabled();
    await dialog.getByRole('radio', { name: /Triplo 270g/ }).check();
    await dialog.locator('button:has-text("Adicionar")').click();

    // 7. FloatingCart reacts and opens Cart Review
    const floatingCart = page.getByRole('button', { name: /2 itens na sacola/ });
    await expect(floatingCart).toBeVisible();
    await floatingCart.click();

    // 8-10. Demonstrative Checkout -> Simulated PaymentConfirmation
    await expect(page.getByText('Sua Sacola')).toBeVisible();
    const responsePromise = page.waitForResponse((response) =>
      response.request().method() === 'POST' && new URL(response.url()).pathname === '/api/prototype/orders/simulate'
    );
    const checkoutButton = page.getByRole('button', { name: 'Finalizar Pedido (Simulado)' });
    await expect(checkoutButton).toBeEnabled();
    await checkoutButton.evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
    const response = await responsePromise;
    expect(response.ok()).toBe(true);
    expect(await response.json()).toMatchObject({
      restaurant_id: 'rest-01',
      simulated: true,
      payment_executed: false,
      payment_status: 'SIMULATED_CONFIRMED',
      fulfillment_status: 'AWAITING_RESTAURANT_ACCEPTANCE',
    });
    await expect(page.getByText(/Simulação demonstrativa · sem cobrança real/)).toBeVisible();
    await expect(page.getByText(/Status operacional: aguardando aceite do restaurante/)).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Pedido #/ })).toBeFocused();
    expect(checkouts).toHaveLength(1);
  });

  test('requires a valid meal configuration and replaces the cart only with explicit consent', async ({ page }) => {
    await page.goto('/app');
    const openRestaurant = (name: string) => page.getByRole('article').filter({
      has: page.getByRole('heading', { name, exact: true }),
    }).getByRole('button', { name: /Ver cardápio/ });

    await openRestaurant('Brasa do Vale Burger').click();
    await page.getByLabel('Adicionar Limonada com Hortelã').click();
    const oneItem = page.getByRole('button', { name: /1 item na sacola/ });
    await expect(oneItem).toBeVisible();
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await openRestaurant('Marmitaria Raiz').click();

    const configureMeal = async () => {
      await page.getByLabel('Adicionar Marmita M Frango Grelhado').click();
      const dish = page.getByRole('dialog', { name: 'Marmita M Frango Grelhado' });
      const addButton = dish.getByRole('button', { name: /^Adicionar/ });
      await expect(dish.getByText('Escolha o acompanhamento')).toBeVisible();
      await expect(addButton).toBeDisabled();
      await dish.getByRole('radio', { name: 'Tamanho M', exact: true }).check();
      await expect(addButton).toBeDisabled();
      await dish.getByRole('radio', { name: 'Baião', exact: true }).check();
      await expect(addButton).toBeEnabled();
      await addButton.click();
    };

    await configureMeal();
    const conflict = page.getByRole('dialog', { name: 'Trocar de restaurante?' });
    await conflict.evaluate(async (dialog) => {
      await Promise.all(dialog.getAnimations({ subtree: true }).map((animation) => animation.finished));
    });
    expect((await auditAccessibility(page)).violations).toEqual([]);
    await expect(conflict.getByText(/Brasa do Vale Burger/)).toBeVisible();
    await expect(conflict.getByText(/Marmitaria Raiz/)).toBeVisible();
    await conflict.getByRole('button', { name: 'Manter sacola' }).click();
    await expect(conflict).toBeHidden();
    await expect(oneItem).toBeVisible();
    await oneItem.click();
    await expect(page.getByText('Limonada com Hortelã', { exact: true })).toBeVisible();
    await expect(page.getByText('Marmita M Frango Grelhado', { exact: true })).toHaveCount(0);

    await page.getByRole('tab', { name: 'Início', exact: true }).click();
    await openRestaurant('Marmitaria Raiz').click();
    await configureMeal();
    await conflict.getByRole('button', { name: 'Trocar sacola' }).click();
    await expect(conflict).toBeHidden();
    await expect(oneItem).toBeVisible();
    await oneItem.click();
    await expect(page.getByText('Marmita M Frango Grelhado', { exact: true })).toBeVisible();
    await expect(page.getByText('Limonada com Hortelã', { exact: true })).toHaveCount(0);
  });

  test('does not admit sold-out items or orders at a closed restaurant', async ({ page }) => {
    await page.goto('/app');
    await page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Brasa do Vale Burger' }) })
      .getByRole('button', { name: /Ver cardápio/ }).click();
    const soldOut = page.getByRole('article').filter({ hasText: 'Porção do dia' });
    await expect(soldOut).toContainText(/esgotad|indisponível/i);
    await expect(soldOut.getByRole('button', { name: 'Adicionar Porção do dia', disabled: false })).toHaveCount(0);
    await page.getByRole('button', { name: 'Voltar', exact: true }).click();
    await selectKomiCity(page, 'Russas');
    const closed = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Cozinha da Praça' }) });
    await expect(closed).toContainText(/fechad/i);
    await closed.getByRole('button', { name: /Ver (cardápio|detalhes)/ }).click();
    const dish = page.getByRole('article').filter({ hasText: 'Porção da casa' });
    await expect(dish).toBeVisible();
    await expect(dish.getByRole('button', { name: 'Adicionar Porção da casa', disabled: false })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /(?:item|itens) na sacola/ })).toHaveCount(0);
  });

  test('bottom tab bar does not overlap main content at bottom of page', async ({ page }) => {
    await page.goto('/app');
    const navBox = await page.locator('nav[aria-label="Navegação principal do aplicativo"]').boundingBox();
    expect(navBox).not.toBeNull();
    const mainPaddingBottom = await page.locator('main').evaluate((el) => parseFloat(getComputedStyle(el).paddingBottom));
    expect(mainPaddingBottom).toBeGreaterThanOrEqual(96);
  });

  test('protects /gestor, /admin, and /admin/campaigns behind authentication and shows error on invalid token', async ({ page }) => {
    for (const route of ['/gestor', '/admin', '/admin/campaigns']) {
      await page.goto(route);
      await expect(page.locator('input[type="password"]')).toBeVisible();
    }
    await page.goto('/gestor');
    await page.fill('input[type="password"]', 'invalid-token');
    await page.click('button[type="submit"]');
    await expect(page.getByText(/Acesso negado/i)).toBeVisible();
  });

  test('public landing pages load cleanly', async ({ page }) => {
    for (const route of ['/para-voce', '/parceiros', '/pdv', '/clube']) {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
    }
  });

  test('respects prefers-reduced-motion', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/app');
    const matches = await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    expect(matches).toBe(true);
    const bar = page.getByRole('navigation', { name: 'Navegação principal do aplicativo' });
    await bar.getByRole('tab', { name: 'Explorar' }).click();
    await expect(bar.getByRole('tab', { name: 'Explorar' })).toHaveAttribute('aria-selected', 'true');
    const durations = await bar.evaluate((nav) => [...nav.querySelectorAll('*')].flatMap((element) => {
      const style = getComputedStyle(element);
      return [...style.transitionDuration.split(','), ...style.animationDuration.split(',')].map((duration) => {
        const value = parseFloat(duration);
        return duration.trim().endsWith('ms') ? value : value * 1000;
      });
    }));
    expect(Math.max(...durations)).toBeLessThanOrEqual(0.01);
    await context.close();
  });

  test('accessibility audit (axe-core WCAG AA) on /app light and dark', async ({ page }) => {
    await page.goto('/app');
    const lightResults = await auditAccessibility(page);
    expect(lightResults.violations).toEqual([]);

    await page.getByRole('tab', { name: /Perfil/i }).click();
    await page.locator('button:has-text("Escuro")').click();
    await page.getByRole('tab', { name: /Início/i }).click();
    const darkResults = await auditAccessibility(page);
    expect(darkResults.violations).toEqual([]);
  });
});
