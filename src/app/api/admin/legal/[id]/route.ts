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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("legal:edit");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const existing = await LegalArticle.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = legalArticleInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const prevStatus = existing.status;
  const nextStatus = input.status || existing.status;

  if (
    (nextStatus === "approved" || nextStatus === "published") &&
    !hasPermission(auth.user.roleSlug, "legal:publish")
  ) {
    return NextResponse.json(
      { error: "Legal Reviewer or Administrator permission required" },
      { status: 403 }
    );
  }

  if (input.topicSlug) existing.topicSlug = input.topicSlug;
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
  if (input.featuredImage) {
    if (input.featuredImage.url && !isSafeMediaUrl(input.featuredImage.url)) {
      return NextResponse.json({ error: "Invalid image URL" }, { status: 400 });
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
  if (input.sourceCitations) existing.sourceCitations = input.sourceCitations;
  if (input.applicableLaws) existing.applicableLaws = input.applicableLaws;
  if (input.reviewerName) {
    existing.reviewerName = {
      te: sanitizePlainText(input.reviewerName.te),
      en: sanitizePlainText(input.reviewerName.en),
    };
  }
  if (input.lastVerifiedDate) {
    existing.lastVerifiedDate = new Date(input.lastVerifiedDate);
  }

  existing.status = nextStatus;
  if (nextStatus === "published" && !existing.publishedAt) {
    existing.publishedAt = new Date();
  }
  if (nextStatus === "approved" || nextStatus === "published") {
    existing.reviewer = auth.user.id as never;
    existing.approvedBy = auth.user.id as never;
    if (!existing.lastVerifiedDate) existing.lastVerifiedDate = new Date();
  }

  await existing.save();

  if (nextStatus !== prevStatus) {
    await ApprovalHistory.create({
      entityType: "legal",
      entityId: existing._id,
      fromStatus: prevStatus,
      toStatus: nextStatus,
      actorId: auth.user.id,
      actorRole: auth.user.roleSlug,
      note: `Transition ${prevStatus} -> ${nextStatus}`,
    });

    if (nextStatus === "review") {
      await ContentReview.create({
        entityType: "legal",
        entityId: existing._id,
        entityTitle: existing.title.te || existing.title.en,
        submittedBy: auth.user.id,
        status: "pending",
      });
    } else if (nextStatus === "approved" || nextStatus === "published") {
      await ContentReview.updateMany(
        { entityType: "legal", entityId: existing._id, status: "pending" },
        { $set: { status: "approved", reviewedAt: new Date() } }
      );
    }
  }

  await recordAuditLog({
    actor: auth.user,
    action: "legal.update",
    resourceType: "legal_article",
    resourceId: id,
    details: { prevStatus, nextStatus },
    request,
  });

  return NextResponse.json({ item: existing });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("legal:publish");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  await LegalArticle.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { isDeleted: true, deletedAt: new Date(), status: "archived" } }
  );

  await recordAuditLog({
    actor: auth.user,
    action: "legal.delete",
    resourceType: "legal_article",
    resourceId: id,
    request,
  });

  return NextResponse.json({ ok: true });
}
