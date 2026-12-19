import { expect, test } from '../../src/fixtures/testFixtures';
import { HomePage } from '../../src/pages/HomePage';

test.describe('Product Catalog & Search E2E', () => {
  test('filters products by keyword and opens product detail modal', async ({
    authenticatedPage,
  }) => {
    const homePage = new HomePage(authenticatedPage);
    await homePage.goto();

    await homePage.searchFor('Apple Juice');

    await expect(homePage.searchResultsHeading).toHaveText('Apple Juice');
    await expect(homePage.productCardByName('Apple Juice (1000ml)')).toBeVisible();

    await homePage.openProductDetails('Apple Juice (1000ml)');
    await expect(homePage.productDialog).toContainText('Apple Juice (1000ml)');
    await expect(homePage.productDialog).toContainText('1.99');

    await homePage.closeProductDialog();
    await expect(homePage.productDialog).toBeHidden();
  });

  test('shows empty state when search yields no matching products', async ({
    authenticatedPage,
  }) => {
    const homePage = new HomePage(authenticatedPage);
    await homePage.goto();

    await homePage.searchFor('definitely-not-a-juice-9999');

    await expect(homePage.emptyResultsMessage).toBeVisible();
    await expect(homePage.productCards).toHaveCount(0);
  });
});
