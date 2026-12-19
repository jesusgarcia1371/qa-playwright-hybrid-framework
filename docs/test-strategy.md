# Risk-Based Test Strategy

## 1. Objective & Scope

This strategy defines the quality engineering approach for **OWASP Juice Shop** (an Angular Single-Page Application backed by a Node.js/Express REST API and SQLite database), deployed deterministically via Docker.

The goal is to maximize defect detection speed while keeping CI feedback loops under 3 minutes by shifting verification down the Test Pyramid rather than relying solely on slow UI scripts.

---

## 2. Test Pyramid & Layer Distribution

```
            /\
           /  \         E2E Critical Flows & Resilience (UI + Network Faults)
          /----\        ~35% — High-value customer journeys & error handling
         /      \
        /--------\      Accessibility Quality Gate (WCAG 2.1 AA via Axe-Core)
       /          \     ~10% — Automated regression guardrails on core views
      /------------\
     /              \   API Functional, Auth & Strict Schema Contracts (Zod)
    /----------------\  ~55% — Fast (<1s/test), atomic backend validation
```

### Why Hybrid Testing (API Seeding + UI Verification)?
Traditional UI suites waste 60–70% of execution time repeating login, address creation, and card entry through browser forms. In this framework:
1. **Authentication & Prerequisites** (user creation, JWT issuance, shipping address, payment card, basket seeding) are executed via typed REST API clients (`AuthApiClient`, `BasketApiClient`) in `< 150ms`.
2. **UI Tests** focus exclusively on the critical user interaction under test (e.g., completing checkout, verifying cart totals, inspecting product modals).
3. **Cross-Layer Assertions** verify that UI actions persist accurately in the backend API (e.g., adding to basket in the UI is asserted against `GET /rest/basket/:id`, and order completion asserts the backend basket is emptied).

---

## 3. Risk Matrix & Prioritization

| Risk Area | Business Impact | Likelihood | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **Checkout & Payment Flow** | Critical | Medium | Full hybrid E2E suite + post-order backend basket verification |
| **Auth & Authorization Controls** | Critical | High | API positive/negative tests (401 on unauthenticated basket access, 400 on duplicates) + E2E login/registration |
| **API Contract Breaking Changes** | High | Medium | Strict runtime schema validation via **Zod** on all API responses |
| **Upstream Backend Failures** | High | Medium | Playwright `page.route` fault injection (`HTTP 500`, empty lists, `401`) |
| **Accessibility Regressions** | Medium–High | High | Automated **WCAG 2.1 AA** scans via `@axe-core/playwright` with baseline gating |
| **Catalog Search & Edge Cases** | Medium | Medium | API boundary tests (special chars, non-matching SKUs) + UI modal/empty-state checks |

---

## 4. Test Data & Anti-Flakiness Policy

1. **Zero Shared Mutable State:** `TestDataFactory` generates unique emails (`timestamp + crypto random bytes`), passwords, and addresses per test so all specs run with `fullyParallel: true`.
2. **Zero Static Sleeps:** ESLint (`playwright/no-wait-for-timeout: error`) blocks `page.waitForTimeout()` at commit time. All synchronization relies on Playwright auto-waiting and web-first assertions.
3. **Deterministic Onboarding State:** First-visit welcome/cookie modals are pre-dismissed via fixture init cookies to prevent backdrop race conditions in headless CI.
4. **Immutable Target Environment:** Docker Compose pins the application container with an explicit healthcheck (`/nodejs/bin/node`), ensuring identical behavior locally and in GitHub Actions.
5. **Forensic Artifacts on Failure:** `trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`, and `video: 'retain-on-failure'` ensure any CI failure can be diagnosed in seconds via Playwright Trace Viewer.

---

## 5. CI/CD Quality Gates (Exit Criteria)

A pull request is eligible to merge only when all pipeline stages pass:
- **Static Analysis:** `tsc --noEmit` (strict TypeScript) and `eslint .` return 0 errors.
- **API & Contract Suite:** 100% pass rate, zero schema mismatches.
- **E2E & Resilience Suite:** 100% pass rate on Chromium (with CI retry budget of 2 to flag flakiness).
- **Accessibility Gate:** Zero **new** critical WCAG 2.1 AA violations outside documented baseline issues (`BUG-001`).
