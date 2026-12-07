# TRUE1NEWS Deployment Guide

## Prerequisites

- **MongoDB Atlas** cluster (M0+ for staging, M10+ recommended for production) with IP allowlist or VPC peering and a least-privilege database user scoped to `true1news`.
- **Vercel** project connected to the Git repository (Node.js 20+ or 22 LTS runtime).
- Optional: **Cloudinary** account, **YouTube Data API v3** key, **GA4** Measurement ID, **Sentry** DSN.

## Production Environment Variables

Configure these in Vercel Project Settings → Environment Variables:

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_APP_NAME` | Yes | `TRUE1NEWS` |
| `NEXT_PUBLIC_APP_URL` | Yes | Canonical HTTPS origin (e.g., `https://www.true1news.in`) |
| `MONGODB_URI` | Yes | MongoDB Atlas SRV connection string |
| `AUTH_SECRET` | Yes | 32+ byte random secret (`openssl rand -hex 32`) |
| `CLOUDINARY_CLOUD_NAME` | Optional | Enables direct image uploads |
| `CLOUDINARY_API_KEY` | Optional | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Optional | Cloudinary API secret |
| `YOUTUBE_API_KEY` | Optional | Enables YouTube channel upload synchronization |
| `NEXT_PUBLIC_GA_ID` | Optional | Google Analytics 4 measurement ID |
| `SENTRY_DSN` | Optional | Sentry error reporting DSN |
| `HEYGEN_API_KEY` / `SYNTHESIA_API_KEY` / `DID_API_KEY` | Optional | Future AI Presenter generation |

## Deployment Steps

1. Run `npm run typecheck && npm run lint && npm run build` locally to confirm zero build errors.
2. Push to the main branch / deploy via `vercel --prod`.
3. Verify `GET https://<domain>/api/health` returns `"database": { "connected": true }`.
4. Navigate to `https://<domain>/admin/setup` immediately after first deploy to create the Super Admin account (this endpoint automatically locks once 1 user exists).
5. Submit `https://<domain>/sitemap.xml` in Google Search Console.
