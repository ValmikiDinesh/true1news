# TRUE1NEWS — నిజం కోసం, న్యాయం కోసం (News. Truth. Justice.)

TRUE1NEWS is a production-ready, Telugu-first bilingual (`te` / `en`) digital news, Indian Constitution education, legal awareness, and video journalism platform built with Next.js App Router, TypeScript, Tailwind CSS, and MongoDB Atlas / Mongoose ODM.

## Core Capabilities

- **Bilingual News Portal (`te` & `en`)**: Breaking news ticker, featured story, latest news, 11 dedicated category pages (Andhra Pradesh, Telangana, National, International, Politics, Judiciary, Education, Business, Technology, Entertainment, Sports), Telugu & English search, and SEO metadata (`NewsArticle`, `Organization`, `BreadcrumbList`, dynamic `sitemap.xml` & `robots.txt`).
- **Indian Constitution Education**: Preamble (English & Telugu), Parts I–XXII, 12 Schedules, Articles supporting `operative`, `inserted`, `omitted`, `repealed`, `substituted`, and `amended` provision statuses, clauses & sub-clauses, amendments, Supreme Court judgments, mandatory legal review before publication, and immutable version history.
- **Legal Awareness Portal**: 15 citizen rights & statutory education topics, bilingual articles with legal sources, reviewer attribution, last-verified dates, and mandatory Telugu/English legal disclaimer.
- **YouTube Integration**: Manual URL addition (`watch?v=`, `youtu.be/`, `embed/`, `shorts/`) with safe 11-character ID extraction and responsive `youtube-nocookie.com` embedding, plus optional YouTube Data API v3 channel synchronization.
- **Admin Dashboard & RBAC**: Server-side role-based access control (`super_admin`, `administrator`, `editor`, `journalist`, `legal_reviewer`, `video_manager`), `draft → review → approved → published/scheduled` workflow, Cloudinary/URL media library, audit logging, and real MongoDB statistics.
- **Future-Ready AI News Presenter Architecture**: Extensible adapter for HeyGen, Synthesia, and D-ID with pronunciation notes, human review gates, and AI disclosure—never simulating generation when API keys are unconfigured.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment template and configure required values:
   ```bash
   cp .env.example .env.local
   ```
3. Configure `MONGODB_URI` (MongoDB Atlas or local MongoDB targeting database `true1news`) and `AUTH_SECRET` (at least 16+ characters, recommended 32+ random bytes).
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000/admin/setup` to create the initial **Super Admin** account (locked automatically once one user exists).

## Environment Variables

See [`.env.example`](.env.example). Optional credentials (`CLOUDINARY_*`, `YOUTUBE_*`, `HEYGEN_API_KEY`, `SYNTHESIA_API_KEY`, `DID_API_KEY`, `NEXT_PUBLIC_GA_ID`, `SENTRY_DSN`) are gracefully detected; the platform runs cleanly without them.

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run build` — Create production build
- `npm run start` — Start production server
- `npm run typecheck` — Run TypeScript type check (`tsc --noEmit`)
- `npm run lint` — Run ESLint
- `npm test` — Run MongoDB, RBAC, workflow, YouTube, and security test suite against `true1news_test`

## Documentation Index

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)
- [API_SPECIFICATION.md](API_SPECIFICATION.md)
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
- [SECURITY_PLAN.md](SECURITY_PLAN.md)
- [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md)
- [TESTING_PLAN.md](TESTING_PLAN.md)
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- [BACKUP_AND_RECOVERY.md](BACKUP_AND_RECOVERY.md)
- [EDITORIAL_POLICY.md](EDITORIAL_POLICY.md)
