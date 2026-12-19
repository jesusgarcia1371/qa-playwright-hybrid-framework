import { Locator, Page } from '@playwright/test';
import { TestUser } from '../data/testDataFactory';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  // Login controls
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly loginErrorBanner: Locator;
  readonly registerLink: Locator;

  // Registration controls
  readonly registerEmailInput: Locator;
  readonly registerPasswordInput: Locator;
  readonly repeatPasswordInput: Locator;
  readonly securityQuestionSelect: Locator;
  readonly securityAnswerInput: Locator;
  readonly registerSubmitButton: Locator;
  readonly snackBar: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#loginButton');
    this.loginErrorBanner = page.locator('.error');
    this.registerLink = page.getByRole('link', { name: 'Not yet a customer?' });

    this.registerEmailInput = page.locator('#emailControl');
    this.registerPasswordInput = page.locator('#passwordControl');
    this.repeatPasswordInput = page.locator('#repeatPasswordControl');
    this.securityQuestionSelect = page.locator('#securityQuestionControl');
    this.securityAnswerInput = page.locator('#securityAnswerControl');
    this.registerSubmitButton = page.locator('#registerButton');
    this.snackBar = page.locator('mat-snack-bar-container, simple-snack-bar');
  }

  async gotoLogin(): Promise<void> {
    await this.page.goto('/#/login');
    await this.dismissOverlaysIfPresent();
  }

  async gotoRegister(): Promise<void> {
    const questionsResponse = this.page.waitForResponse(
      (res) => res.url().includes('/api/SecurityQuestions') && res.status() === 200
    );
    await this.page.goto('/#/register');
    await questionsResponse;
    await this.dismissOverlaysIfPresent();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async register(user: TestUser): Promise<void> {
    await this.registerEmailInput.fill(user.email);
    await this.registerPasswordInput.fill(user.password);
    await this.repeatPasswordInput.fill(user.password);
    await this.securityQuestionSelect.click();
    await this.page.getByRole('option').first().click();
    await this.securityAnswerInput.fill(user.securityAnswer);
    await this.registerSubmitButton.click();
  }
}
