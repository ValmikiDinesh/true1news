import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/seo/metadata";
import { safeConnectDB } from "@/lib/db/mongoose";
import { NewsArticle } from "@/models/NewsArticle";
import { Video } from "@/models/Video";
import { ConstitutionArticle } from "@/models/ConstitutionArticle";
import { LegalArticle } from "@/models/LegalArticle";
import { LEGAL_AWARENESS_TOPICS, NEWS_CATEGORIES_SEED } from "@/types";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl();
  const now = new Date();

  const staticRoutes = [
    "",
    "/news",
    "/videos",
    "/constitution",
    "/constitution/preamble",
    "/constitution/parts",
    "/constitution/schedules",
    "/constitution/amendments",
    "/constitution/judgments",
    "/legal-awareness",
    "/about",
    "/contact",
    "/editorial-policy",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
    "/corrections-policy",
  ].map((p) => ({
    url: `${baseUrl}${p}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: p === "" ? 1 : 0.8,
  }));

  const categoryRoutes = NEWS_CATEGORIES_SEED.map((c) => ({
    url: `${baseUrl}/news/${c.slug}`,
    lastModified: now,
    changeFrequency: "hourly" as const,
    priority: 0.8,
  }));

  const legalTopicRoutes = LEGAL_AWARENESS_TOPICS.map((t) => ({
    url: `${baseUrl}/legal-awareness/${t.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const db = await safeConnectDB();
  if (!db.connected) {
    return [...staticRoutes, ...categoryRoutes, ...legalTopicRoutes];
  }

  const [articles, videos, constitutionArticles, legalArticles] =
    await Promise.all([
      NewsArticle.find({ status: "published", isDeleted: false })
        .select("slug updatedAt")
        .sort({ publishedAt: -1 })
        .limit(500)
        .lean(),
      Video.find({ isPublished: true, isDeleted: false })
        .select("slug updatedAt")
        .sort({ publishedAt: -1 })
        .limit(200)
        .lean(),
      ConstitutionArticle.find({ status: "published", isDeleted: false })
        .select("slug updatedAt")
        .lean(),
      LegalArticle.find({ status: "published", isDeleted: false })
        .select("slug updatedAt")
        .lean(),
    ]);

  const dynamicEntries: MetadataRoute.Sitemap = [
    ...articles.map((a) => ({
      url: `${baseUrl}/article/${a.slug}`,
      lastModified: a.updatedAt || now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...videos.map((v) => ({
      url: `${baseUrl}/videos/${v.slug}`,
      lastModified: v.updatedAt || now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...constitutionArticles.map((c) => ({
      url: `${baseUrl}/constitution/articles/${c.slug}`,
      lastModified: c.updatedAt || now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...legalArticles.map((l) => ({
      url: `${baseUrl}/legal-awareness/article/${l.slug}`,
      lastModified: l.updatedAt || now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...legalTopicRoutes,
    ...dynamicEntries,
  ];
}
