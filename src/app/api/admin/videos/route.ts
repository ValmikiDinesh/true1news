import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { ensureSystemTaxonomy } from "@/lib/db/bootstrap";
import { Video } from "@/models/Video";
import { VideoCategory } from "@/models/VideoCategory";
import { videoInputSchema } from "@/lib/security/validation";
import { parseYouTubeUrl, isYouTubeApiConfigured } from "@/lib/integrations/youtube";
import { sanitizePlainText, isSafeHttpUrl } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { slugify } from "@/lib/utils";

export async function GET() {
  const auth = await requireApiAuth("video:read");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const items = await Video.find({ isDeleted: false })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(100)
    .lean();

  return NextResponse.json({
    items,
    youtubeApiConfigured: isYouTubeApiConfigured(),
  });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("video:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  await ensureSystemTaxonomy();

  try {
    const body = await request.json();
    const parsed = videoInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const yt = parseYouTubeUrl(parsed.data.youtubeUrl);
    if (!yt.valid || !yt.videoId || !yt.canonicalUrl) {
      return NextResponse.json(
        { error: yt.error || "Invalid YouTube URL" },
        { status: 400 }
      );
    }

    const category = await VideoCategory.findOne({
      slug: parsed.data.categorySlug,
    });
    if (!category) {
      return NextResponse.json({ error: "Invalid video category" }, { status: 400 });
    }

    const customThumb = parsed.data.thumbnailUrl?.trim();
    if (customThumb && !isSafeHttpUrl(customThumb)) {
      return NextResponse.json(
        { error: "Thumbnail URL must use http or https" },
        { status: 400 }
      );
    }

    const baseSlug =
      slugify(parsed.data.title.en || parsed.data.title.te) ||
      `video-${yt.videoId}`;
    const exists = await Video.findOne({ slug: baseSlug }).select("_id").lean();
    const slug = exists ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await Video.create({
      slug,
      youtubeUrl: yt.canonicalUrl,
      youtubeVideoId: yt.videoId,
      title: {
        te: sanitizePlainText(parsed.data.title.te),
        en: sanitizePlainText(parsed.data.title.en),
      },
      description: {
        te: sanitizePlainText(parsed.data.description?.te || ""),
        en: sanitizePlainText(parsed.data.description?.en || ""),
      },
      category: category._id,
      categorySlug: category.slug,
      playlistName: sanitizePlainText(parsed.data.playlistName || ""),
      thumbnailUrl: customThumb || yt.thumbnailUrl || "",
      duration: sanitizePlainText(parsed.data.duration || ""),
      isFeatured: Boolean(parsed.data.isFeatured),
      isPublished:
        parsed.data.isPublished !== undefined ? parsed.data.isPublished : true,
      isShort: yt.isShort,
      sourceType: "manual",
      addedBy: auth.user.id,
      publishedAt: new Date(),
    });

    await recordAuditLog({
      actor: auth.user,
      action: "video.create",
      resourceType: "video",
      resourceId: created._id.toString(),
      details: { youtubeVideoId: yt.videoId },
      request,
    });

    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("[Admin Videos POST Error]:", err);
    return NextResponse.json(
      { error: "Failed to add video" },
      { status: 500 }
    );
  }
}
