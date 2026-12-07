# TRUE1NEWS Development Roadmap

## Phase 1 – Foundation (Completed)
- Next.js 16 App Router + TypeScript + Tailwind CSS configuration
- MongoDB Atlas & Mongoose ODM connection manager (`true1news`)
- 27 Mongoose schemas covering News, Video, Constitution, Legal Awareness, RBAC, Audit, and AI Presenter
- JWT HTTP-only session auth, bcrypt password hashing, RBAC matrix, and Telugu/English i18n setup

## Phase 2 – Public News Website (Completed)
- Bilingual Home page with breaking news ticker, featured story, latest news, popular sidebar, and category sections
- Dedicated pages for all 11 news categories
- Individual article pages with YouTube video support, social sharing, related articles, and NewsArticle JSON-LD
- Telugu & English search and 7 static policy/information pages

## Phase 3 – Admin Dashboard (Completed)
- Protected `/admin` portal with one-time `/admin/setup` Super Admin bootstrap
- Real database statistics dashboard
- News CRUD, bilingual editor, preview mode, scheduling, revisions, and workflow (`draft → review → approved → published/scheduled`)
- Cloudinary & HTTPS media library, Users/RBAC management, and Audit Logs

## Phase 4 – YouTube Integration (Completed)
- Strict URL validation (`watch?v=`, `youtu.be/`, `embed/`, `shorts/`) and safe video ID extraction
- Responsive `youtube-nocookie.com` embeds (no autoplay with sound)
- Optional YouTube Data API v3 channel synchronization

## Phase 5 – Indian Constitution Education (Completed)
- Preamble, Parts I–XXII, 12 Schedules, Articles, Amendments, Supreme Court Judgments
- Provision status support (`operative`, `inserted`, `omitted`, `repealed`, `substituted`, `amended`)
- Mandatory legal review gate and automatic `ConstitutionArticleVersion` snapshots

## Phase 6 – Legal Awareness (Completed)
- 15 statutory and citizen rights topics with bilingual guides, legal sources, reviewer attribution, and mandatory Telugu/English disclaimer

## Phase 7 – SEO, Security & Verification (Completed)
- Dynamic `sitemap.xml`, `robots.txt`, OpenGraph/Twitter metadata, JSON-LD structured data
- Integration test suite, live HTTP E2E suite, and Chrome headless responsive verification (`320px`–`1440px`)

## Phase 8 – Optional AI News Presenter (Architecture Ready)
- Provider adapter for HeyGen, Synthesia, and D-ID (`src/lib/integrations/ai-presenter.ts`)
- Bilingual script & pronunciation notes, authorized avatar confirmation, human review gate, and AI disclosure
- Ready to connect live API keys when provisioned
