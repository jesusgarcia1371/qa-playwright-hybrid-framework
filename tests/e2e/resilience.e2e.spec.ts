import { expect, test } from '../../src/fixtures/testFixtures';
import { HomePage } from '../../src/pages/HomePage';

test.describe('Frontend Resilience & Network Fault Injection', () => {
  test('gracefully handles HTTP 500 from catalog API without crashing the SPA', async ({
    authenticatedPage,
  }) => {
    await authenticatedPage.route('**/rest/products/search**', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Simulated upstream database outage' }),
      })
    );

    const homePage = new HomePage(authenticatedPage);
    await homePage.goto();

    await expect(homePage.accountMenuButton).toBeVisible();
    await expect(homePage.productCards).toHaveCount(0);
  });

  test('renders empty catalog state when search API returns an empty product list', async ({
    authenticatedPage,
  }) => {
    await authenticatedPage.route('**/rest/products/search?q=mango*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'success', data: [] }),
      })
    );

    const homePage = new HomePage(authenticatedPage);
    await homePage.goto();
    await homePage.searchFor('mango');

    await expect(homePage.emptyResultsMessage).toBeVisible();
    await expect(homePage.productCards).toHaveCount(0);
  });

  test('displays login error banner when auth endpoint returns mocked 401', async ({
    loginPage,
    page,
  }) => {
    await page.route('**/rest/user/login', (route) =>
      route.fulfill({
        status: 401,
        contentType: 'text/plain',
        body: 'Invalid email or password.',
      })
    );

    await loginPage.gotoLogin();
    await loginPage.login('resilience.test@example.com', 'AnyPassword!123');

    await expect(loginPage.loginErrorBanner).toBeVisible();
    await expect(loginPage.loginErrorBanner).toContainText(/invalid email or password/i);
  });
});
