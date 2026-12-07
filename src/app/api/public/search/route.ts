import { NextResponse } from "next/server";
import { searchAllContent } from "@/lib/db/public-queries";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`search:${ip}`, 60, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").slice(0, 120);
  const results = await searchAllContent(q);
  return NextResponse.json(results);
}
