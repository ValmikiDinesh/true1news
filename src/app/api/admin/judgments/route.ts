import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { CourtJudgment } from "@/models/CourtJudgment";
import { judgmentInputSchema } from "@/lib/security/validation";
import { sanitizePlainText, sanitizeRichText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { slugify } from "@/lib/utils";

export async function GET() {
  const auth = await requireApiAuth("constitution:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const items = await CourtJudgment.find().sort({ createdAt: -1 }).lean();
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

  const body = await request.json();
  const parsed = judgmentInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const baseSlug = slugify(input.caseName.en) || `judgment-${Date.now()}`;
  const exists = await CourtJudgment.findOne({ slug: baseSlug }).lean();
  const slug = exists ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const created = await CourtJudgment.create({
    slug,
    caseName: {
      te: sanitizePlainText(input.caseName.te),
      en: sanitizePlainText(input.caseName.en),
    },
    citation: sanitizePlainText(input.citation || ""),
    court: sanitizePlainText(input.court),
    decisionDate: input.decisionDate ? new Date(input.decisionDate) : null,
    bench: sanitizePlainText(input.bench || ""),
    summary: {
      te: sanitizeRichText(input.summary?.te || ""),
      en: sanitizeRichText(input.summary?.en || ""),
    },
    keyPrinciples: {
      te: sanitizeRichText(input.keyPrinciples?.te || ""),
      en: sanitizeRichText(input.keyPrinciples?.en || ""),
    },
    relatedArticles: input.relatedArticles || [],
    sourceUrl: input.sourceUrl || "",
    isLandmark: Boolean(input.isLandmark),
    isPublished: input.isPublished !== undefined ? input.isPublished : true,
    createdBy: auth.user.id,
  });

  await recordAuditLog({
    actor: auth.user,
    action: "judgment.create",
    resourceType: "court_judgment",
    resourceId: created._id.toString(),
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
