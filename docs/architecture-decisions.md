# Architecture Decision Records (ADRs)

This document captures the key technical trade-offs behind this QA framework, written in standard ADR format.

---

## ADR-001: Playwright + TypeScript Over Selenium or Cypress

- **Status:** Accepted
- **Context:** The target application is a modern Angular SPA with REST APIs requiring fast parallel execution, network fault injection, multi-browser coverage, and API testing under a single toolchain.
- **Decision:** Standardize on **Playwright with strict TypeScript**.
- **Consequences:**
  - *Pros:* Native API testing (`APIRequestContext`), first-class network interception (`page.route`), built-in Trace Viewer for CI debugging, true multi-browser support (Chromium + Firefox), and native test sharding + Blob report merging.
  - *Trade-offs:* Team members coming from legacy Java/Selenium stacks require brief onboarding to async/await and Playwright fixtures.

---

## ADR-002: Per-Test API State Seeding Over Shared `storageState`

- **Status:** Accepted
- **Context:** Sharing a single pre-logged-in `storageState.json` user across parallel E2E workers causes cart/checkout race conditions (Test A empties the basket while Test B asserts item counts).
- **Decision:** Provision a fresh, isolated user, basket, address, and payment card via REST API fixtures (`authenticatedSession` + `authenticatedPage`) per test using `TestDataFactory`.
- **Consequences:**
  - *Pros:* Zero cross-test coupling, safe `fullyParallel: true` execution, and 3–5× faster checkout tests compared to UI form setup.
  - *Trade-offs:* Requires maintaining typed API client methods alongside Page Objects (mitigated by strict Zod schemas).

---

## ADR-003: Strict Runtime Contract Validation with Zod

- **Status:** Accepted
- **Context:** Standard status-code assertions (`expect(res.status()).toBe(200)`) miss silent backend regressions such as renamed JSON keys, null leaks, or string-vs-number type drifts.
- **Decision:** Validate every API client response through strict **Zod** schemas (`src/api/schemas/`).
- **Consequences:**
  - *Pros:* Provides both compile-time TypeScript inference (`z.infer`) and runtime contract guarantees with pinpointed error diffs.
  - *Trade-offs:* Intentional API schema changes require updating the corresponding Zod schema in the same PR.

---

## ADR-004: Sharded CI Matrix + Blob Report Merging + GitHub Pages

- **Status:** Accepted
- **Context:** Uploading separate zip artifacts per CI matrix job forces reviewers to download and unzip multiple reports to inspect results.
- **Decision:** Run Chromium E2E across **2 parallel shards** alongside Firefox, API, Security, Mobile, and Accessibility jobs using Playwright's **Blob Reporter**, merge all blobs via `npx playwright merge-reports`, emit a custom **GitHub Step Summary** dashboard (`scripts/generate-ci-summary.mjs`), and auto-publish the unified interactive HTML report to **GitHub Pages**.
- **Consequences:**
  - *Pros:* Production-ready horizontal CI scaling plus one-click live report visibility directly from the README.
  - *Trade-offs:* Adds one lightweight `merge-and-publish` job (~15s) at the end of the pipeline.

---

## ADR-005: Baseline Gating for Known Third-Party Accessibility Defects

- **Status:** Accepted
- **Context:** Automated `@axe-core/playwright` scans uncovered a genuine critical WCAG 4.1.2 defect (`BUG-001`: unlabeled `#searchQuery input`) in OWASP Juice Shop `v20.5.0`, an upstream image whose source code this repo does not own.
- **Decision:** Exclude only `#searchQuery input` via a documented constant (`KNOWN_BUG_001_SELECTOR`) rather than disabling accessibility rules globally.
- **Consequences:**
  - *Pros:* Preserves CI as an active regression gate that immediately blocks any *new* critical WCAG violation while tracking the known third-party issue transparently in `docs/bug-reports.md`.
