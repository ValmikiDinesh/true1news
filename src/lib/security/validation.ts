import { z } from "zod";

export const localizedOptionalSchema = z.object({
  te: z.string().trim().default(""),
  en: z.string().trim().default(""),
});

export const localizedAtLeastOneSchema = z
  .object({
    te: z.string().trim().default(""),
    en: z.string().trim().default(""),
  })
  .refine((v) => v.te.length > 0 || v.en.length > 0, {
    message: "Provide content in at least Telugu or English",
  });

export const loginSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8).max(128),
});

export const setupSuperAdminSchema = z.object({
  name: z.string().min(2).max(120).trim(),
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(10).max(128),
  title: z.string().max(120).trim().optional(),
  barCouncilId: z.string().max(80).trim().optional(),
});

export const newsArticleInputSchema = z.object({
  slug: z.string().trim().max(180).optional(),
  title: localizedAtLeastOneSchema,
  summary: localizedOptionalSchema.optional(),
  content: localizedAtLeastOneSchema,
  categorySlug: z.string().min(1).trim().toLowerCase(),
  tags: z.array(z.string().trim().min(1)).optional(),
  authorName: localizedOptionalSchema.optional(),
  featuredImage: z
    .object({
      url: z.string().trim().default(""),
      altTe: z.string().trim().default(""),
      altEn: z.string().trim().default(""),
      captionTe: z.string().trim().default(""),
      captionEn: z.string().trim().default(""),
      publicId: z.string().trim().default(""),
    })
    .optional(),
  youtubeUrl: z.string().trim().optional(),
  status: z
    .enum(["draft", "review", "approved", "published", "scheduled", "archived"])
    .optional(),
  isBreaking: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
  changeNote: z.string().max(300).optional(),
  seo: z
    .object({
      metaTitleTe: z.string().max(160).optional(),
      metaTitleEn: z.string().max(160).optional(),
      metaDescriptionTe: z.string().max(320).optional(),
      metaDescriptionEn: z.string().max(320).optional(),
    })
    .optional(),
});

export const videoInputSchema = z.object({
  youtubeUrl: z.string().url().trim(),
  title: localizedAtLeastOneSchema,
  description: localizedOptionalSchema.optional(),
  categorySlug: z.string().min(1).trim().toLowerCase(),
  playlistName: z.string().max(120).trim().optional(),
  thumbnailUrl: z.string().trim().optional(),
  duration: z.string().max(30).trim().optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const constitutionClauseSchema = z.object({
  label: z.string().min(1).max(30).trim(),
  officialText: z.string().default(""),
  teluguTranslation: z.string().default(""),
  explanationTe: z.string().default(""),
  explanationEn: z.string().default(""),
  provisionStatus: z
    .enum(["operative", "inserted", "omitted", "repealed", "substituted", "amended"])
    .default("operative"),
});

export const constitutionArticleInputSchema = z.object({
  articleNumber: z.string().min(1).max(24).trim(),
  sortOrder: z.number().finite().optional(),
  partNumber: z.string().min(1).max(16).trim(),
  title: z.object({
    te: z.string().min(1).trim(),
    en: z.string().min(1).trim(),
  }),
  provisionStatus: z
    .enum(["operative", "inserted", "omitted", "repealed", "substituted", "amended"])
    .default("operative"),
  historicalNote: localizedOptionalSchema.optional(),
  officialEnglishText: z.string().default(""),
  teluguTranslation: z.string().default(""),
  simpleExplanation: localizedOptionalSchema.optional(),
  detailedExplanation: localizedOptionalSchema.optional(),
  clauses: z.array(constitutionClauseSchema).optional(),
  relatedArticles: z.array(z.string().trim()).optional(),
  relevantAmendments: z.array(z.string().trim()).optional(),
  importantJudgments: z.array(z.string().trim()).optional(),
  relatedVideos: z.array(z.string().trim()).optional(),
  sourceCitations: z.array(z.string().trim()).optional(),
  lastVerifiedDate: z.string().nullable().optional(),
  status: z
    .enum(["draft", "review", "approved", "published", "archived"])
    .optional(),
  changeNote: z.string().max(300).optional(),
});

export const amendmentInputSchema = z.object({
  amendmentNumber: z.number().int().positive(),
  title: z.object({
    te: z.string().min(1).trim(),
    en: z.string().min(1).trim(),
  }),
  enactedDate: z.string().nullable().optional(),
  effectiveDate: z.string().nullable().optional(),
  summary: localizedOptionalSchema.optional(),
  keyChanges: localizedOptionalSchema.optional(),
  affectedArticles: z.array(z.string().trim()).optional(),
  officialSourceUrl: z.string().trim().optional(),
  isPublished: z.boolean().optional(),
});

export const judgmentInputSchema = z.object({
  caseName: z.object({
    te: z.string().min(1).trim(),
    en: z.string().min(1).trim(),
  }),
  citation: z.string().max(160).trim().optional(),
  court: z.string().max(160).trim().default("Supreme Court of India"),
  decisionDate: z.string().nullable().optional(),
  bench: z.string().max(300).trim().optional(),
  summary: localizedOptionalSchema.optional(),
  keyPrinciples: localizedOptionalSchema.optional(),
  relatedArticles: z.array(z.string().trim()).optional(),
  sourceUrl: z.string().trim().optional(),
  isLandmark: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const legalArticleInputSchema = z.object({
  slug: z.string().trim().max(180).optional(),
  topicSlug: z.string().min(1).trim().toLowerCase(),
  title: localizedAtLeastOneSchema,
  summary: localizedOptionalSchema.optional(),
  content: localizedAtLeastOneSchema,
  featuredImage: z
    .object({
      url: z.string().trim().default(""),
      altTe: z.string().trim().default(""),
      altEn: z.string().trim().default(""),
      publicId: z.string().trim().default(""),
    })
    .optional(),
  youtubeUrl: z.string().trim().optional(),
  authorName: localizedOptionalSchema.optional(),
  reviewerName: localizedOptionalSchema.optional(),
  sourceCitations: z.array(z.string().trim()).optional(),
  applicableLaws: z.array(z.string().trim()).optional(),
  relatedJudgments: z.array(z.string().trim()).optional(),
  relatedVideos: z.array(z.string().trim()).optional(),
  lastVerifiedDate: z.string().nullable().optional(),
  status: z
    .enum(["draft", "review", "approved", "published", "archived"])
    .optional(),
});

export const createUserSchema = z.object({
  name: z.string().min(2).max(120).trim(),
  email: z.string().email().trim().toLowerCase(),
  password: z.string().min(8).max(128),
  roleSlug: z.enum([
    "super_admin",
    "administrator",
    "editor",
    "journalist",
    "legal_reviewer",
    "video_manager",
  ]),
  title: z.string().max(120).trim().optional(),
  barCouncilId: z.string().max(80).trim().optional(),
});

export const newsletterSchema = z.object({
  email: z.string().email().trim().toLowerCase(),
  preferredLanguage: z.enum(["te", "en"]).default("te"),
});
