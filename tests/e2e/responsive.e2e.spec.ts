import { expect, test } from '../../src/fixtures/testFixtures';
import { BasketPage } from '../../src/pages/BasketPage';
import { HomePage } from '../../src/pages/HomePage';

test.describe('Mobile Viewport & Responsive Layout QA (390x844)', () => {
  test('renders product catalog cleanly on mobile without horizontal overflow', async ({
    authenticatedPage,
  }) => {
    const homePage = new HomePage(authenticatedPage);

    await test.step('Load catalog homepage on 390x844 mobile viewport', async () => {
      await homePage.goto();
      await expect(homePage.productCards.first()).toBeVisible();
    });

    await test.step('Assert zero horizontal layout overflow', async () => {
      const overflowPx = await authenticatedPage.evaluate(() => {
        return document.documentElement.scrollWidth - window.innerWidth;
      });
      expect(overflowPx).toBeLessThanOrEqual(1);
    });
  });

  test('supports mobile add-to-basket and basket checkout CTA visibility', async ({
    authenticatedPage,
  }) => {
    const homePage = new HomePage(authenticatedPage);
    const basketPage = new BasketPage(authenticatedPage);

    await test.step('Add product to basket from mobile catalog', async () => {
      await homePage.goto();
      await homePage.addProductToBasket('Apple Juice (1000ml)');
      await expect(homePage.basketNavButton).toContainText('1');
    });

    await test.step('Open basket and verify checkout CTA is accessible on mobile', async () => {
      await homePage.openBasket();
      await expect(basketPage.rowForProduct('Apple Juice (1000ml)')).toBeVisible();
      await expect(basketPage.checkoutButton).toBeVisible();
      await expect(basketPage.checkoutButton).toBeEnabled();
    });
  });
});
