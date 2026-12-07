# TRUE1NEWS Architecture

## Overview

TRUE1NEWS uses a modular full-stack Next.js 16 (App Router) architecture with server-side rendering for public pages, protected administrative portals, and RESTful Route Handlers backed by MongoDB Atlas and Mongoose ODM (`true1news`).

## Layers

1. **Presentation & Routing (`src/app/`)**:
   - `src/app/(public)/`: Server Components rendering Telugu/English SSR pages based on the `true1news_lang` cookie (`te` primary, `en` secondary).
   - `src/app/admin/`: Protected operations portal gated by `src/proxy.ts` and verified against MongoDB on every page and API request.
   - `src/app/sitemap.ts` & `src/app/robots.ts`: Dynamic XML sitemap and crawler policy.
2. **API & Validation (`src/app/api/`, `src/lib/security/validation.ts`)**:
   - All inputs validated via Zod schemas.
   - Rich HTML content sanitized via `sanitize-html`.
   - Same-origin CSRF checks and sliding-window rate limiting on auth, newsletter, and search routes.
3. **Domain & Persistence (`src/models/`, `src/lib/db/`)**:
   - `src/lib/db/mongoose.ts`: Cached Mongoose connection manager using `dbName: "true1news"`.
   - `src/lib/db/bootstrap.ts`: Idempotent taxonomy setup (6 RBAC roles, 11 news categories, 4 video categories, 26 Constitution Parts, 12 Schedules).
   - `src/lib/db/public-queries.ts`: Resilient read queries including automatic promotion of due scheduled articles.
4. **Integrations (`src/lib/integrations/`)**:
   - `youtube.ts`: Strict URL parser (`watch`, `youtu.be`, `embed`, `shorts`) + optional YouTube Data API v3 sync.
   - `cloudinary.ts`: Signed server-side image upload with MIME/size validation and HTTPS URL fallback.
   - `ai-presenter.ts`: Provider-agnostic interface (`heygen`, `synthesia`, `did`) checking live credential status without simulating output.
