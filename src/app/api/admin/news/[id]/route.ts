import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { safeConnectDB } from "@/lib/db/mongoose";
import { NewsArticle } from "@/models/NewsArticle";
import { NewsCategory } from "@/models/NewsCategory";
import { ArticleRevision } from "@/models/ArticleRevision";
import { ApprovalHistory } from "@/models/ApprovalHistory";
import { ContentReview } from "@/models/ContentReview";
import { newsArticleInputSchema } from "@/lib/security/validation";
import { sanitizePlainText, sanitizeRichText, isSafeMediaUrl } from "@/lib/security/sanitize";
import { parseYouTubeUrl } from "@/lib/integrations/youtube";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("news:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const item = await NewsArticle.findOne({ _id: id, isDeleted: false }).lean();
  if (!item) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const revisions = await ArticleRevision.find({ articleId: id })
    .sort({ version: -1 })
    .limit(20)
    .lean();

  return NextResponse.json({ item, revisions });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("news:edit");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const existing = await NewsArticle.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const parsed = newsArticleInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const prevStatus = existing.status;
    const nextStatus = input.status || existing.status;

    if (nextStatus !== prevStatus) {
      if (nextStatus === "approved" && !hasPermission(auth.user.roleSlug, "news:approve")) {
        return NextResponse.json(
          { error: "Only Editors or Admins can approve articles" },
          { status: 403 }
        );
      }
      if (
        (nextStatus === "published" || nextStatus === "scheduled") &&
        !hasPermission(auth.user.roleSlug, "news:publish")
      ) {
        return NextResponse.json(
          { error: "Only Editors or Admins can publish or schedule articles" },
          { status: 403 }
        );
      }
    }

    if (input.categorySlug) {
      const cat = await NewsCategory.findOne({ slug: input.categorySlug });
      if (!cat) {
        return NextResponse.json({ error: "Invalid category" }, { status: 400 });
      }
      existing.category = cat._id;
      existing.categorySlug = cat.slug;
    }

    if (input.title) {
      existing.title = {
        te: sanitizePlainText(input.title.te),
        en: sanitizePlainText(input.title.en),
      };
    }
    if (input.summary) {
      existing.summary = {
        te: sanitizePlainText(input.summary.te),
        en: sanitizePlainText(input.summary.en),
      };
    }
    if (input.content) {
      existing.content = {
        te: sanitizeRichText(input.content.te),
        en: sanitizeRichText(input.content.en),
      };
    }
    if (input.authorName) {
      existing.authorName = {
        te: sanitizePlainText(input.authorName.te),
        en: sanitizePlainText(input.authorName.en),
      };
    }
    if (input.featuredImage) {
      if (input.featuredImage.url && !isSafeMediaUrl(input.featuredImage.url)) {
        return NextResponse.json(
          { error: "Image URL must be an uploaded asset or valid http/https URL" },
          { status: 400 }
        );
      }
      existing.featuredImage = input.featuredImage;
    }
    if (input.youtubeUrl !== undefined) {
      if (input.youtubeUrl.trim() === "") {
        existing.youtubeUrl = "";
        existing.youtubeVideoId = "";
      } else {
        const yt = parseYouTubeUrl(input.youtubeUrl);
        if (!yt.valid || !yt.videoId) {
          return NextResponse.json(
            { error: yt.error || "Invalid YouTube URL" },
            { status: 400 }
          );
        }
        existing.youtubeUrl = yt.canonicalUrl || input.youtubeUrl;
        existing.youtubeVideoId = yt.videoId;
      }
    }

    if (input.isBreaking !== undefined) existing.isBreaking = input.isBreaking;
    if (input.isFeatured !== undefined) existing.isFeatured = input.isFeatured;
    if (input.seo) existing.seo = input.seo;

    existing.status = nextStatus;
    existing.updatedBy = auth.user.id as never;

    if (nextStatus === "published" && !existing.publishedAt) {
      existing.publishedAt = new Date();
    }
    if (nextStatus === "scheduled" && input.scheduledAt) {
      existing.scheduledAt = new Date(input.scheduledAt);
    }
    if (nextStatus === "approved" || nextStatus === "published") {
      existing.approvedBy = auth.user.id as never;
    }

    await existing.save();

    const lastRev = await ArticleRevision.findOne({ articleId: existing._id })
      .sort({ version: -1 })
      .select("version")
      .lean();

    await ArticleRevision.create({
      articleId: existing._id,
      version: (lastRev?.version || 0) + 1,
      title: existing.title,
      summary: existing.summary,
      content: existing.content,
      status: existing.status,
      editedBy: auth.user.id,
      changeNote: input.changeNote || "Updated article",
    });

    if (nextStatus !== prevStatus) {
      await ApprovalHistory.create({
        entityType: "news",
        entityId: existing._id,
        fromStatus: prevStatus,
        toStatus: nextStatus,
        actorId: auth.user.id,
        actorRole: auth.user.roleSlug,
        note: input.changeNote || `Transition ${prevStatus} -> ${nextStatus}`,
      });

      if (nextStatus === "review") {
        await ContentReview.create({
          entityType: "news",
          entityId: existing._id,
          entityTitle: existing.title.te || existing.title.en,
          submittedBy: auth.user.id,
          status: "pending",
        });
      } else if (nextStatus === "approved" || nextStatus === "published") {
        await ContentReview.updateMany(
          { entityType: "news", entityId: existing._id, status: "pending" },
          { $set: { status: "approved", reviewedAt: new Date() } }
        );
      }
    }

    await recordAuditLog({
      actor: auth.user,
      action: "news.update",
      resourceType: "news_article",
      resourceId: existing._id.toString(),
      details: { prevStatus, nextStatus },
      request,
    });

    return NextResponse.json({ item: existing });
  } catch (err) {
    console.error("[Admin News PATCH Error]:", err);
    return NextResponse.json(
      { error: "Failed to update article" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("news:delete");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const updated = await NewsArticle.findOneAndUpdate(
    { _id: id, isDeleted: false },
    {
      $set: {
        isDeleted: true,
        deletedAt: new Date(),
        status: "archived",
        updatedBy: auth.user.id,
      },
    },
    { returnDocument: "after" }
  );

  if (!updated) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  await recordAuditLog({
    actor: auth.user,
    action: "news.delete",
    resourceType: "news_article",
    resourceId: id,
    request,
  });

  return NextResponse.json({ ok: true });
}
