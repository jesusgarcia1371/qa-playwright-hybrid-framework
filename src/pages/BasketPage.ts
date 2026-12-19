import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class BasketPage extends BasePage {
  readonly basketCard: Locator;
  readonly basketRows: Locator;
  readonly totalPrice: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.basketCard = page.locator('mat-card').first();
    this.basketRows = page.locator('mat-row');
    this.totalPrice = page.locator('#price');
    this.checkoutButton = page.locator('#checkoutButton');
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/basket');
    await this.dismissOverlaysIfPresent();
  }

  rowForProduct(productName: string): Locator {
    return this.basketRows.filter({ hasText: productName }).first();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
