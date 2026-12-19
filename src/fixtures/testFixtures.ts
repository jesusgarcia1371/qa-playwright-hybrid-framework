import { test as base, Page } from '@playwright/test';
import { AuthApiClient, AuthSession } from '../api/clients/AuthApiClient';
import { BasketApiClient } from '../api/clients/BasketApiClient';
import { ProductsApiClient } from '../api/clients/ProductsApiClient';
import { TestDataFactory } from '../data/testDataFactory';
import { BasketPage } from '../pages/BasketPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';

type QaFixtures = {
  authApi: AuthApiClient;
  productsApi: ProductsApiClient;
  basketApi: BasketApiClient;
  homePage: HomePage;
  loginPage: LoginPage;
  basketPage: BasketPage;
  checkoutPage: CheckoutPage;
  authenticatedSession: AuthSession;
  authenticatedPage: Page;
};

/**
 * Custom Playwright test fixtures providing typed API clients, Page Objects,
 * and an API-seeded authenticated browser context for fast, isolated E2E tests.
 */
export const test = base.extend<QaFixtures>({
  authApi: async ({ request }, use) => {
    await use(new AuthApiClient(request));
  },

  productsApi: async ({ request }, use) => {
    await use(new ProductsApiClient(request));
  },

  basketApi: async ({ request }, use) => {
    await use(new BasketApiClient(request));
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  loginPage: async ({ page }, use) => {
    await page.addInitScript(() => {
      document.cookie = 'welcomebanner_status=dismiss; path=/';
      document.cookie = 'cookieconsent_status=dismiss; path=/';
    });
    await use(new LoginPage(page));
  },

  basketPage: async ({ page }, use) => {
    await use(new BasketPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  authenticatedSession: async ({ authApi }, use) => {
    const user = TestDataFactory.createUser();
    const session = await authApi.registerAndAuthenticate(user);
    await use(session);
  },

  authenticatedPage: async ({ page, authenticatedSession }, use) => {
    await page.addInitScript(
      ({ token, basketId }) => {
        localStorage.setItem('token', token);
        sessionStorage.setItem('bid', String(basketId));
        document.cookie = `token=${token}; path=/`;
        document.cookie = 'welcomebanner_status=dismiss; path=/';
        document.cookie = 'cookieconsent_status=dismiss; path=/';
      },
      {
        token: authenticatedSession.token,
        basketId: authenticatedSession.basketId,
      }
    );
    await use(page);
  },
});

export { expect } from '@playwright/test';
