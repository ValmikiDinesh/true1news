# TRUE1NEWS Security Plan

## Authentication & Session Management

- Passwords hashed with `bcryptjs` (`SALT_ROUNDS = 12`).
- Sessions issued as HMAC-SHA256 signed JWTs (`jose`) stored in HTTP-only, `SameSite=Lax`, `Secure` (in production) cookies (`true1news_session`) with 12-hour TTL.
- Every server-side session lookup (`getCurrentUser()`) re-validates user existence, `isActive`, and `isDeleted` in MongoDB so suspended accounts lose access immediately.
- `src/proxy.ts` protects `/admin/*` UI routes at the request boundary; every `/api/admin/*` route enforces `requireApiAuth(permission)` independently.

## Role-Based Access Control (RBAC)

- Six server-enforced roles: `super_admin`, `administrator`, `editor`, `journalist`, `legal_reviewer`, `video_manager`.
- Journalists cannot directly publish or approve news; only Legal Reviewers/Administrators can approve/publish Constitutional and Legal Awareness content.

## Input Validation, XSS, CSRF & Rate Limiting

- Strict **Zod** validation on all JSON payloads (`src/lib/security/validation.ts`).
- Rich article/legal HTML sanitized via **`sanitize-html`** (`sanitizeRichText`), blocking `<script>`, inline event handlers, and `javascript:`/`data:` URLs.
- Same-origin verification (`verifySameOrigin`) on mutating API routes.
- Sliding-window rate limiting (`checkRateLimit`) on `/api/auth/login`, `/api/public/newsletter`, and `/api/public/search`.
- File upload MIME allowlist (`image/jpeg`, `image/png`, `image/webp`, `image/avif`) and 5 MB max limit.
- Security response headers (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) configured in `next.config.ts`.
- Comprehensive `AuditLog` collection capturing login attempts, user role changes, content creations, workflow transitions, and sync runs.
