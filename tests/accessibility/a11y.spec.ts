import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../../src/fixtures/testFixtures';
import { HomePage } from '../../src/pages/HomePage';

/**
 * Known third-party accessibility baseline tracked in docs/bug-reports.md (BUG-001):
 * OWASP Juice Shop's header search input (#searchQuery input) lacks an accessible label
 * (WCAG 4.1.2). Excluding this single known node allows CI to act as a strict regression
 * gate that blocks any NEW critical WCAG 2.1 AA violations.
 */
const KNOWN_BUG_001_SELECTOR = '#searchQuery input';

test.describe('Automated Accessibility Audits (WCAG 2.1 AA)', () => {
  test('catalog homepage introduces zero new critical WCAG 2.1 AA violations', async ({
    authenticatedPage,
  }, testInfo) => {
    const homePage = new HomePage(authenticatedPage);
    await homePage.goto();
    await expect(homePage.productCards.first()).toBeVisible();

    const scanResults = await new AxeBuilder({ page: authenticatedPage })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .exclude(KNOWN_BUG_001_SELECTOR)
      .analyze();

    await testInfo.attach('a11y-home-report.json', {
      body: JSON.stringify(scanResults.violations, null, 2),
      contentType: 'application/json',
    });

    const criticalViolations = scanResults.violations.filter(
      (v) => v.impact === 'critical'
    );

    expect(
      criticalViolations,
      `Found new critical a11y violations: ${JSON.stringify(
        criticalViolations.map((v) => ({ id: v.id, nodes: v.nodes.length }))
      )}`
    ).toEqual([]);
  });

  test('login page introduces zero new critical WCAG 2.1 AA violations', async ({
    loginPage,
    page,
  }, testInfo) => {
    await loginPage.gotoLogin();
    await expect(loginPage.loginButton).toBeVisible();

    const scanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .exclude(KNOWN_BUG_001_SELECTOR)
      .analyze();

    await testInfo.attach('a11y-login-report.json', {
      body: JSON.stringify(scanResults.violations, null, 2),
      contentType: 'application/json',
    });

    const criticalViolations = scanResults.violations.filter(
      (v) => v.impact === 'critical'
    );

    expect(
      criticalViolations,
      `Found new critical a11y violations: ${JSON.stringify(
        criticalViolations.map((v) => ({ id: v.id, nodes: v.nodes.length }))
      )}`
    ).toEqual([]);
  });
});
