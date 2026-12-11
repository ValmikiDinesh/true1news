import { cache } from "react";
import { safeConnectDB } from "./mongoose";
import { ensureSystemTaxonomy } from "./bootstrap";
import "@/models"; // ensure all Mongoose models are registered
import { NewsArticle } from "@/models/NewsArticle";
import { NewsCategory } from "@/models/NewsCategory";
import { Video } from "@/models/Video";
import { ConstitutionPart } from "@/models/ConstitutionPart";
import { ConstitutionSchedule } from "@/models/ConstitutionSchedule";
import { ConstitutionArticle } from "@/models/ConstitutionArticle";
import { ConstitutionalAmendment } from "@/models/ConstitutionalAmendment";
import { CourtJudgment } from "@/models/CourtJudgment";
import { LegalArticle } from "@/models/LegalArticle";
import { NEWS_CATEGORIES_SEED } from "@/types";

let taxonomyEnsured = false;

async function prepareReadDb(): Promise<boolean> {
  const db = await safeConnectDB();
  if (!db.connected) return false;
  if (!taxonomyEnsured) {
    await ensureSystemTaxonomy();
    taxonomyEnsured = true;
  }
  // Auto-publish due scheduled news articles
  const now = new Date();
  await NewsArticle.updateMany(
    {
      status: "scheduled",
      scheduledAt: { $lte: now },
      isDeleted: false,
    },
    {
      $set: { status: "published", publishedAt: now },
    }
  );
  return true;
}

function serializeDoc<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

function getSlugCandidates(rawSlug: string): string[] {
  const candidates = new Set<string>();
  const trimmed = rawSlug.trim();
  if (trimmed) candidates.add(trimmed);
  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded) candidates.add(decoded);
  } catch {
    // ignore malformed percent encoding
  }
  return Array.from(candidates);
}

export interface SerializedNewsItem {
  _id: string;
  slug: string;
  title: { te: string; en: string };
  summary?: { te: string; en: string };
  content?: { te: string; en: string };
  categorySlug: string;
  categoryName?: { te: string; en: string };
  category?: { slug: string; name: { te: string; en: string } };
  tags?: Array<{ slug: string; name: { te: string; en: string } }>;
  authorName?: { te: string; en: string };
  featuredImage?: {
    url?: string;
    altTe?: string;
    altEn?: string;
    captionTe?: string;
    captionEn?: string;
  };
  youtubeUrl?: string;
  youtubeVideoId?: string;
  isBreaking?: boolean;
  isFeatured?: boolean;
  views?: number;
  publishedAt?: string | null;
  updatedAt?: string | null;
  seo?: {
    metaTitleTe?: string;
    metaTitleEn?: string;
    metaDescriptionTe?: string;
    metaDescriptionEn?: string;
  };
}

