import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ensureSystemTaxonomy } from "@/lib/db/bootstrap";
import { ConstitutionArticle } from "@/models/ConstitutionArticle";
import { ConstitutionPart } from "@/models/ConstitutionPart";
import { ConstitutionArticleVersion } from "@/models/ConstitutionArticleVersion";
import { ContentReview } from "@/models/ContentReview";
import { ApprovalHistory } from "@/models/ApprovalHistory";
import { constitutionArticleInputSchema } from "@/lib/security/validation";
import { sanitizePlainText, sanitizeRichText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { slugify } from "@/lib/utils";

function computeArticleSortOrder(articleNumber: string): number {
  const match = articleNumber.match(/^(\d+)([A-Za-z]*)$/);
  if (!match) return 9999;
  const base = Number(match[1]);
  const suffix = match[2]?.toUpperCase() || "";
  let frac = 0;
  for (let i = 0; i < suffix.length; i += 1) {
    frac += (suffix.charCodeAt(i) - 64) / Math.pow(100, i + 1);
  }
  return base + frac;
}

export async function GET() {
  const auth = await requireApiAuth("constitution:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  await ensureSystemTaxonomy();

  const [articles, parts] = await Promise.all([
    ConstitutionArticle.find({ isDeleted: false })
      .sort({ sortOrder: 1 })
      .lean(),
    ConstitutionPart.find().sort({ sortOrder: 1 }).lean(),
  ]);

  return NextResponse.json({ items: articles, parts });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("constitution:edit");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  await ensureSystemTaxonomy();

  try {
    const body = await request.json();
    const parsed = constitutionArticleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const requestedStatus = input.status || "draft";

    // Mandatory legal review gate before publishing constitutional content
    if (requestedStatus === "published") {
      return NextResponse.json(
        {
          error:
            "Constitutional explanations require legal review first. Submit for review, then approve/publish via legal review.",
        },
        { status: 400 }
      );
    }
    if (
      requestedStatus === "approved" &&
      !hasPermission(auth.user.roleSlug, "constitution:review")
    ) {
      return NextResponse.json(
        { error: "Only a Legal Reviewer or Administrator can approve constitutional articles" },
        { status: 403 }
      );
    }

    const exists = await ConstitutionArticle.findOne({
      articleNumber: input.articleNumber,
      isDeleted: false,
    }).lean();
    if (exists) {
      return NextResponse.json(
        { error: `Article ${input.articleNumber} already exists` },
        { status: 409 }
      );
    }

    const part = await ConstitutionPart.findOne({ partNumber: input.partNumber });
    const slug = `article-${slugify(input.articleNumber)}`;
    const sortOrder = input.sortOrder ?? computeArticleSortOrder(input.articleNumber);

    const created = await ConstitutionArticle.create({
      articleNumber: input.articleNumber,
      sortOrder,
      slug,
      part: part?._id || null,
      partNumber: input.partNumber,
      title: {
        te: sanitizePlainText(input.title.te),
        en: sanitizePlainText(input.title.en),
      },
      provisionStatus: input.provisionStatus,
      historicalNote: {
        te: sanitizePlainText(input.historicalNote?.te || ""),
        en: sanitizePlainText(input.historicalNote?.en || ""),
      },
      officialEnglishText: sanitizeRichText(input.officialEnglishText),
      teluguTranslation: sanitizeRichText(input.teluguTranslation),
      simpleExplanation: {
        te: sanitizeRichText(input.simpleExplanation?.te || ""),
        en: sanitizeRichText(input.simpleExplanation?.en || ""),
      },
      detailedExplanation: {
        te: sanitizeRichText(input.detailedExplanation?.te || ""),
        en: sanitizeRichText(input.detailedExplanation?.en || ""),
      },
      clauses: input.clauses || [],
      relatedArticles: input.relatedArticles || [],
      relevantAmendments: input.relevantAmendments || [],
      importantJudgments: input.importantJudgments || [],
      relatedVideos: input.relatedVideos || [],
      sourceCitations: input.sourceCitations || [],
      lastVerifiedDate: input.lastVerifiedDate
        ? new Date(input.lastVerifiedDate)
        : null,
      status: requestedStatus,
      version: 1,
      createdBy: auth.user.id,
      reviewedBy:
        requestedStatus === "approved" ? auth.user.id : null,
      approvedBy:
        requestedStatus === "approved" ? auth.user.id : null,
    });

    await ConstitutionArticleVersion.create({
      articleId: created._id,
      articleNumber: created.articleNumber,
      version: 1,
      title: created.title,
      provisionStatus: created.provisionStatus,
      officialEnglishText: created.officialEnglishText,
      teluguTranslation: created.teluguTranslation,
      simpleExplanation: created.simpleExplanation,
      detailedExplanation: created.detailedExplanation,
      status: created.status,
      editedBy: auth.user.id,
      changeNote: input.changeNote || "Initial draft",
    });

    await ApprovalHistory.create({
      entityType: "constitution",
      entityId: created._id,
      fromStatus: "none",
      toStatus: created.status,
      actorId: auth.user.id,
      actorRole: auth.user.roleSlug,
      note: input.changeNote || "Created",
    });

    if (created.status === "review") {
      await ContentReview.create({
        entityType: "constitution",
        entityId: created._id,
        entityTitle: `Article ${created.articleNumber}: ${created.title.en}`,
        submittedBy: auth.user.id,
        status: "pending",
      });
    }

    await recordAuditLog({
      actor: auth.user,
      action: "constitution.create",
      resourceType: "constitution_article",
      resourceId: created._id.toString(),
      details: { articleNumber: created.articleNumber, status: created.status },
      request,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("[Admin Constitution POST Error]:", err);
    return NextResponse.json(
      { error: "Failed to create constitution article" },
      { status: 500 }
    );
  }
}
