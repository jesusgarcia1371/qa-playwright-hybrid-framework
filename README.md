# qa-playwright-hybrid-framework

[![CI](https://github.com/jesusgarcia1371/qa-playwright-hybrid-framework/actions/workflows/qa-pipeline.yml/badge.svg)](https://github.com/jesusgarcia1371/qa-playwright-hybrid-framework/actions/workflows/qa-pipeline.yml)
[![Live Report](https://img.shields.io/badge/HTML_Report-Live-2EAD33)](https://jesusgarcia1371.github.io/qa-playwright-hybrid-framework/)

End-to-end and API test suite for [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) built with Playwright and TypeScript.

Rather than running every setup step through browser forms, tests create isolated users, addresses, payment cards, and basket items through the REST API (`src/api/clients/`), inject the session into the browser fixture, and focus UI assertions on the checkout and storefront flows.

- **Latest HTML report (merged across all shards & browsers):** https://jesusgarcia1371.github.io/qa-playwright-hybrid-framework/

## Setup

Requires Node.js 20+ and Docker.

```bash
npm install
npx playwright install chromium firefox
npm run app:up
npm test
```

Open the HTML report locally:

```bash
npm run report
```

Stop the container when done:

```bash
npm run app:down
```

## Suites

| Command | Scope |
| :--- | :--- |
| `npm run test:api` | Auth, catalog search, and basket CRUD with Zod response validation |
| `npm run test:security` | Baseline HTTP headers, tampered JWT rejection (`401`), cross-user basket write isolation |
| `npm run test:e2e` | Registration/login, search modal, hybrid checkout, and `page.route` fault injection (`500`, `401`, empty list) on Chromium |
| `npm run test:e2e:firefox` | Same E2E + resilience specs on Firefox |
| `npm run test:mobile` | `390x844` mobile layout overflow check (`scrollWidth <= innerWidth`) and mobile basket flow |
| `npm run test:a11y` | WCAG 2.1 A/AA scans with `@axe-core/playwright` |
| `npm run typecheck` / `npm run lint` | Strict TypeScript + ESLint (`waitForTimeout` disallowed) |

## Implementation notes

- **Distroless healthcheck:** `bkimminich/juice-shop` is a distroless image without `/bin/sh` or `node` in `$PATH`. `docker-compose.yml` invokes `/nodejs/bin/node` directly via exec-form healthcheck.
- **Accessibility baseline (`BUG-001`):** Axe catches a critical missing-label violation on Juice Shop's global `#searchQuery input`. That specific node is excluded in `tests/accessibility/a11y.spec.ts` so CI still fails on any new critical WCAG regression.
- **CI sharding & reporting:** GitHub Actions runs Chromium E2E across two shards (`--shard=1/2`, `--shard=2/2`) alongside Firefox, API, Security, Mobile, and A11y jobs. A custom reporter (`src/reporters/sloReporter.ts`) writes per-suite duration budgets to `test-results/qa-metrics.json`, and `scripts/generate-ci-summary.mjs` builds the summary table in GitHub Actions before publishing the merged Playwright HTML report to GitHub Pages.

## Repository layout

```text
.github/workflows/qa-pipeline.yml   CI matrix, blob merge, GitHub Pages deploy
docs/                               Test strategy, ADRs, test cases, observed bug reports
scripts/generate-ci-summary.mjs     Aggregates shard telemetry into GitHub Step Summary
src/api/                            Typed REST clients and Zod schemas
src/data/testDataFactory.ts         Per-test unique user/address generators
src/fixtures/testFixtures.ts        Playwright fixtures with API session seeding
src/pages/                          Page objects (Home, Login, Basket, Checkout)
src/reporters/sloReporter.ts        Custom Playwright duration/flake reporter
tests/                              api/, e2e/, security/, accessibility/
```

## Docs

- [Test Strategy](docs/test-strategy.md)
- [Architecture Decisions (ADRs)](docs/architecture-decisions.md)
- [Test Case Matrix](docs/test-cases.md)
- [Observed Bugs in Juice Shop v20.5.0](docs/bug-reports.md)
