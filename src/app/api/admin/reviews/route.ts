import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ContentReview } from "@/models/ContentReview";

export async function GET() {
  const auth = await requireApiAuth("dashboard:view");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const items = await ContentReview.find()
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return NextResponse.json({ items });
}
