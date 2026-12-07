import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ConstitutionalAmendment } from "@/models/ConstitutionalAmendment";
import { amendmentInputSchema } from "@/lib/security/validation";
import { sanitizePlainText, sanitizeRichText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET() {
  const auth = await requireApiAuth("constitution:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const items = await ConstitutionalAmendment.find()
    .sort({ amendmentNumber: -1 })
    .lean();
  return NextResponse.json({ items });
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

  const body = await request.json();
  const parsed = amendmentInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const slug = `amendment-${input.amendmentNumber}`;
  const exists = await ConstitutionalAmendment.findOne({
    amendmentNumber: input.amendmentNumber,
  }).lean();
  if (exists) {
    return NextResponse.json(
      { error: `Amendment ${input.amendmentNumber} already exists` },
      { status: 409 }
    );
  }

  const created = await ConstitutionalAmendment.create({
    amendmentNumber: input.amendmentNumber,
    slug,
    title: {
      te: sanitizePlainText(input.title.te),
      en: sanitizePlainText(input.title.en),
    },
    enactedDate: input.enactedDate ? new Date(input.enactedDate) : null,
    effectiveDate: input.effectiveDate ? new Date(input.effectiveDate) : null,
    summary: {
      te: sanitizeRichText(input.summary?.te || ""),
      en: sanitizeRichText(input.summary?.en || ""),
    },
    keyChanges: {
      te: sanitizeRichText(input.keyChanges?.te || ""),
      en: sanitizeRichText(input.keyChanges?.en || ""),
    },
    affectedArticles: input.affectedArticles || [],
    officialSourceUrl: input.officialSourceUrl || "",
    isPublished: input.isPublished !== undefined ? input.isPublished : true,
    createdBy: auth.user.id,
  });

  await recordAuditLog({
    actor: auth.user,
    action: "amendment.create",
    resourceType: "constitutional_amendment",
    resourceId: created._id.toString(),
    request,
  });

  return NextResponse.json({ item: created }, { status: 201 });
}