export async function getHomePageData() {
  const ready = await prepareReadDb();
  if (!ready) {
    return {
      dbConnected: false,
      breaking: [] as Array<{ slug: string; title: { te: string; en: string } }>,
      featured: null as SerializedNewsItem | null,
      latest: [] as SerializedNewsItem[],
      popular: [] as SerializedNewsItem[],
      categoryBuckets: [] as Array<{
        slug: string;
        name: { te: string; en: string };
        articles: SerializedNewsItem[];
      }>,
      videos: [] as Array<{
        _id: string;
        slug: string;
        title: { te: string; en: string };
        thumbnailUrl: string;
        categorySlug: string;
        publishedAt: string;
      }>,
      constitutionArticles: [] as Array<{
        _id: string;
        articleNumber: string;
        slug: string;
        partNumber: string;
        title: { te: string; en: string };
        provisionStatus: string;
        simpleExplanation?: { te: string; en: string };
      }>,
      legalArticles: [] as Array<{
        _id: string;
        slug: string;
        topicSlug: string;
        title: { te: string; en: string };
        summary?: { te: string; en: string };
      }>,
    };
  }

  const publishedFilter = { status: "published" as const, isDeleted: false };

  const [
    categories,
    breaking,
    featuredDoc,
    latest,
    popular,
    videos,
    constitutionArticles,
    legalArticles,
  ] = await Promise.all([
    NewsCategory.find({ isActive: true }).sort({ order: 1 }).lean(),
    NewsArticle.find({ ...publishedFilter, isBreaking: true })
      .sort({ publishedAt: -1 })
      .limit(8)
      .select("slug title categorySlug publishedAt")
      .lean(),
    NewsArticle.findOne({ ...publishedFilter, isFeatured: true })
      .sort({ publishedAt: -1 })
      .lean(),
    NewsArticle.find(publishedFilter)
      .sort({ publishedAt: -1 })
      .limit(9)
      .lean(),
    NewsArticle.find(publishedFilter)
      .sort({ views: -1, publishedAt: -1 })
      .limit(5)
      .lean(),
    Video.find({ isPublished: true, isDeleted: false })
      .sort({ isFeatured: -1, publishedAt: -1 })
      .limit(4)
      .lean(),
    ConstitutionArticle.find({ status: "published", isDeleted: false })
      .sort({ sortOrder: 1 })
      .limit(6)
      .select("articleNumber slug partNumber title provisionStatus simpleExplanation")
      .lean(),
    LegalArticle.find({ status: "published", isDeleted: false })
      .sort({ publishedAt: -1 })
      .limit(6)
      .select("slug topicSlug title summary publishedAt")
      .lean(),
  ]);

  const categoryNameMap = new Map<string, { te: string; en: string }>();
  for (const c of categories) {
    categoryNameMap.set(c.slug, c.name);
  }

  // Fetch up to 3 latest stories per category for all 11 categories
  const categoryBuckets = await Promise.all(
    NEWS_CATEGORIES_SEED.map(async (cat) => {
      const items = await NewsArticle.find({
        ...publishedFilter,
        categorySlug: cat.slug,
      })
        .sort({ publishedAt: -1 })
        .limit(3)
        .lean();
      return {
        slug: cat.slug,
        name: categoryNameMap.get(cat.slug) || { te: cat.te, en: cat.en },
        articles: items.map((item) => ({
          ...item,
          categoryName: categoryNameMap.get(cat.slug) || { te: cat.te, en: cat.en },
        })),
      };
    })
  );

  const attachCat = <T extends { categorySlug: string }>(arr: T[]) =>
    arr.map((a) => ({
      ...a,
      categoryName: categoryNameMap.get(a.categorySlug) || {
        te: a.categorySlug,
        en: a.categorySlug,
      },
    }));

  const featured = featuredDoc
    ? {
        ...featuredDoc,
        categoryName: categoryNameMap.get(featuredDoc.categorySlug) || {
          te: featuredDoc.categorySlug,
          en: featuredDoc.categorySlug,
        },
      }
    : latest[0]
      ? {
          ...latest[0],
          categoryName: categoryNameMap.get(latest[0].categorySlug) || {
            te: latest[0].categorySlug,
            en: latest[0].categorySlug,
          },
        }
      : null;

  return {
    dbConnected: true,
    breaking: serializeDoc<Array<{ slug: string; title: { te: string; en: string } }>>(breaking),
    featured: serializeDoc<SerializedNewsItem | null>(featured),
    latest: serializeDoc<SerializedNewsItem[]>(attachCat(latest)),
    popular: serializeDoc<SerializedNewsItem[]>(attachCat(popular)),
    categoryBuckets: serializeDoc<
      Array<{
        slug: string;
        name: { te: string; en: string };
        articles: SerializedNewsItem[];
      }>
    >(categoryBuckets),
    videos: serializeDoc<
      Array<{
        _id: string;
        slug: string;
        title: { te: string; en: string };
        thumbnailUrl: string;
        categorySlug: string;
        publishedAt: string;
      }>
    >(videos),
    constitutionArticles: serializeDoc<
      Array<{
        _id: string;
        articleNumber: string;
        slug: string;
        partNumber: string;
        title: { te: string; en: string };
        provisionStatus: string;
        simpleExplanation?: { te: string; en: string };
      }>
    >(constitutionArticles),
    legalArticles: serializeDoc<
      Array<{
        _id: string;
        slug: string;
        topicSlug: string;
        title: { te: string; en: string };
        summary?: { te: string; en: string };
      }>
    >(legalArticles),
  };
}

