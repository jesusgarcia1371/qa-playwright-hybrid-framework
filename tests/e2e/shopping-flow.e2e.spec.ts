import { expect, test } from '../../src/fixtures/testFixtures';
import { TestDataFactory } from '../../src/data/testDataFactory';
import { BasketPage } from '../../src/pages/BasketPage';
import { CheckoutPage } from '../../src/pages/CheckoutPage';
import { HomePage } from '../../src/pages/HomePage';

test.describe('Hybrid Shopping & Checkout Flows (API Setup + UI Verification)', () => {
  test('adds product via UI and cross-verifies persistence in both UI and backend API', async ({
    authenticatedPage,
    authenticatedSession,
    basketApi,
  }) => {
    const homePage = new HomePage(authenticatedPage);
    const basketPage = new BasketPage(authenticatedPage);

    await test.step('Add Apple Juice to basket from storefront UI', async () => {
      await homePage.goto();
      await homePage.addProductToBasket('Apple Juice (1000ml)');
      await expect(homePage.basketNavButton).toContainText('1');
    });

    await test.step('Cross-verify persisted basket item directly via REST API', async () => {
      const backendBasket = await basketApi.getBasket(
        authenticatedSession.basketId,
        authenticatedSession.token
      );
      expect(backendBasket.data.Products).toHaveLength(1);
      expect(backendBasket.data.Products[0].name).toBe('Apple Juice (1000ml)');
    });

    await test.step('Verify item row and calculated total in Basket UI', async () => {
      await homePage.openBasket();
      await expect(basketPage.rowForProduct('Apple Juice (1000ml)')).toBeVisible();
      await expect(basketPage.totalPrice).toContainText('1.99');
    });
  });

  test('completes full checkout flow with API-seeded basket, address, and card', async ({
    authenticatedPage,
    authenticatedSession,
    productsApi,
    basketApi,
  }) => {
    let productName = '';

    await test.step('Seed basket item, shipping address, and payment card via REST API', async () => {
      const catalog = await productsApi.search('Apple Juice');
      const product = catalog.data[0];
      productName = product.name;

      await Promise.all([
        basketApi.addItem(
          authenticatedSession.basketId,
          product.id,
          1,
          authenticatedSession.token
        ),
        basketApi.createAddress(
          TestDataFactory.createShippingAddress(),
          authenticatedSession.token
        ),
        basketApi.createPaymentCard(
          TestDataFactory.createPaymentCard(),
          authenticatedSession.token
        ),
      ]);
    });

    const basketPage = new BasketPage(authenticatedPage);
    const checkoutPage = new CheckoutPage(authenticatedPage);

    await test.step('Complete multi-step checkout wizard in UI', async () => {
      await basketPage.goto();
      await expect(basketPage.rowForProduct(productName)).toBeVisible();
      await basketPage.proceedToCheckout();

      await checkoutPage.selectFirstAddressAndContinue();
      await checkoutPage.selectFirstDeliveryAndContinue();
      await checkoutPage.selectFirstPaymentAndContinue();
      await checkoutPage.confirmOrder();

      await expect(checkoutPage.orderConfirmationHeading).toBeVisible();
      await expect(checkoutPage.orderConfirmationHeading).toContainText(
        /thank you for your purchase/i
      );
    });

    await test.step('Verify backend basket is cleared after order completion', async () => {
      const postOrderBasket = await basketApi.getBasket(
        authenticatedSession.basketId,
        authenticatedSession.token
      );
      expect(postOrderBasket.data.Products).toHaveLength(0);
    });
  });
});
