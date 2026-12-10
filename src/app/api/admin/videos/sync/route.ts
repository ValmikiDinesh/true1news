import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ensureSystemTaxonomy } from "@/lib/db/bootstrap";
import { YouTubeChannel } from "@/models/YouTubeChannel";
import { Video } from "@/models/Video";
import { VideoCategory } from "@/models/VideoCategory";
import {
  fetchYouTubeChannelUploads,
  isYouTubeApiConfigured,
} from "@/lib/integrations/youtube";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { slugify } from "@/lib/utils";

const syncSchema = z.object({
  channelId: z.string().min(4).max(80).trim(),
  channelTitle: z.string().max(120).trim().optional(),
  defaultCategorySlug: z.string().default("news-bulletins"),
});

export async function GET() {
  const auth = await requireApiAuth("video:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const channels = await YouTubeChannel.find().sort({ createdAt: -1 }).lean();
  return NextResponse.json({
    configured: isYouTubeApiConfigured(),
    channels,
  });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("video:sync");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  await ensureSystemTaxonomy();

  const body = await request.json();
  const parsed = syncSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid YouTube Channel ID is required" },
      { status: 400 }
    );
  }

  const channel = await YouTubeChannel.findOneAndUpdate(
    { channelId: parsed.data.channelId },
    {
      $setOnInsert: {
        channelId: parsed.data.channelId,
        title: parsed.data.channelTitle || parsed.data.channelId,
        addedBy: auth.user.id,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  const syncResult = await fetchYouTubeChannelUploads(parsed.data.channelId, 20);
  if (!syncResult.configured || syncResult.error) {
    channel.lastSyncedAt = new Date();
    channel.lastSyncStatus = "failed";
    channel.lastSyncMessage = syncResult.error || "Sync failed";
    await channel.save();

    return NextResponse.json(
      {
        configured: syncResult.configured,
        syncedCount: 0,
        error: syncResult.error,
        channel,
      },
      { status: syncResult.configured ? 502 : 200 }
    );
  }

  const cat = await VideoCategory.findOne({
    slug: parsed.data.defaultCategorySlug,
  });

  let createdCount = 0;
  let updatedCount = 0;

  for (const item of syncResult.items) {
    const existing = await Video.findOne({
      youtubeVideoId: item.videoId,
      isDeleted: false,
    });
    if (existing) {
      existing.title = {
        te: existing.title.te || item.title,
        en: item.title,
      };
      existing.description = {
        te: existing.description.te || item.description,
        en: item.description,
      };
      existing.thumbnailUrl = item.thumbnailUrl;
      existing.publishedAt = new Date(item.publishedAt);
      await existing.save();
      updatedCount += 1;
    } else {
      const baseSlug = slugify(item.title) || `yt-${item.videoId}`;
      const slugClash = await Video.findOne({ slug: baseSlug }).select("_id").lean();
      await Video.create({
        slug: slugClash ? `${baseSlug}-${item.videoId}` : baseSlug,
        youtubeUrl: item.youtubeUrl,
        youtubeVideoId: item.videoId,
        title: { te: item.title, en: item.title },
        description: { te: item.description, en: item.description },
        category: cat?._id || null,
        categorySlug: cat?.slug || "news-bulletins",
        thumbnailUrl: item.thumbnailUrl,
        isPublished: true,
        sourceType: "youtube_sync",
        channelId: parsed.data.channelId,
        publishedAt: new Date(item.publishedAt),
        addedBy: auth.user.id,
      });
      createdCount += 1;
    }
  }

  channel.uploadsPlaylistId = syncResult.uploadsPlaylistId || "";
  channel.lastSyncedAt = new Date();
  channel.lastSyncStatus = "success";
  channel.lastSyncMessage = `Created ${createdCount}, updated ${updatedCount}`;
  await channel.save();

  await recordAuditLog({
    actor: auth.user,
    action: "video.youtube_sync",
    resourceType: "youtube_channel",
    resourceId: parsed.data.channelId,
    details: { createdCount, updatedCount },
    request,
  });

  return NextResponse.json({
    configured: true,
    createdCount,
    updatedCount,
    channel,
  });
}
