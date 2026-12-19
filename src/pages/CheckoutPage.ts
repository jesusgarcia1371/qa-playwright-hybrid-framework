import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly radioOptions: Locator;
  readonly continueAddressButton: Locator;
  readonly continueDeliveryButton: Locator;
  readonly continuePaymentButton: Locator;
  readonly placeOrderButton: Locator;
  readonly orderConfirmationHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.radioOptions = page.locator('mat-radio-button');
    this.continueAddressButton = page.getByRole('button', { name: /Continue/i });
    this.continueDeliveryButton = page.getByLabel('Proceed to delivery method selection');
    this.continuePaymentButton = page.getByLabel('Proceed to review');
    this.placeOrderButton = page.locator('#checkoutButton');
    this.orderConfirmationHeading = page.locator('h1.confirmation');
  }

  async selectFirstAddressAndContinue(): Promise<void> {
    await this.page.waitForURL(/#\/address\/select/);
    await this.radioOptions.first().click();
    await this.continueAddressButton.click();
  }

  async selectFirstDeliveryAndContinue(): Promise<void> {
    await this.page.waitForURL(/#\/delivery-method/);
    await this.radioOptions.first().click();
    await this.continueDeliveryButton.click();
  }

  async selectFirstPaymentAndContinue(): Promise<void> {
    await this.page.waitForURL(/#\/payment\/shop/);
    await this.radioOptions.first().click();
    await this.continuePaymentButton.click();
  }

  async confirmOrder(): Promise<void> {
    await this.page.waitForURL(/#\/order-summary/);
    await this.placeOrderButton.click();
    await this.page.waitForURL(/#\/order-completion/);
  }
}
