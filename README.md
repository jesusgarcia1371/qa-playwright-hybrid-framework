# Hybrid QA Automation Framework (Playwright + TypeScript + Docker + CI/CD)

[![QA Automation Pipeline](https://github.com/YOUR_GITHUB_USERNAME/qa-playwright-hybrid-framework/actions/workflows/qa-pipeline.yml/badge.svg)](https://github.com/YOUR_GITHUB_USERNAME/qa-playwright-hybrid-framework/actions/workflows/qa-pipeline.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-1.52-2EAD33?logo=playwright&logoColor=white)
![Zod](https://img.shields.io/badge/Contract_Validation-Zod-3E67B1)
![Axe-Core](https://img.shields.io/badge/Accessibility-WCAG_2.1_AA-5A29E4)
![Docker](https://img.shields.io/badge/Target_App-Docker_Compose-2496ED?logo=docker&logoColor=white)

A production-grade, full-stack QA automation framework engineered around **OWASP Juice Shop** (deployed reproducibly via Docker). Rather than relying on brittle UI-only click scripts, this repository demonstrates **shift-left quality engineering**: API-first state seeding, strict runtime contract validation (**Zod**), network fault injection (`page.route`), automated **WCAG 2.1 AA** accessibility gating (**Axe-Core**), and parallel **GitHub Actions** CI/CD execution.

---

## Architecture Overview

```mermaid
flowchart LR
  CI["GitHub Actions CI/CD\n(Typecheck + Lint + Matrix Suites)"] --> PW["Playwright Test Runner\n(Parallel Workers + Custom Fixtures)"]

  subgraph Suites ["Test Layers (23 Automated Tests)"]
    API["API & Zod Contracts\n(12 specs)"]
    E2E["Hybrid E2E Flows\n(6 specs)"]
    RES["Network Resilience\n(3 specs)"]
    A11Y["WCAG 2.1 AA Audits\n(2 specs)"]
  end

  PW --> Suites
  Suites --> Clients["Typed API Clients + Zod Schemas\n(Auth, Products, Basket)"]
  Suites --> POM["Page Object Model\n(Semantic Locators)"]
  Clients --> App["OWASP Juice Shop\n(Docker Container :3000)"]
  POM --> App
  PW --> Reports["HTML Report + JUnit XML\n+ Failure Traces & Videos"]
```

---

## 30-Second Quick Start

**Prerequisites:** Node.js `20+` and Docker Desktop.

```bash
# 1. Install dependencies & Chromium browser
npm install
npx playwright install chromium

# 2. Spin up OWASP Juice Shop via Docker Compose (waits until healthy)
npm run app:up

# 3. Run the full suite (API + E2E + Resilience + Accessibility)
npx playwright test --project=api --project=e2e-chromium --project=accessibility

# 4. View interactive HTML report
npm run report
```

To tear down the local container after testing:
```bash
npm run app:down
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run app:up` | Starts OWASP Juice Shop in Docker and waits for the healthcheck to pass |
| `npm run app:down` | Stops and removes the Docker container |
| `npm run test:api` | Runs fast API functional, auth, and Zod contract tests (`< 3s`) |
| `npm run test:e2e` | Runs Hybrid E2E and Network Resilience specs on Chromium |
| `npm run test:e2e:all-browsers` | Runs E2E specs across Chromium and Firefox |
| `npm run test:a11y` | Runs automated WCAG 2.1 AA accessibility audits via `@axe-core/playwright` |
| `npm run typecheck` | Runs strict TypeScript compiler checks (`tsc --noEmit`) |
| `npm run lint` | Enforces code quality & Playwright best practices (bans `waitForTimeout`) |
| `npm run report` | Opens the latest Playwright HTML report |

---

## What Makes This Framework Production-Ready

### 1. Hybrid API-Seeded E2E Testing (Speed + Determinism)
Instead of spending 30+ seconds filling out registration, shipping address, and payment card forms through the browser before every checkout test, `testFixtures.ts` and `BasketApiClient` provision fresh, isolated state via REST APIs in `< 150ms` and inject auth tokens into the browser context. After UI checkout completes, the test cross-verifies that the backend basket (`GET /rest/basket/:id`) was properly cleared.

### 2. Strict Runtime Contract Validation (`Zod`)
Every API client parses responses through strict Zod schemas (`src/api/schemas/`). If the backend silently drops a field, alters a data type, or breaks pagination shape, the test fails immediately with a detailed contract diff.

### 3. Network Fault Injection & Resilience Testing
Using `page.route()`, `tests/e2e/resilience.e2e.spec.ts` deterministically simulates upstream outages (`HTTP 500`), empty catalog payloads, and `HTTP 401` auth rejections without touching backend code—verifying graceful degradation in the SPA.

### 4. Accessibility Baseline Gating (`@axe-core/playwright`)
Automated WCAG 2.1 A/AA audits run in CI and attach full JSON violation reports to Playwright's HTML output. A real critical defect discovered in Juice Shop (`BUG-001`, unlabeled search input violating WCAG 4.1.2) is tracked via a targeted baseline exclusion so CI blocks any **new** critical accessibility regressions.

### 5. Zero-Flake Engineering Discipline
* **Atomic Test Isolation:** `TestDataFactory` generates unique credentials and addresses per test so all suites run with `fullyParallel: true`.
* **Enforced No-Sleep Rule:** `eslint-plugin-playwright` rejects `page.waitForTimeout()` as a lint error.
* **Synchronization Over Guessing:** Network-driven dropdowns synchronize on API responses (`waitForResponse`) and semantic ARIA locators (`getByRole`, `getByLabel`).
* **Distroless Docker Healthcheck:** Configured explicitly with `/nodejs/bin/node` after verifying the target image's distroless runtime.

---

## QA Engineering Documentation (`docs/`)

This repository includes full QA lifecycle artifacts alongside the automation code:

* **[Risk-Based Test Strategy](docs/test-strategy.md):** Test pyramid rationale, risk matrix, anti-flakiness rules, and CI/CD merge gates.
* **[Test Case Traceability Matrix](docs/test-cases.md):** Complete mapping of all 23 test cases (`TC-API-01` through `TC-A11Y-02`) by technique and priority.
* **[Observed Defect Reports](docs/bug-reports.md):** Three real, developer-ready bug reports discovered live against OWASP Juice Shop `v20.5.0` (WCAG 4.1.2 critical a11y bug, inconsistent `/whoami` Bearer auth behavior, and silent HTTP 500 UI failure).

---

## Project Structure

```text
qa-playwright-hybrid-framework/
├── .github/workflows/qa-pipeline.yml   # Static analysis + parallel CI matrix + artifacts
├── docs/                               # Test strategy, traceability matrix, real bug reports
├── src/
│   ├── api/
│   │   ├── clients/                    # Typed REST clients (Auth, Products, Basket)
│   │   └── schemas/                    # Strict Zod response contract schemas
│   ├── config/env.ts                   # Centralized environment config
│   ├── data/testDataFactory.ts         # Collision-free dynamic data generators
│   ├── fixtures/testFixtures.ts        # Custom Playwright fixtures & API auth injection
│   └── pages/                          # Page Object Model (Home, Login, Basket, Checkout)
├── tests/
│   ├── api/                            # 12 API functional, auth & contract specs
│   ├── e2e/                            # 9 Hybrid E2E & Network Resilience specs
│   └── accessibility/                  # 2 WCAG 2.1 AA Axe-Core audit specs
├── docker-compose.yml                  # Reproducible OWASP Juice Shop container
├── eslint.config.mjs                   # TypeScript + Playwright lint rules
└── playwright.config.ts                # Multi-project config, traces, HTML & JUnit reporters
```

---

## Known Trade-offs & Future Enhancements

* **Cross-browser CI scope:** Firefox is configured as a Playwright project (`npm run test:e2e:all-browsers`) and kept optional in PR CI to keep feedback loops fast, while scheduled nightly/weekly pipelines can expand browser coverage.
* **Next steps:** Adding visual regression snapshots for critical checkout screens and pairing this repository with a dedicated **k6** performance guardrail suite.
