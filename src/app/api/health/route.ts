import { NextResponse } from "next/server";
import { safeConnectDB } from "@/lib/db/mongoose";
import { isCloudinaryConfigured } from "@/lib/integrations/cloudinary";
import { isYouTubeApiConfigured } from "@/lib/integrations/youtube";
import { getAIProviderStatus } from "@/lib/integrations/ai-presenter";

export async function GET() {
  const db = await safeConnectDB();
  return NextResponse.json(
    {
      app: "TRUE1NEWS",
      status: db.connected ? "ok" : "degraded",
      database: {
        connected: db.connected,
        error: db.connected ? undefined : db.error,
      },
      integrations: {
        cloudinary: isCloudinaryConfigured(),
        youtubeDataApi: isYouTubeApiConfigured(),
        analytics: Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim()),
        sentry: Boolean(process.env.SENTRY_DSN?.trim()),
        aiProviders: getAIProviderStatus(),
      },
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
