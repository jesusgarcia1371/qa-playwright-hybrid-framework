import { expect, test } from '../../src/fixtures/testFixtures';
import { TestDataFactory } from '../../src/data/testDataFactory';

test.describe('Authentication E2E Flows', () => {
  test('allows a new user to register and sign in through the UI', async ({
    loginPage,
    page,
  }) => {
    const user = TestDataFactory.createUser('e2e.reg');

    await loginPage.gotoRegister();
    await loginPage.register(user);

    await expect(page).toHaveURL(/#\/login/);
    await loginPage.login(user.email, user.password);

    await expect(page).toHaveURL(/#\/search/);
    await loginPage.openAccountMenu();
    await expect(loginPage.logoutMenuOption).toBeVisible();
  });

  test('displays error feedback when signing in with invalid credentials', async ({
    loginPage,
    page,
  }) => {
    await loginPage.gotoLogin();
    await loginPage.login('unknown.qa.user@example.com', 'InvalidPassword!123');

    await expect(loginPage.loginErrorBanner).toBeVisible();
    await expect(loginPage.loginErrorBanner).toContainText(/invalid email or password/i);
    await expect(page).toHaveURL(/#\/login/);
  });
});
