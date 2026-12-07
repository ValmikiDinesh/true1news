import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ConstitutionArticle } from "@/models/ConstitutionArticle";
import { ConstitutionPart } from "@/models/ConstitutionPart";
import { ConstitutionArticleVersion } from "@/models/ConstitutionArticleVersion";
import { ContentReview } from "@/models/ContentReview";
import { ApprovalHistory } from "@/models/ApprovalHistory";
import { constitutionArticleInputSchema } from "@/lib/security/validation";
import { sanitizePlainText, sanitizeRichText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth("constitution:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const item = await ConstitutionArticle.findOne({ _id: id, isDeleted: false }).lean();
  if (!item) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const versions = await ConstitutionArticleVersion.find({ articleId: id })
    .sort({ version: -1 })
    .limit(30)
    .lean();

  return NextResponse.json({ item, versions });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("constitution:edit");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const existing = await ConstitutionArticle.findOne({ _id: id, isDeleted: false });
  if (!existing) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = constitutionArticleInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const prevStatus = existing.status;
  const nextStatus = input.status || existing.status;

  // Enforce Legal Review before publishing
  if (nextStatus === "approved") {
    if (!hasPermission(auth.user.roleSlug, "constitution:review")) {
      return NextResponse.json(
        { error: "Only Legal Reviewer or Administrator can approve constitutional content" },
        { status: 403 }
      );
    }
    existing.reviewedBy = auth.user.id as never;
    existing.approvedBy = auth.user.id as never;
  }

  if (nextStatus === "published") {
    if (!hasPermission(auth.user.roleSlug, "constitution:publish")) {
      return NextResponse.json(
        { error: "Insufficient permission to publish constitutional content" },
        { status: 403 }
      );
    }
    // Must already be approved or reviewed (or reviewer/admin approving+publishing after review)
    const hasPriorReview =
      prevStatus === "approved" ||
      prevStatus === "published" ||
      Boolean(existing.reviewedBy) ||
      (prevStatus === "review" && hasPermission(auth.user.roleSlug, "constitution:review"));
    if (!hasPriorReview) {
      return NextResponse.json(
        {
          error:
            "Legal review is required before publishing constitutional explanations. Submit to 'review' first.",
        },
        { status: 400 }
      );
    }
    if (!existing.reviewedBy) existing.reviewedBy = auth.user.id as never;
    if (!existing.approvedBy) existing.approvedBy = auth.user.id as never;
    if (!existing.publishedAt) existing.publishedAt = new Date();
  }

  if (input.partNumber) {
    const part = await ConstitutionPart.findOne({ partNumber: input.partNumber });
    existing.partNumber = input.partNumber;
    existing.part = part?._id || null;
  }
  if (input.title) {
    existing.title = {
      te: sanitizePlainText(input.title.te),
      en: sanitizePlainText(input.title.en),
    };
  }
  if (input.provisionStatus) existing.provisionStatus = input.provisionStatus;
  if (input.historicalNote) {
    existing.historicalNote = {
      te: sanitizePlainText(input.historicalNote.te),
      en: sanitizePlainText(input.historicalNote.en),
    };
  }
  if (input.officialEnglishText !== undefined) {
    existing.officialEnglishText = sanitizeRichText(input.officialEnglishText);
  }
  if (input.teluguTranslation !== undefined) {
    existing.teluguTranslation = sanitizeRichText(input.teluguTranslation);
  }
  if (input.simpleExplanation) {
    existing.simpleExplanation = {
      te: sanitizeRichText(input.simpleExplanation.te),
      en: sanitizeRichText(input.simpleExplanation.en),
    };
  }
  if (input.detailedExplanation) {
    existing.detailedExplanation = {
      te: sanitizeRichText(input.detailedExplanation.te),
      en: sanitizeRichText(input.detailedExplanation.en),
    };
  }
  if (input.clauses) existing.clauses = input.clauses;
  if (input.relatedArticles) existing.relatedArticles = input.relatedArticles;
  if (input.relevantAmendments) {
    existing.relevantAmendments = input.relevantAmendments as never;
  }
  if (input.importantJudgments) {
    existing.importantJudgments = input.importantJudgments as never;
  }
  if (input.relatedVideos) {
    existing.relatedVideos = input.relatedVideos as never;
  }
  if (input.sourceCitations) existing.sourceCitations = input.sourceCitations;
  if (input.lastVerifiedDate) {
    existing.lastVerifiedDate = new Date(input.lastVerifiedDate);
  }

  existing.status = nextStatus;
  existing.version += 1;
  await existing.save();

  await ConstitutionArticleVersion.create({
    articleId: existing._id,
    articleNumber: existing.articleNumber,
    version: existing.version,
    title: existing.title,
    provisionStatus: existing.provisionStatus,
    officialEnglishText: existing.officialEnglishText,
    teluguTranslation: existing.teluguTranslation,
    simpleExplanation: existing.simpleExplanation,
    detailedExplanation: existing.detailedExplanation,
    status: existing.status,
    editedBy: auth.user.id,
    reviewedBy: existing.reviewedBy || null,
    changeNote: input.changeNote || `Updated to version ${existing.version}`,
  });

  if (nextStatus !== prevStatus) {
    await ApprovalHistory.create({
      entityType: "constitution",
      entityId: existing._id,
      fromStatus: prevStatus,
      toStatus: nextStatus,
      actorId: auth.user.id,
      actorRole: auth.user.roleSlug,
      note: input.changeNote || `Status changed ${prevStatus} -> ${nextStatus}`,
    });

    if (nextStatus === "review") {
      await ContentReview.create({
        entityType: "constitution",
        entityId: existing._id,
        entityTitle: `Article ${existing.articleNumber}: ${existing.title.en}`,
        submittedBy: auth.user.id,
        status: "pending",
      });
    } else if (nextStatus === "approved" || nextStatus === "published") {
      await ContentReview.updateMany(
        { entityType: "constitution", entityId: existing._id, status: "pending" },
        { $set: { status: "approved", reviewedAt: new Date() } }
      );
    }
  }

  await recordAuditLog({
    actor: auth.user,
    action: "constitution.update",
    resourceType: "constitution_article",
    resourceId: existing._id.toString(),
    details: { version: existing.version, prevStatus, nextStatus },
    request,
  });

  return NextResponse.json({ item: existing });
}
