# TRUE1NEWS Testing Plan

## Automated Test Suites

1. **Unit & Integration Suite (`npm test` -> `src/scripts/run-tests.ts`)**:
   - Uses isolated `true1news_test` database (dropped before and after run).
   - Verifies MongoDB connectivity & idempotent taxonomy bootstrap (6 roles, 11 news categories, 4 video categories, 26 Constitution Parts, 12 Schedules).
   - Verifies `bcryptjs` password hashing and `jose` JWT signing/verification.
   - Verifies server-side RBAC permissions across all 6 roles.
   - Verifies YouTube URL parsing (`watch`, `youtu.be`, `embed`, `shorts`) and domain/ID rejection.
   - Verifies News CRUD, revisions, Telugu/English bilingual queries, Constitution provision statuses & versions, Legal Awareness disclaimer, XSS sanitization, image upload validation, and SEO JSON-LD builders.

2. **Live HTTP E2E Suite (`src/scripts/verify-http.ts`)**:
   - Runs against production `next start` server with isolated `true1news_e2e` database.
   - Verifies HTTP 200 across 31 public, category, constitution, legal awareness, static, and SEO routes (`/sitemap.xml`, `/robots.txt`, `/api/health`).
   - Verifies unauthenticated `/admin` redirect and `/api/admin/*` 401 enforcement.
   - Verifies Super Admin `/api/auth/setup` lock after first user creation.
   - Verifies Journalist cannot directly publish (`403`), Constitution articles require review before publishing (`400`), and bilingual Telugu/English search & locale switching work end-to-end.

3. **Responsive Layout Suite (`src/scripts/verify-responsive.ts`)**:
   - Launches headless Google Chrome via CDP across `320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, and `1440px` viewports.
   - Asserts `document.documentElement.scrollWidth <= window.innerWidth` (zero horizontal overflow).

4. **Static Analysis & Production Build**:
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run lint` (`eslint`)
   - `npm run build` (`next build`)
