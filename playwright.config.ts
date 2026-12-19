import { defineConfig, devices, ReporterDescription } from '@playwright/test';
import { env } from './src/config/env';

const reporters: ReporterDescription[] = [
  ['list'],
  ['./src/reporters/sloReporter.ts'],
  ['junit', { outputFile: 'test-results/junit-report.xml' }],
];

if (env.isCI) {
  reporters.push(['blob', { outputDir: 'blob-report' }]);
} else {
  reporters.push(['html', { outputFolder: 'playwright-report', open: 'never' }]);
}

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: env.isCI,
  retries: env.isCI ? 2 : 0,
  workers: env.isCI ? 3 : 4,
  timeout: 30_000,
  expect: {
    timeout: 10_000,
  },
  reporter: reporters,
  use: {
    baseURL: env.baseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },
  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        extraHTTPHeaders: {
          Accept: 'application/json',
        },
      },
    },
    {
      name: 'security',
      testDir: './tests/security',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'e2e-chromium',
      testDir: './tests/e2e',
      testIgnore: /responsive\.e2e\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'e2e-firefox',
      testDir: './tests/e2e',
      testIgnore: /responsive\.e2e\.spec\.ts/,
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'mobile-responsive',
      testDir: './tests/e2e',
      testMatch: /responsive\.e2e\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'accessibility',
      testDir: './tests/accessibility',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
