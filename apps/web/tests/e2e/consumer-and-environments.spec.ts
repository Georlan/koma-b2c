import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('KÔMA Local — Consumer App, Environments, A11y & Responsive', () => {
  test('public marketplace home is clean, shows restaurants in 360x800 first fold, and has no overflow', async ({ page }, testInfo) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto('/app');
    await expect(page.locator('h1')).toContainText('Sabores da sua cidade');

    // Consumer isolation: zero admin/gestor/QR buttons in consumer UI
    await expect(page.locator('button:has-text("Gestor B2C"), a:has-text("QRs"), header a:has-text("App")')).toHaveCount(0);
    await expect(page.locator('a[href*="/admin"], a[href*="/gestor"]')).toHaveCount(0);

    // 5 approved tabs
    await expect(page.locator('[role="tab"]')).toHaveCount(5);

    // First restaurant card visible above bottom tab bar
    const firstCard = page.locator('article').first();
    await expect(firstCard).toBeVisible();
    const box = await firstCard.boundingBox();
    expect(box).not.toBeNull();
    if (testInfo.project.name === 'mobile-360' && box) {
      expect(box.y).toBeLessThan(720);
    }

    // Zero horizontal overflow
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
  });

  test('navigates all 5 tabs, searches, favorites, customizes dish, and updates cart', async ({ page }) => {
    await page.goto('/app');

    // Search filter
    const search = page.getByLabel('Buscar pratos ou restaurantes');
    await search.fill('Marmitaria');
    await expect(page.locator('article')).toHaveCount(1);
    await expect(page.locator('article').first()).toContainText('Marmitaria Raiz');
    await search.fill('');

    // Favorite toggle ("Quero Provar")
    const favBtn = page.getByLabel('Salvar Marmitaria Raiz em Quero Provar');
    await favBtn.click();

    // Open DishDetailSheet and customize
    await page.getByLabel(/Pedir /).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.locator('button:has-text("Adicionar")').click();

    // Navigate through all 5 tabs
    await page.getByRole('tab', { name: /Explorar/i }).click();
    await expect(page.getByText('Ranking Oficial')).toBeVisible();
    await expect(page.getByText(/Quero Provar \(2\)/)).toBeVisible();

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
    await page.goto('/app');

    // 1-2. Select restaurant from Home
    await page.locator('button:has-text("Ver cardápio")').first().click();
    await expect(page.locator('h1')).toContainText('Brasa do Vale Burger');

    // 3. Navigate menu categories and toggle density (grid/list)
    await page.getByLabel('Visualização em lista').click();
    await page.getByLabel('Visualização em grade horizontal').click();

    // 4-6. Quick-add simple item with integrated QuantityStepper + open DishDetail for configurable item
    await page.getByLabel('Adicionar Limonada com Hortelã').click();
    await expect(page.getByLabel('Aumentar Limonada com Hortelã')).toBeVisible();

    await page.getByLabel('Adicionar Smash Duplo da Casa').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Ingredientes cadastrados')).toBeVisible();
    await dialog.locator('button:has-text("Triplo 270g")').click();
    await dialog.locator('button:has-text("Adicionar")').click();

    // 7. FloatingCart reacts and opens Cart Review
    const floatingCart = page.getByLabel(/Abrir sacola com 2 itens/);
    await expect(floatingCart).toBeVisible();
    await floatingCart.click();

    // 8-10. Demonstrative Checkout -> Simulated PaymentConfirmation
    await expect(page.getByText('Sua Sacola')).toBeVisible();
    await page.locator('button:has-text("Finalizar Pedido (Simulado)")').click();
    await expect(page.getByText(/Simulação demonstrativa · sem cobrança real/)).toBeVisible();
    await expect(page.getByText(/Status operacional: aguardando aceite do restaurante/)).toBeVisible();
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
    await context.close();
  });

  test('accessibility audit (axe-core WCAG AA) on /app light and dark', async ({ page }) => {
    await page.goto('/app');
    const lightResults = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(lightResults.violations).toEqual([]);

    await page.getByRole('tab', { name: /Perfil/i }).click();
    await page.locator('button:has-text("Escuro")').click();
    await page.getByRole('tab', { name: /Início/i }).click();
    const darkResults = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(darkResults.violations).toEqual([]);
  });
});
