# Test Case Traceability Matrix

Every test case below maps directly to an automated spec executed in CI (`qa-pipeline.yml`).

## 1. API & Contract Suite (`tests/api/`)

| ID | Module | Scenario | Technique | Priority | Automated Spec |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `TC-API-01` | Auth | Register new customer & validate `RegisterResponseSchema` (Zod) | Contract / Positive | P0 | `tests/api/auth.api.spec.ts` |
| `TC-API-02` | Auth | Authenticate user, verify JWT structure & `/rest/user/whoami` | Positive / Session | P0 | `tests/api/auth.api.spec.ts` |
| `TC-API-03` | Auth | Reject login with invalid password (`HTTP 401`) | Negative | P0 | `tests/api/auth.api.spec.ts` |
| `TC-API-04` | Auth | Reject duplicate email registration (`HTTP 400`) | Negative / Uniqueness | P1 | `tests/api/auth.api.spec.ts` |
| `TC-API-05` | Auth | Unauthenticated `/rest/user/whoami` returns empty user context | Security / Boundary | P1 | `tests/api/auth.api.spec.ts` |
| `TC-API-06` | Catalog | Full catalog retrieval conforms strictly to `ProductSearchResponseSchema` | Contract / Schema | P0 | `tests/api/products.api.spec.ts` |
| `TC-API-07` | Catalog | Keyword search (`"apple"`) returns only matching items | Functional | P1 | `tests/api/products.api.spec.ts` |
| `TC-API-08` | Catalog | Non-matching SKU returns `200` with empty array `[]` | Boundary | P2 | `tests/api/products.api.spec.ts` |
| `TC-API-09` | Catalog | Special characters (`&`, `+`, `%`) handled without `500` error | Boundary / Resilience | P1 | `tests/api/products.api.spec.ts` |
| `TC-API-10` | Basket | Full CRUD lifecycle (`POST` → `GET` → `PUT qty=3` → `DELETE`) | State Transition | P0 | `tests/api/basket.api.spec.ts` |
| `TC-API-11` | Basket | Block unauthenticated basket read (`HTTP 401`) | Security / AuthZ | P0 | `tests/api/basket.api.spec.ts` |
| `TC-API-12` | Basket | Block unauthenticated basket item insertion (`HTTP 401`) | Security / AuthZ | P0 | `tests/api/basket.api.spec.ts` |

---

## 2. E2E & Hybrid Suite (`tests/e2e/`)

| ID | Module | Scenario | Technique | Priority | Automated Spec |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `TC-E2E-01` | Auth | Register new account via UI, sign in, and verify authenticated menu | End-to-End | P0 | `tests/e2e/auth.e2e.spec.ts` |
| `TC-E2E-02` | Auth | Invalid login displays error banner and prevents navigation | Negative | P0 | `tests/e2e/auth.e2e.spec.ts` |
| `TC-E2E-03` | Catalog | Search product, open detail modal, verify price, close modal | End-to-End | P1 | `tests/e2e/catalog-search.e2e.spec.ts` |
| `TC-E2E-04` | Catalog | Search non-existent product renders `"No results found"` empty state | Boundary / UX | P2 | `tests/e2e/catalog-search.e2e.spec.ts` |
| `TC-E2E-05` | Basket | Add product in UI + cross-verify persistence in UI basket & REST API | Hybrid Cross-Layer | P0 | `tests/e2e/shopping-flow.e2e.spec.ts` |
| `TC-E2E-06` | Checkout | API-seeded user/basket/address/card → full UI checkout → verify empty backend basket | Hybrid E2E | P0 | `tests/e2e/shopping-flow.e2e.spec.ts` |

---

## 3. Resilience & Fault Injection Suite (`tests/e2e/resilience.e2e.spec.ts`)

| ID | Module | Scenario | Technique | Priority | Automated Spec |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `TC-RES-01` | Catalog | Mocked `HTTP 500` on `/rest/products/search` does not crash the SPA shell | Fault Injection | P1 | `tests/e2e/resilience.e2e.spec.ts` |
| `TC-RES-02` | Catalog | Mocked empty search payload renders graceful empty-results UI | Network Stubbing | P2 | `tests/e2e/resilience.e2e.spec.ts` |
| `TC-RES-03` | Auth | Mocked `HTTP 401` on `/rest/user/login` surfaces clear error feedback | Fault Injection | P1 | `tests/e2e/resilience.e2e.spec.ts` |

---

## 4. Accessibility Suite (`tests/accessibility/`)

| ID | Module | Scenario | Standard | Priority | Automated Spec |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `TC-A11Y-01` | Catalog | Homepage scan introduces zero new critical WCAG violations | WCAG 2.1 A/AA | P1 | `tests/accessibility/a11y.spec.ts` |
| `TC-A11Y-02` | Auth | Login page scan introduces zero new critical WCAG violations | WCAG 2.1 A/AA | P1 | `tests/accessibility/a11y.spec.ts` |

---

## 5. Shift-Left Security & Authorization Suite (`tests/security/`)

| ID | Module | Scenario | Technique | Priority | Automated Spec |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `TC-SEC-01` | Security | Enforce baseline HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`) & attach full header audit | Security Hygiene | P1 | `tests/security/security.spec.ts` |
| `TC-SEC-02` | AuthZ | Reject forged/tampered JWT signatures on protected basket endpoint (`401`) | Token Tampering | P0 | `tests/security/security.spec.ts` |
| `TC-SEC-03` | AuthZ | Block cross-user basket write tampering (`IDOR` write isolation — `401`) | OWASP A01 / IDOR | P0 | `tests/security/security.spec.ts` |
| `TC-SEC-04` | AuthZ | Block unauthenticated access to saved addresses & payment cards (`401`) | Access Control | P0 | `tests/security/security.spec.ts` |

---

## 6. Mobile Viewport & Responsive QA (`tests/e2e/responsive.e2e.spec.ts`)

| ID | Module | Scenario | Viewport | Priority | Automated Spec |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `TC-MOB-01` | Layout | Catalog renders cleanly on mobile with zero horizontal overflow (`<= 1px`) | `390x844` | P1 | `tests/e2e/responsive.e2e.spec.ts` |
| `TC-MOB-02` | Basket | Mobile user can add item to basket and reach enabled Checkout CTA | `390x844` | P1 | `tests/e2e/responsive.e2e.spec.ts` |
