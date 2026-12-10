import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ensureSystemTaxonomy } from "@/lib/db/bootstrap";
import { NewsArticle } from "@/models/NewsArticle";
import { NewsCategory } from "@/models/NewsCategory";
import { Tag } from "@/models/Tag";
import { ArticleRevision } from "@/models/ArticleRevision";
import { ApprovalHistory } from "@/models/ApprovalHistory";
import { ContentReview } from "@/models/ContentReview";
import { newsArticleInputSchema } from "@/lib/security/validation";
import { sanitizePlainText, sanitizeRichText, isSafeMediaUrl } from "@/lib/security/sanitize";
import { parseYouTubeUrl } from "@/lib/integrations/youtube";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { slugify } from "@/lib/utils";
import type { Types } from "mongoose";

export async function GET(request: Request) {
  const auth = await requireApiAuth("news:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const categorySlug = searchParams.get("category");
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const limit = 20;

  const filter: Record<string, unknown> = { isDeleted: false };
  if (status && status !== "all") filter.status = status;
  if (categorySlug && categorySlug !== "all") filter.categorySlug = categorySlug;

  const [items, total] = await Promise.all([
    NewsArticle.find(filter)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    NewsArticle.countDocuments(filter),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("news:create");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  await ensureSystemTaxonomy();

  try {
    const body = await request.json();
    const parsed = newsArticleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const requestedStatus = input.status || "draft";

    // Server-side workflow RBAC enforcement
    if (requestedStatus === "review" && !hasPermission(auth.user.roleSlug, "news:create")) {
      return NextResponse.json({ error: "Forbidden status transition" }, { status: 403 });
    }
    if (requestedStatus === "approved" && !hasPermission(auth.user.roleSlug, "news:approve")) {
      return NextResponse.json(
        { error: "Only Editors or Admins can approve news articles" },
        { status: 403 }
      );
    }
    if (
      (requestedStatus === "published" || requestedStatus === "scheduled") &&
      !hasPermission(auth.user.roleSlug, "news:publish")
    ) {
      return NextResponse.json(
        { error: "Only Editors or Admins can publish or schedule articles" },
        { status: 403 }
      );
    }

    const category = await NewsCategory.findOne({ slug: input.categorySlug });
    if (!category) {
      return NextResponse.json({ error: "Invalid news category" }, { status: 400 });
    }

    let youtubeVideoId = "";
    let youtubeUrl = "";
    if (input.youtubeUrl && input.youtubeUrl.trim().length > 0) {
      const yt = parseYouTubeUrl(input.youtubeUrl);
      if (!yt.valid || !yt.videoId) {
        return NextResponse.json(
          { error: yt.error || "Invalid YouTube URL" },
          { status: 400 }
        );
      }
      youtubeVideoId = yt.videoId;
      youtubeUrl = yt.canonicalUrl || input.youtubeUrl.trim();
    }

    if (input.featuredImage?.url && !isSafeMediaUrl(input.featuredImage.url)) {
      return NextResponse.json(
        { error: "Featured image URL must be an uploaded asset or valid http/https URL" },
        { status: 400 }
      );
    }

    const rawSlug =
      input.slug?.trim() ||
      slugify(input.title.en || input.title.te) ||
      `news-${Date.now()}`;
    const existingSlug = await NewsArticle.findOne({ slug: rawSlug }).select("_id").lean();
    const finalSlug = existingSlug ? `${rawSlug}-${Date.now().toString(36)}` : rawSlug;

    const tagIds: Types.ObjectId[] = [];
    for (const rawTag of input.tags || []) {
      const clean = sanitizePlainText(rawTag);
      if (!clean) continue;
      const tSlug = slugify(clean) || `tag-${Date.now()}`;
      const tagDoc = await Tag.findOneAndUpdate(
        { slug: tSlug },
        { $setOnInsert: { slug: tSlug, name: { te: clean, en: clean } } },
        { upsert: true, returnDocument: "after" }
      );
      tagIds.push(tagDoc._id);
    }

    const now = new Date();
    const publishedAt = requestedStatus === "published" ? now : null;
    const scheduledAt =
      requestedStatus === "scheduled" && input.scheduledAt
        ? new Date(input.scheduledAt)
        : null;

    if (requestedStatus === "scheduled" && (!scheduledAt || Number.isNaN(scheduledAt.getTime()))) {
      return NextResponse.json(
        { error: "Valid scheduledAt timestamp is required for scheduled status" },
        { status: 400 }
      );
    }

    const created = await NewsArticle.create({
      slug: finalSlug,
      title: {
        te: sanitizePlainText(input.title.te),
        en: sanitizePlainText(input.title.en),
      },
      summary: {
        te: sanitizePlainText(input.summary?.te || ""),
        en: sanitizePlainText(input.summary?.en || ""),
      },
      content: {
        te: sanitizeRichText(input.content.te),
        en: sanitizeRichText(input.content.en),
      },
      category: category._id,
      categorySlug: category.slug,
      tags: tagIds,
      authorName: {
        te: sanitizePlainText(input.authorName?.te || auth.user.name),
        en: sanitizePlainText(input.authorName?.en || auth.user.name),
      },
      featuredImage: input.featuredImage || { url: "" },
      youtubeUrl,
      youtubeVideoId,
      status: requestedStatus,
      isBreaking: Boolean(input.isBreaking),
      isFeatured: Boolean(input.isFeatured),
      publishedAt,
      scheduledAt,
      createdBy: auth.user.id,
      updatedBy: auth.user.id,
      approvedBy:
        requestedStatus === "approved" || requestedStatus === "published"
          ? auth.user.id
          : null,
      seo: input.seo,
    });

    await ArticleRevision.create({
      articleId: created._id,
      version: 1,
      title: created.title,
      summary: created.summary,
      content: created.content,
      status: created.status,
      editedBy: auth.user.id,
      changeNote: input.changeNote || "Initial creation",
    });

    await ApprovalHistory.create({
      entityType: "news",
      entityId: created._id,
      fromStatus: "none",
      toStatus: created.status,
      actorId: auth.user.id,
      actorRole: auth.user.roleSlug,
      note: input.changeNote || "Created",
    });

    if (created.status === "review") {
      await ContentReview.create({
        entityType: "news",
        entityId: created._id,
        entityTitle: created.title.te || created.title.en,
        submittedBy: auth.user.id,
        status: "pending",
      });
    }

    await recordAuditLog({
      actor: auth.user,
      action: "news.create",
      resourceType: "news_article",
      resourceId: created._id.toString(),
      details: { slug: created.slug, status: created.status },
      request,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("[Admin News POST Error]:", err);
    return NextResponse.json(
      { error: "Failed to create news article" },
      { status: 500 }
    );
  }
}
