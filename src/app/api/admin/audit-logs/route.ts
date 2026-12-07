import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { AuditLog } from "@/models/AuditLog";

export async function GET() {
  const auth = await requireApiAuth("audit:view");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ items: logs });
}
