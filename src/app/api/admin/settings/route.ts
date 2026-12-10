import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { SiteSetting } from "@/models/SiteSetting";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

const settingSchema = z.object({
  key: z.string().min(2).max(80).trim(),
  value: z.unknown(),
});

export async function GET() {
  const auth = await requireApiAuth("settings:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const items = await SiteSetting.find().sort({ key: 1 }).lean();
  return NextResponse.json({ items });
}

export async function PUT(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("settings:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const body = await request.json();
  const parsed = settingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid setting payload" }, { status: 400 });
  }

  const updated = await SiteSetting.findOneAndUpdate(
    { key: parsed.data.key },
    { $set: { value: parsed.data.value, updatedBy: auth.user.id } },
    { upsert: true, returnDocument: "after" }
  );

  await recordAuditLog({
    actor: auth.user,
    action: "settings.update",
    resourceType: "site_setting",
    resourceId: parsed.data.key,
    request,
  });

  return NextResponse.json({ item: updated });
}