export async function getCategoryNews(params: {
  categorySlug?: string;
  page?: number;
  limit?: number;
}) {
  const ready = await prepareReadDb();
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(24, Math.max(1, params.limit || 12));

  if (!ready) {
    return {
      dbConnected: false,
      category: null,
      articles: [] as SerializedNewsItem[],
      total: 0,
      page,
      totalPages: 1,
    };
  }

  const filter: Record<string, unknown> = {
    status: "published",
    isDeleted: false,
  };
  let category = null;

  if (params.categorySlug) {
    filter.categorySlug = params.categorySlug;
    category = await NewsCategory.findOne({ slug: params.categorySlug }).lean();
  }

  const categories = await NewsCategory.find({ isActive: true }).lean();
  const catMap = new Map(categories.map((c) => [c.slug, c.name]));

  const [articles, total] = await Promise.all([
    NewsArticle.find(filter)
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    NewsArticle.countDocuments(filter),
  ]);

  return {
    dbConnected: true,
    category: serializeDoc<{ slug: string; name: { te: string; en: string } } | null>(category),
    articles: serializeDoc<SerializedNewsItem[]>(
      articles.map((a) => ({
        ...a,
        categoryName: catMap.get(a.categorySlug) || {
          te: a.categorySlug,
          en: a.categorySlug,
        },
      }))
    ),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export const getArticleBySlug = cache(async (slug: string) => {
  const ready = await prepareReadDb();
  if (!ready) return null;

  const slugCandidates = getSlugCandidates(slug);
  const article = await NewsArticle.findOneAndUpdate(
    { slug: { $in: slugCandidates }, status: "published", isDeleted: false },
    { $inc: { views: 1 } },
    { returnDocument: "after" }
  )
    .populate("category", "slug name")
    .populate("tags", "slug name")
    .lean();

  if (!article) return null;

  const related = await NewsArticle.find({
    _id: { $ne: article._id },
    categorySlug: article.categorySlug,
    status: "published",
    isDeleted: false,
  })
    .sort({ publishedAt: -1 })
    .limit(4)
    .lean();

  return {
    article: serializeDoc<SerializedNewsItem>(article),
    related: serializeDoc<SerializedNewsItem[]>(related),
  };
});

export async function searchAllContent(rawQuery: string) {
  const ready = await prepareReadDb();
  const q = rawQuery.trim();
  if (!ready || !q) {
    return {
      dbConnected: ready,
      news: [] as Array<{ _id: string; slug: string; title: { te: string; en: string }; summary?: { te: string; en: string } }>,
      constitution: [] as Array<{ _id: string; slug: string; articleNumber: string; title: { te: string; en: string } }>,
      legal: [] as Array<{ _id: string; slug: string; title: { te: string; en: string } }>,
      videos: [] as Array<{ _id: string; slug: string; title: { te: string; en: string } }>,
    };
  }

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(escaped, "i");

  const [news, constitution, legal, videos] = await Promise.all([
    NewsArticle.find({
      status: "published",
      isDeleted: false,
      $or: [
        { "title.te": regex },
        { "title.en": regex },
        { "summary.te": regex },
        { "summary.en": regex },
        { "content.te": regex },
        { "content.en": regex },
      ],
    })
      .sort({ publishedAt: -1 })
      .limit(15)
      .lean(),
    ConstitutionArticle.find({
      status: "published",
      isDeleted: false,
      $or: [
        { articleNumber: regex },
        { "title.te": regex },
        { "title.en": regex },
        { officialEnglishText: regex },
        { teluguTranslation: regex },
        { "simpleExplanation.te": regex },
        { "simpleExplanation.en": regex },
      ],
    })
      .sort({ sortOrder: 1 })
      .limit(15)
      .lean(),
    LegalArticle.find({
      status: "published",
      isDeleted: false,
      $or: [
        { "title.te": regex },
        { "title.en": regex },
        { "summary.te": regex },
        { "summary.en": regex },
        { "content.te": regex },
        { "content.en": regex },
      ],
    })
      .sort({ publishedAt: -1 })
      .limit(15)
      .lean(),
    Video.find({
      isPublished: true,
      isDeleted: false,
      $or: [
        { "title.te": regex },
        { "title.en": regex },
        { "description.te": regex },
        { "description.en": regex },
      ],
    })
      .sort({ publishedAt: -1 })
      .limit(12)
      .lean(),
  ]);

  return {
    dbConnected: true,
    news: serializeDoc<Array<{ _id: string; slug: string; title: { te: string; en: string }; summary?: { te: string; en: string } }>>(news),
    constitution: serializeDoc<Array<{ _id: string; slug: string; articleNumber: string; title: { te: string; en: string } }>>(constitution),
    legal: serializeDoc<Array<{ _id: string; slug: string; title: { te: string; en: string } }>>(legal),
    videos: serializeDoc<Array<{ _id: string; slug: string; title: { te: string; en: string } }>>(videos),
  };
}

export async function getPublishedVideos(categorySlug?: string) {
  const ready = await prepareReadDb();
  if (!ready) {
    return {
      dbConnected: false,
      featured: [] as Array<Record<string, unknown>>,
      videos: [] as Array<Record<string, unknown>>,
    };
  }

  const filter: Record<string, unknown> = {
    isPublished: true,
    isDeleted: false,
  };
  if (categorySlug && categorySlug !== "all") {
    filter.categorySlug = categorySlug;
  }

  const [featured, videos] = await Promise.all([
    Video.find({ isPublished: true, isDeleted: false, isFeatured: true })
      .sort({ publishedAt: -1 })
      .limit(3)
      .lean(),
    Video.find(filter).sort({ publishedAt: -1 }).limit(36).lean(),
  ]);

  return {
    dbConnected: true,
    featured: serializeDoc<Array<Record<string, unknown>>>(featured),
    videos: serializeDoc<Array<Record<string, unknown>>>(videos),
  };
}

export async function getVideoBySlug(slug: string) {
  const ready = await prepareReadDb();
  if (!ready) return null;
  const video = await Video.findOne({
    slug: { $in: getSlugCandidates(slug) },
    isPublished: true,
    isDeleted: false,
  }).lean();
  return video ? serializeDoc<Record<string, unknown>>(video) : null;
}

export async function getConstitutionOverview() {
  const ready = await prepareReadDb();
  if (!ready) {
    return {
      dbConnected: false,
      parts: [] as Array<Record<string, unknown>>,
      schedules: [] as Array<Record<string, unknown>>,
      articles: [] as Array<Record<string, unknown>>,
      amendments: [] as Array<Record<string, unknown>>,
      judgments: [] as Array<Record<string, unknown>>,
    };
  }

  const [parts, schedules, articles, amendments, judgments] = await Promise.all([
    ConstitutionPart.find().sort({ sortOrder: 1 }).lean(),
    ConstitutionSchedule.find().sort({ scheduleNumber: 1 }).lean(),
    ConstitutionArticle.find({ status: "published", isDeleted: false })
      .sort({ sortOrder: 1 })
      .lean(),
    ConstitutionalAmendment.find({ isPublished: true })
      .sort({ amendmentNumber: -1 })
      .lean(),
    CourtJudgment.find({ isPublished: true })
      .sort({ isLandmark: -1, decisionDate: -1 })
      .lean(),
  ]);

  return {
    dbConnected: true,
    parts: serializeDoc<Array<Record<string, unknown>>>(parts),
    schedules: serializeDoc<Array<Record<string, unknown>>>(schedules),
    articles: serializeDoc<Array<Record<string, unknown>>>(articles),
    amendments: serializeDoc<Array<Record<string, unknown>>>(amendments),
    judgments: serializeDoc<Array<Record<string, unknown>>>(judgments),
  };
}

export async function getConstitutionArticleBySlug(slug: string) {
  const ready = await prepareReadDb();
  if (!ready) return null;

  const article = await ConstitutionArticle.findOne({
    slug: { $in: getSlugCandidates(slug) },
    status: "published",
    isDeleted: false,
  })
    .populate("part")
    .populate("relevantAmendments")
    .populate("importantJudgments")
    .populate("relatedVideos")
    .populate("officialSources")
    .lean();

  if (!article) return null;
  return serializeDoc<Record<string, unknown>>(article);
}

export async function getLegalAwarenessList(topicSlug?: string) {
  const ready = await prepareReadDb();
  if (!ready) {
    return {
      dbConnected: false,
      articles: [] as Array<Record<string, unknown>>,
      judgments: [] as Array<Record<string, unknown>>,
    };
  }

  const filter: Record<string, unknown> = {
    status: "published",
    isDeleted: false,
  };
  if (topicSlug) filter.topicSlug = topicSlug;

  const [articles, judgments] = await Promise.all([
    LegalArticle.find(filter)
      .sort({ publishedAt: -1 })
      .populate("relatedJudgments")
      .lean(),
    CourtJudgment.find({ isPublished: true })
      .sort({ isLandmark: -1, decisionDate: -1 })
      .limit(12)
      .lean(),
  ]);

  return {
    dbConnected: true,
    articles: serializeDoc<Array<Record<string, unknown>>>(articles),
    judgments: serializeDoc<Array<Record<string, unknown>>>(judgments),
  };
}

export async function getLegalArticleBySlug(slug: string) {
  const ready = await prepareReadDb();
  if (!ready) return null;

  const article = await LegalArticle.findOne({
    slug: { $in: getSlugCandidates(slug) },
    status: "published",
    isDeleted: false,
  })
    .populate("relatedJudgments")
    .populate("relatedVideos")
    .populate("legalSources")
    .lean();

  if (!article) return null;
  return serializeDoc<Record<string, unknown>>(article);
}
