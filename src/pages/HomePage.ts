import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly productCards: Locator;
  readonly searchResultsHeading: Locator;
  readonly emptyResultsMessage: Locator;
  readonly productDialog: Locator;
  readonly closeDialogButton: Locator;
  readonly snackBar: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page
      .locator('mat-card')
      .filter({ has: page.getByLabel('Click for more information about the product') });
    this.searchResultsHeading = page.locator('#searchValue');
    this.emptyResultsMessage = page.getByText('No results found');
    this.productDialog = page.locator('mat-dialog-container');
    this.closeDialogButton = this.productDialog.getByRole('button', { name: /Close/i });
    this.snackBar = page.locator('mat-snack-bar-container, simple-snack-bar');
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/search');
    await this.dismissOverlaysIfPresent();
  }

  productCardByName(productName: string): Locator {
    return this.productCards.filter({ hasText: productName }).first();
  }

  async openProductDetails(productName: string): Promise<void> {
    const card = this.productCardByName(productName);
    await card.getByLabel('Click for more information about the product').click();
    await this.productDialog.waitFor({ state: 'visible' });
  }

  async addProductToBasket(productName: string): Promise<void> {
    const card = this.productCardByName(productName);
    await card.getByRole('button', { name: 'Add to Basket' }).click();
  }

  async closeProductDialog(): Promise<void> {
    await this.closeDialogButton.click();
    await this.productDialog.waitFor({ state: 'hidden' });
  }
}
