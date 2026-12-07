# TRUE1NEWS Backup and Recovery Plan

## Database Backups (MongoDB Atlas)

1. **Automated Continuous / Scheduled Snapshots**:
   - Enable MongoDB Atlas Cloud Backups on the `true1news` cluster (daily snapshots retained 7–30 days; point-in-time recovery enabled on M10+ tiers).
2. **Logical Exports (`mongodump`)**:
   - Schedule weekly encrypted `mongodump --uri="$MONGODB_URI" --db=true1news --archive=true1news-$(date +%F).gz --gzip` exports stored in restricted object storage (S3 with versioning and server-side encryption).

## Content Version History & Soft Deletion

- **News Revisions**: `ArticleRevision` preserves historical edits to news articles.
- **Constitutional Version History**: `ConstitutionArticleVersion` records every amendment, citation verification, and status transition for constitutional articles.
- **Soft Deletion**: `NewsArticle`, `Video`, `ConstitutionArticle`, `LegalArticle`, and `User` set `isDeleted: true` and `deletedAt` instead of destructive hard deletes, enabling rapid administrative restoration.

## Recovery Procedure

1. Provision or select target MongoDB cluster.
2. Restore Atlas snapshot or run `mongorestore --uri="$MONGODB_URI" --nsInclude="true1news.*" --gzip --archive=<backup-file>.gz`.
3. Verify record counts via `/api/admin/stats` and confirm `/api/health` reports `connected: true`.
4. Rotate `AUTH_SECRET` if recovery follows a security incident, invalidating all prior sessions.
