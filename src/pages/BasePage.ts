import { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  readonly accountMenuButton: Locator;
  readonly loginMenuOption: Locator;
  readonly logoutMenuOption: Locator;
  readonly basketNavButton: Locator;
  readonly searchIconButton: Locator;
  readonly searchInput: Locator;

  constructor(protected readonly page: Page) {
    this.accountMenuButton = page.locator('#navbarAccount');
    this.loginMenuOption = page.locator('#navbarLoginButton');
    this.logoutMenuOption = page.locator('#navbarLogoutButton');
    this.basketNavButton = page.getByRole('button', { name: 'Show the shopping cart' });
    this.searchIconButton = page.locator('#searchQuery');
    this.searchInput = page.locator('#searchQuery input');
  }

  /**
   * Dismisses first-visit onboarding overlays if they are visible.
   * When using the authenticatedPage fixture, cookies pre-dismiss them automatically.
   */
  async dismissOverlaysIfPresent(): Promise<void> {
    const welcomeClose = this.page.getByRole('button', { name: 'Close Welcome Banner' });
    if (await welcomeClose.isVisible({ timeout: 1_500 }).catch(() => false)) {
      await welcomeClose.click();
    }

    const cookieDismiss = this.page.getByLabel('dismiss cookie message');
    if (await cookieDismiss.isVisible({ timeout: 1_000 }).catch(() => false)) {
      await cookieDismiss.click();
    }
  }

  async openAccountMenu(): Promise<void> {
    await this.accountMenuButton.click();
  }

  async openBasket(): Promise<void> {
    await this.basketNavButton.click();
  }

  async searchFor(term: string): Promise<void> {
    await this.searchIconButton.click();
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }
}
