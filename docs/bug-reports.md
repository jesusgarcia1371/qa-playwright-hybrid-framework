# Defect Reports (Observed Against OWASP Juice Shop v20.5.0)

The following defects were genuinely identified during live exploratory, API, resilience, and automated accessibility testing against `bkimminich/juice-shop:latest` (`v20.5.0`).

---

## BUG-001: Global Search Input Missing Accessible Label (WCAG 2.1 Level A Violation)

- **Severity:** High (Accessibility Critical — Axe Impact: `critical`)
- **Priority:** P1
- **Component:** Frontend / Global Navbar (`app-mat-search-bar`)
- **Environment:** OWASP Juice Shop `v20.5.0`, Chromium 141+, Desktop `1440x900`
- **Detected By:** Automated `@axe-core/playwright` audit (`tests/accessibility/a11y.spec.ts`)

### Description
The `<input type="text">` element inside the global navigation search bar (`#searchQuery`) has no `<label>`, no `aria-label`, no `aria-labelledby`, no `title`, and an empty `placeholder=""`. Screen readers announce it merely as an unlabeled text edit box, violating **WCAG 2.1 SC 4.1.2 (Name, Role, Value)**.

### Offending DOM Element
```html
<input _ngcontent-ng-c1668053465="" type="text" autocapitalize="none" placeholder="" tabindex="-1" class="ng-untouched ng-pristine ng-valid">
```

### Steps to Reproduce
1. Navigate to `http://localhost:3000/#/search` or `http://localhost:3000/#/login`.
2. Run an Axe-Core WCAG 2.1 AA audit (`npm run test:a11y`).
3. Inspect the `label` violation targeting `#searchQuery input`.

### Expected Result
The search `<input>` must have a programmatic accessible name (e.g., `aria-label="Search products"`).

### Actual Result
Axe-Core reports 1 **critical** `label` violation on every page displaying the global navbar.

### QA Mitigation
Tracked via targeted selector baseline in `tests/accessibility/a11y.spec.ts` (`KNOWN_BUG_001_SELECTOR`) so CI still blocks any *new* critical accessibility regressions.

---

## BUG-002: Inconsistent Authentication Mechanism on `/rest/user/whoami`

- **Severity:** Medium
- **Priority:** P2
- **Component:** Backend API / Authentication Middleware
- **Environment:** OWASP Juice Shop `v20.5.0`
- **Detected By:** API Contract Exploration (`src/api/clients/AuthApiClient.ts`)

### Description
While protected resource endpoints (`/api/BasketItems/`, `/rest/basket/:id`, `/api/Addresss/`, `/api/Cards/`) authenticate requests using the standard `Authorization: Bearer <jwt>` header, `GET /rest/user/whoami` ignores the `Authorization` header entirely and only resolves the user session when the JWT is sent via `Cookie: token=<jwt>`.

### Steps to Reproduce
1. Authenticate via `POST /rest/user/login` and capture `authentication.token`.
2. Send `GET /rest/user/whoami` with header `Authorization: Bearer <token>`.
3. Observe HTTP `200` with body `{"user":{}}`.
4. Resend `GET /rest/user/whoami` with header `Cookie: token=<token>`.
5. Observe HTTP `200` with populated user identity (`{"user":{"id":...,"email":...}}`).

### Expected Result
API authentication endpoints should accept `Authorization: Bearer <jwt>` consistently across all REST endpoints (or clearly reject unsupported auth schemes with `401`).

### Actual Result
`GET /rest/user/whoami` silently returns `200 OK` with an empty `user` object when called with a valid Bearer token.

---

## BUG-003: Silent Failure When Catalog Endpoint Returns `HTTP 500`

- **Severity:** Medium (UX / Error Handling)
- **Priority:** P2
- **Component:** Frontend / Search Result View (`/#/search`)
- **Environment:** OWASP Juice Shop `v20.5.0`, Chromium
- **Detected By:** Network Fault Injection Test (`tests/e2e/resilience.e2e.spec.ts`)

### Description
When the backend catalog endpoint (`GET /rest/products/search?q=`) fails with `HTTP 500 Internal Server Error`, the SPA renders an empty product grid with zero user-facing error notification or retry mechanism. Users cannot distinguish between a server outage and an empty inventory.

### Steps to Reproduce
1. Intercept `**/rest/products/search**` and respond with `HTTP 500` (`{"error": "Simulated upstream database outage"}`).
2. Navigate to `http://localhost:3000/#/search`.
3. Observe the page UI.

### Expected Result
An accessible error banner or toast should notify the user that products could not be loaded, accompanied by a **Retry** button.

### Actual Result
The page renders blank catalog space with no error feedback.

---

## SEC-001 / BUG-004: Missing `Content-Security-Policy` Header & Cross-User Basket Read IDOR (OWASP A01:2021)

- **Severity:** High (Security)
- **Priority:** P1
- **Component:** Backend API / Security Middleware (`GET /rest/basket/:id`)
- **Environment:** OWASP Juice Shop `v20.5.0`
- **Detected By:** Shift-Left Security Audit (`tests/security/security.spec.ts`)

### Description
Two security hardening gaps were confirmed during authorization and header audits:
1. **Broken Access Control (Read IDOR):** Although `POST /api/BasketItems/` properly blocks cross-user write tampering (`401`), `GET /rest/basket/:victimBasketId` returns `HTTP 200` with full basket contents when called with another authenticated customer's JWT.
2. **Missing CSP Header:** Responses from `/` include `X-Content-Type-Options: nosniff` and `X-Frame-Options: SAMEORIGIN`, but omit `Content-Security-Policy` and return permissive `Access-Control-Allow-Origin: *`.

### Steps to Reproduce (Read IDOR)
1. Register and authenticate two separate customers (`User A` and `User B`).
2. Send `GET /rest/basket/<User B's bid>` with header `Authorization: Bearer <User A's token>`.
3. Observe `HTTP 200 OK` exposing User B's basket data.

### Expected Result
1. `GET /rest/basket/:id` must enforce strict ownership checks (`basket.UserId === req.user.id`) and return `403 Forbidden` or `401 Unauthorized` on mismatch.
2. HTTP responses should include a restrictive `Content-Security-Policy` header and scoped CORS origins.

