# Hybrid QA Automation Framework (Playwright + TypeScript + Docker + CI/CD)

[![QA Automation Pipeline](https://github.com/jesusgarcia1371/qa-playwright-hybrid-framework/actions/workflows/qa-pipeline.yml/badge.svg)](https://github.com/jesusgarcia1371/qa-playwright-hybrid-framework/actions/workflows/qa-pipeline.yml)
[![Live Test Report](https://img.shields.io/badge/Live_HTML_Report-GitHub_Pages-2EAD33?logo=playwright&logoColor=white)](https://jesusgarcia1371.github.io/qa-playwright-hybrid-framework/)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Zod](https://img.shields.io/badge/Contract_Validation-Zod-3E67B1)
![Axe-Core](https://img.shields.io/badge/Accessibility-WCAG_2.1_AA-5A29E4)
![Docker](https://img.shields.io/badge/Target_App-Docker_Compose-2496ED?logo=docker&logoColor=white)

> **[View the Live Interactive Playwright Report (GitHub Pages)](https://jesusgarcia1371.github.io/qa-playwright-hybrid-framework/)** — auto-merged across all sharded Chromium, Firefox, API, Security, Mobile Responsive, and WCAG Accessibility runs on every push to `main`.

A production-grade, full-stack QA automation framework engineered around **OWASP Juice Shop** (deployed reproducibly via Docker). Rather than relying on brittle UI-only scripts, this repository demonstrates **shift-left quality engineering**: API-first state seeding, strict runtime contract validation (**Zod**), network fault injection (`page.route`), **OWASP shift-left security checks**, **mobile viewport layout verification**, automated **WCAG 2.1 AA** accessibility gating (**Axe-Core**), a **custom SLO/Flake Telemetry Playwright Reporter**, and sharded **GitHub Actions** CI/CD with live report publishing.

---

## Architecture Overview

```mermaid
flowchart LR
  CI["GitHub Actions CI/CD\n(Typecheck + Lint + 7-Job Parallel Matrix)"] --> PW["Playwright Runner\n(Sharding 1/2 & 2/2 + Custom Fixtures)"]

  subgraph Suites ["6 Quality Layers (38 Executions across Chromium & Firefox)"]
    API["API & Zod Contracts\n(12 specs)"]
    SEC["Shift-Left Security\n(4 specs)"]
    E2E["Hybrid E2E + Resilience\n(9 specs × 2 browsers)"]
    MOB["Mobile Responsive\n(2 specs @ 390x844)"]
    A11Y["WCAG 2.1 AA Audits\n(2 specs)"]
  end

  PW --> Suites
  Suites --> Clients["Typed API Clients + Zod Schemas"]
  Suites --> POM["Page Object Model + test.step()"]
  Clients --> App["OWASP Juice Shop\n(Docker Container :3000)"]
  POM --> App
  PW --> SLO["Custom SLO Reporter\n(qa-metrics.json + Step Summary)"]
  PW --> Merge["Blob Merge -> Live GitHub Pages Report"]
```

---

## 30-Second Quick Start

**Prerequisites:** Node.js `20+` and Docker Desktop.

```bash
# 1. Install dependencies & browsers
npm install
npx playwright install chromium firefox

# 2. Spin up OWASP Juice Shop via Docker Compose (waits until healthy)
npm run app:up

# 3. Run the entire suite across all 6 quality layers & browsers
npm test

# 4. View interactive HTML report locally
npm run report
```

To tear down the local container:
```bash
npm run app:down
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run app:up` | Starts OWASP Juice Shop in Docker and waits for the healthcheck |
| `npm run app:down` | Stops and removes the Docker container |
| `npm test` | Runs all 6 suites across Chromium, Firefox, Mobile, API, Security & A11y |
| `npm run test:api` | Runs fast API functional, auth, and Zod contract tests (`< 3s`) |
| `npm run test:security` | Runs Shift-Left HTTP security header, JWT tampering & IDOR write-isolation checks |
| `npm run test:e2e` | Runs Hybrid E2E and Network Resilience specs on Chromium |
| `npm run test:e2e:firefox` | Runs Hybrid E2E and Network Resilience specs on Firefox |
| `npm run test:mobile` | Runs Mobile viewport (`390x844`) overflow & checkout CTA checks |
| `npm run test:a11y` | Runs automated WCAG 2.1 AA accessibility audits via `@axe-core/playwright` |
| `npm run typecheck` | Runs strict TypeScript compiler checks (`tsc --noEmit`) |
| `npm run lint` | Enforces code quality & Playwright best practices (bans `waitForTimeout`) |
| `npm run report` | Opens the latest local Playwright HTML report |

---

## Engineering Highlights (What Sets This Framework Apart)

### 1. Sharded Cross-Browser CI + Live Merged Report (GitHub Pages)
CI executes 7 parallel jobs — including **2-way Playwright Sharding** on Chromium (`--shard=1/2`, `--shard=2/2`) plus **Firefox cross-browser**, **Mobile Responsive**, **API**, **Security**, and **Accessibility** — outputs Playwright Blob reports, merges them into a single unified interactive HTML dashboard via `playwright merge-reports`, and deploys it live to **GitHub Pages**.

### 2. Custom Playwright SLO Telemetry Reporter & CI Dashboard
`src/reporters/sloReporter.ts` implements Playwright's `Reporter` interface to enforce per-suite duration budgets (`api < 2.5s`, `e2e < 15s`), track retry/flake rates, and emit structured `qa-metrics.json`. In CI, `scripts/generate-ci-summary.mjs` aggregates metrics across all shards into a live **Markdown Telemetry Table** inside the GitHub Actions Job Summary.

### 3. Hybrid API-Seeded E2E Testing + Cross-Layer Assertions
`testFixtures.ts` and `BasketApiClient` provision isolated users, baskets, shipping addresses, and payment cards via REST APIs in `< 150ms` and inject session state into the browser. Every critical checkout journey uses structured `test.step()` blocks and cross-verifies backend state (`GET /rest/basket/:id`) before and after UI completion.

### 4. Strict Runtime Contract Validation (`Zod`)
Every API client validates responses against strict Zod schemas (`src/api/schemas/`), catching silent field removals, type drifts, or malformed payloads immediately.

### 5. Shift-Left Security Hygiene & Network Fault Injection
* **`tests/security/security.spec.ts`** audits HTTP clickjacking/MIME headers, rejects tampered JWT signatures (`401`), enforces cross-user basket write isolation (`IDOR` write protection), and verifies auth gates on PII endpoints (`/api/Addresss/`, `/api/Cards/`).
* **`tests/e2e/resilience.e2e.spec.ts`** uses `page.route()` to inject `HTTP 500` outages, empty payloads, and `401` rejections without touching backend code.

### 6. Accessibility Baseline Gating (`@axe-core/playwright`)
Automated WCAG 2.1 A/AA audits attach full JSON reports to the live HTML output and track a real critical defect (`BUG-001`) via targeted node exclusion so CI blocks any **new** critical accessibility regression.

---

## QA Engineering Documentation (`docs/`)

* **[Architecture Decision Records (ADRs)](docs/architecture-decisions.md):** Engineering rationale behind Playwright vs. Cypress/Selenium, API seeding vs. shared `storageState`, Zod contracts, sharded Blob merging, and accessibility baseline gating.
* **[Risk-Based Test Strategy](docs/test-strategy.md):** Test pyramid distribution, risk matrix, anti-flakiness rules, and CI merge gates.
* **[Test Case Traceability Matrix](docs/test-cases.md):** Complete mapping of all test cases (`TC-API-01` through `TC-MOB-02`) by technique and priority.
* **[Observed Defect Reports](docs/bug-reports.md):** Four real, developer-ready functional, UX, accessibility, and security defects (`BUG-001` through `SEC-001 / BUG-004`) discovered live against OWASP Juice Shop `v20.5.0`.

---

## Project Structure

```text
qa-playwright-hybrid-framework/
├── .github/
│   ├── ISSUE_TEMPLATE/bug_report.md    # Structured defect reporting template
│   ├── PULL_REQUEST_TEMPLATE.md        # QA engineering PR checklist
│   └── workflows/qa-pipeline.yml       # 7-job sharded CI matrix + Blob merge + GitHub Pages
├── docs/                               # ADRs, test strategy, traceability matrix, real bug reports
├── scripts/
│   └── generate-ci-summary.mjs         # Aggregates shard telemetry into GitHub Step Summary
├── src/
│   ├── api/
│   │   ├── clients/                    # Typed REST clients (Auth, Products, Basket)
│   │   └── schemas/                    # Strict Zod response contract schemas
│   ├── config/env.ts                   # Centralized environment config
│   ├── data/testDataFactory.ts         # Collision-free dynamic data generators
│   ├── fixtures/testFixtures.ts        # Custom Playwright fixtures & API auth injection
│   ├── pages/                          # Page Object Model (Home, Login, Basket, Checkout)
│   └── reporters/sloReporter.ts        # Custom Playwright SLO & flake telemetry reporter
├── tests/
│   ├── accessibility/                  # WCAG 2.1 AA Axe-Core audits
│   ├── api/                            # API functional, auth & Zod contract specs
│   ├── e2e/                            # Hybrid E2E, Resilience & Mobile Responsive specs
│   └── security/                       # Shift-Left Security headers, JWT & IDOR checks
├── docker-compose.yml                  # Reproducible OWASP Juice Shop container
├── eslint.config.mjs                   # TypeScript + Playwright lint rules
└── playwright.config.ts                # Multi-browser, sharding, Blob & SLO reporter config
```
