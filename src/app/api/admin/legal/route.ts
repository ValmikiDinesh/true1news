import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { safeConnectDB } from "@/lib/db/mongoose";
import { LegalArticle } from "@/models/LegalArticle";
import { ContentReview } from "@/models/ContentReview";
import { ApprovalHistory } from "@/models/ApprovalHistory";
import { legalArticleInputSchema } from "@/lib/security/validation";
import { sanitizePlainText, sanitizeRichText, isSafeMediaUrl } from "@/lib/security/sanitize";
import { parseYouTubeUrl } from "@/lib/integrations/youtube";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { slugify } from "@/lib/utils";

export async function GET() {
  const auth = await requireApiAuth("legal:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const items = await LegalArticle.find({ isDeleted: false })
    .sort({ updatedAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("legal:edit");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = legalArticleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const requestedStatus = input.status || "draft";

    if (
      (requestedStatus === "approved" || requestedStatus === "published") &&
      !hasPermission(auth.user.roleSlug, "legal:publish")
    ) {
      return NextResponse.json(
        { error: "Legal Reviewer or Administrator permission required to approve/publish" },
        { status: 403 }
      );
    }

    if (input.featuredImage?.url && !isSafeMediaUrl(input.featuredImage.url)) {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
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

    const rawSlug =
      input.slug?.trim() ||
      slugify(input.title.en || input.title.te) ||
      `legal-${Date.now()}`;
    const exists = await LegalArticle.findOne({ slug: rawSlug }).select("_id").lean();
    const slug = exists ? `${rawSlug}-${Date.now().toString(36)}` : rawSlug;

    const created = await LegalArticle.create({
      slug,
      topicSlug: input.topicSlug,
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
      featuredImage: input.featuredImage || { url: "" },
      youtubeUrl,
      youtubeVideoId,
      authorName: {
        te: sanitizePlainText(input.authorName?.te || auth.user.name),
        en: sanitizePlainText(input.authorName?.en || auth.user.name),
      },
      reviewerName: {
        te: sanitizePlainText(input.reviewerName?.te || ""),
        en: sanitizePlainText(input.reviewerName?.en || ""),
      },
      sourceCitations: input.sourceCitations || [],
      applicableLaws: input.applicableLaws || [],
      relatedJudgments: input.relatedJudgments || [],
      relatedVideos: input.relatedVideos || [],
      status: requestedStatus,
      lastVerifiedDate: input.lastVerifiedDate
        ? new Date(input.lastVerifiedDate)
        : requestedStatus === "published"
          ? new Date()
          : null,
      publishedAt: requestedStatus === "published" ? new Date() : null,
      createdBy: auth.user.id,
      reviewer:
        requestedStatus === "approved" || requestedStatus === "published"
          ? auth.user.id
          : null,
      approvedBy:
        requestedStatus === "approved" || requestedStatus === "published"
          ? auth.user.id
          : null,
    });

    await ApprovalHistory.create({
      entityType: "legal",
      entityId: created._id,
      fromStatus: "none",
      toStatus: created.status,
      actorId: auth.user.id,
      actorRole: auth.user.roleSlug,
      note: "Initial legal awareness article",
    });

    if (created.status === "review") {
      await ContentReview.create({
        entityType: "legal",
        entityId: created._id,
        entityTitle: created.title.te || created.title.en,
        submittedBy: auth.user.id,
        status: "pending",
      });
    }

    await recordAuditLog({
      actor: auth.user,
      action: "legal.create",
      resourceType: "legal_article",
      resourceId: created._id.toString(),
      request,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("[Admin Legal POST Error]:", err);
    return NextResponse.json(
      { error: "Failed to create legal awareness article" },
      { status: 500 }
    );
  }
}
