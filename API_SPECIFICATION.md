# TRUE1NEWS API Specification

All endpoints return JSON. Protected endpoints require a valid `true1news_session` HTTP-only cookie and pass server-side RBAC permission checks.

## Health & Public Endpoints

- `GET /api/health` — Returns database connection status and optional integration availability (`cloudinary`, `youtubeDataApi`, `analytics`, `sentry`, `aiProviders`).
- `POST /api/locale` — Body `{ "locale": "te" | "en" }`. Sets `true1news_lang` preference cookie.
- `GET /api/public/search?q=<query>` — Rate-limited bilingual search across published News, Constitution Articles, Legal Awareness Articles, and Videos.
- `POST /api/public/newsletter` — Rate-limited subscriber registration `{ "email": string, "preferredLanguage": "te" | "en" }`.

## Authentication Endpoints

- `GET /api/auth/setup` — Returns `{ needsSetup: boolean, dbConnected: boolean }`.
- `POST /api/auth/setup` — One-time initial Super Admin creation; returns `403` once any user exists.
- `POST /api/auth/login` — Rate-limited credential login; issues `true1news_session` HTTP-only cookie and records `AuditLog`.
- `POST /api/auth/logout` — Clears session cookie and logs logout event.
- `GET /api/auth/me` — Returns authenticated user profile and permission list (`401` if unauthenticated).

## Protected Admin Endpoints

- `GET /api/admin/stats` (`dashboard:view`) — Real database counts across news, videos, constitution, legal awareness, and pending reviews.
- `GET /api/admin/news` (`news:read`) — Paginated admin news list.
- `POST /api/admin/news` (`news:create`) — Create news article with workflow permission checks (`news:approve`, `news:publish`).
- `GET /api/admin/news/[id]` (`news:read`) — Fetch article and revision history.
- `PATCH /api/admin/news/[id]` (`news:edit`) — Update article, create `ArticleRevision`, and enforce transition permissions.
- `DELETE /api/admin/news/[id]` (`news:delete`) — Soft-delete and archive article.
- `GET /api/admin/videos` (`video:read`) & `POST /api/admin/videos` (`video:manage`) — Manual YouTube URL validation & video entry.
- `PATCH /api/admin/videos/[id]` & `DELETE /api/admin/videos/[id]` (`video:manage`).
- `GET /api/admin/videos/sync` (`video:read`) & `POST /api/admin/videos/sync` (`video:sync`) — Optional YouTube Data API v3 channel synchronization.
- `GET /api/admin/constitution` (`constitution:read`) & `POST /api/admin/constitution` (`constitution:edit`) — Enforces mandatory legal review before publication.
- `GET /api/admin/constitution/[id]` & `PATCH /api/admin/constitution/[id]` — Versioned updates (`ConstitutionArticleVersion`) and legal approval transitions.
- `GET /api/admin/amendments` & `POST /api/admin/amendments`.
- `GET /api/admin/judgments` & `POST /api/admin/judgments`.
- `GET /api/admin/legal` (`legal:read`) & `POST /api/admin/legal` (`legal:edit`) / `PATCH` / `DELETE` (`/api/admin/legal/[id]`).
- `GET /api/admin/media` & `POST /api/admin/media` (`media:manage`) — Multipart Cloudinary upload or HTTPS URL registration.
- `GET /api/admin/users` & `POST /api/admin/users` & `PATCH /api/admin/users/[id]` (`users:manage`).
- `GET /api/admin/audit-logs` (`audit:view`).
- `GET /api/admin/reviews` (`dashboard:view`).
- `GET /api/admin/settings` & `PUT /api/admin/settings` (`settings:manage`).
- `GET /api/admin/ai-presenter` & `POST /api/admin/ai-presenter` (`ai_presenter:manage`, `ai_presenter:approve`).
