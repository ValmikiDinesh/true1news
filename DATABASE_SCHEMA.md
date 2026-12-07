# TRUE1NEWS MongoDB Database Schema (`true1news`)

All collections are modeled with Mongoose ODM in `src/models/` using database `true1news`.

## Collections

### Identity & Governance
- **`Role`**: `slug` (`super_admin`, `administrator`, `editor`, `journalist`, `legal_reviewer`, `video_manager`), `permissions[]`, `isSystem`.
- **`User`**: `name`, `email` (unique), `passwordHash` (`select: false`), `roleSlug`, `roleId`, `title`, `barCouncilId`, `isActive`, `isDeleted`, `deletedAt`, `lastLoginAt`.
- **`AuditLog`**: `actorId`, `actorEmail`, `actorRole`, `action`, `resourceType`, `resourceId`, `details`, `ipAddress`, `userAgent`, `createdAt`.
- **`ContentReview`**: `entityType` (`news`, `constitution`, `legal`, `ai_video`), `entityId`, `entityTitle`, `submittedBy`, `assignedReviewer`, `status`, `reviewNotes`, `reviewedAt`.
- **`ApprovalHistory`**: `entityType`, `entityId`, `fromStatus`, `toStatus`, `actorId`, `actorRole`, `note`, `createdAt`.

### News & Media
- **`NewsCategory`**: `slug` (unique), `name { te, en }`, `description { te, en }`, `order`, `isActive`, `showInNav`.
- **`Author`**: `name { te, en }`, `slug` (unique), `designation { te, en }`, `bio { te, en }`, `userId`, `isAdvocate`.
- **`Tag`**: `slug` (unique), `name { te, en }`.
- **`NewsArticle`**: `slug` (unique), `title { te, en }`, `summary { te, en }`, `content { te, en }`, `category`, `categorySlug`, `tags[]`, `author`, `authorName { te, en }`, `featuredImage`, `youtubeUrl`, `youtubeVideoId`, `status` (`draft`, `review`, `approved`, `published`, `scheduled`, `archived`), `isBreaking`, `isFeatured`, `views`, `publishedAt`, `scheduledAt`, `reviewedBy`, `approvedBy`, `createdBy`, `updatedBy`, `seo`, `isDeleted`, `deletedAt`. Full text index across Telugu & English fields.
- **`ArticleRevision`**: `articleId`, `version`, `title`, `summary`, `content`, `status`, `editedBy`, `changeNote`.
- **`MediaAsset`**: `url`, `publicId`, `provider` (`cloudinary` | `external_url`), `mimeType`, `bytes`, `width`, `height`, `altTe`, `altEn`, `uploadedBy`.

### Video
- **`VideoCategory`**: `slug` (unique), `name { te, en }`, `order`, `isActive`.
- **`YouTubeChannel`**: `channelId` (unique), `title`, `uploadsPlaylistId`, `lastSyncedAt`, `lastSyncStatus`, `lastSyncMessage`.
- **`Video`**: `slug` (unique), `youtubeUrl`, `youtubeVideoId`, `title { te, en }`, `description { te, en }`, `category`, `categorySlug`, `playlistName`, `thumbnailUrl`, `isFeatured`, `isPublished`, `isShort`, `sourceType` (`manual` | `youtube_sync`), `channelId`, `publishedAt`, `isDeleted`.

### Indian Constitution & Legal Awareness
- **`ConstitutionPart`**: `partNumber` (unique), `slug` (unique), `title { te, en }`, `articleRange`, `sortOrder`, `isOmitted`.
- **`ConstitutionSchedule`**: `scheduleNumber` (unique), `slug` (unique), `title { te, en }`, `relatedArticles[]`, `addedByAmendment`.
- **`ConstitutionalAmendment`**: `amendmentNumber` (unique), `slug` (unique), `title { te, en }`, `enactedDate`, `effectiveDate`, `summary { te, en }`, `keyChanges { te, en }`, `affectedArticles[]`, `officialSourceUrl`.
- **`CourtJudgment`**: `slug` (unique), `caseName { te, en }`, `citation`, `court`, `decisionDate`, `bench`, `summary { te, en }`, `keyPrinciples { te, en }`, `relatedArticles[]`, `isLandmark`, `isPublished`.
- **`LegalSource`**: `title { te, en }`, `authority`, `citation`, `url`, `sourceType`.
- **`ConstitutionArticle`**: `articleNumber` (unique), `sortOrder`, `slug` (unique), `part`, `partNumber`, `title { te, en }`, `provisionStatus` (`operative`, `inserted`, `omitted`, `repealed`, `substituted`, `amended`), `historicalNote { te, en }`, `officialEnglishText`, `teluguTranslation`, `simpleExplanation { te, en }`, `detailedExplanation { te, en }`, `clauses[]`, `relatedArticles[]`, `relevantAmendments[]`, `importantJudgments[]`, `relatedVideos[]`, `officialSources[]`, `sourceCitations[]`, `lastVerifiedDate`, `status`, `version`, `reviewedBy`, `approvedBy`, `isDeleted`.
- **`ConstitutionArticleVersion`**: `articleId`, `articleNumber`, `version`, `title`, `provisionStatus`, `officialEnglishText`, `teluguTranslation`, `simpleExplanation`, `detailedExplanation`, `status`, `editedBy`, `reviewedBy`, `changeNote`.
- **`LegalArticle`**: `slug` (unique), `topicSlug`, `title { te, en }`, `summary { te, en }`, `content { te, en }`, `author`, `authorName`, `reviewer`, `reviewerName`, `legalSources[]`, `sourceCitations[]`, `relatedJudgments[]`, `relatedVideos[]`, `applicableLaws[]`, `status`, `lastVerifiedDate`, `publishedAt`, `isDeleted`.

### Platform & Future AI Presenter
- **`SiteSetting`**: `key` (unique), `value`, `updatedBy`.
- **`NewsletterSubscriber`**: `email` (unique), `preferredLanguage`, `isActive`, `subscribedAt`.
- **`AIPresenter`**: `name`, `slug` (unique), `personaType`, `language`, `provider`, `externalAvatarId`, `externalVoiceId`, `authorizationConfirmed`, `disclosureLabel`.
- **`AINewsScript`**: `title`, `language`, `scriptText`, `pronunciationNotes`, `presenterId`, `relatedArticleId`, `status`.
- **`AIVideoJob`**: `scriptId`, `presenterId`, `provider`, `externalJobId`, `generationStatus`, `providerMessage`, `humanReviewStatus`, `publishedYouTubeUrl`, `aiDisclosed`.
