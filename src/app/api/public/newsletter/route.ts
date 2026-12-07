import { NextResponse } from "next/server";
import { safeConnectDB } from "@/lib/db/mongoose";
import { NewsletterSubscriber } from "@/models/NewsletterSubscriber";
import { newsletterSchema } from "@/lib/security/validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const ip = getClientIp(request);
  const rl = checkRateLimit(`newsletter:${ip}`, 10, 60 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many subscription requests. Please try again later." },
      { status: 429 }
    );
  }

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json(
      { error: "Newsletter service temporarily unavailable" },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    await NewsletterSubscriber.updateOne(
      { email: parsed.data.email },
      {
        $set: {
          preferredLanguage: parsed.data.preferredLanguage,
          isActive: true,
          unsubscribedAt: null,
        },
        $setOnInsert: { subscribedAt: new Date() },
      },
      { upsert: true }
    );

    return NextResponse.json({
      ok: true,
      message:
        parsed.data.preferredLanguage === "te"
          ? "వార్తాలేఖ సభ్యత్వం విజయవంతంగా నమోదైంది."
          : "Successfully subscribed to TRUE1NEWS updates.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process subscription" },
      { status: 500 }
    );
  }
}
