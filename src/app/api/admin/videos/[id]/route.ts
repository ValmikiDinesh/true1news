import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { Video } from "@/models/Video";
import { VideoCategory } from "@/models/VideoCategory";
import { videoInputSchema } from "@/lib/security/validation";
import { parseYouTubeUrl } from "@/lib/integrations/youtube";
import { sanitizePlainText, isSafeHttpUrl } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("video:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const video = await Video.findOne({ _id: id, isDeleted: false });
  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const body = await request.json();
  const parsed = videoInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payload" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  if (input.youtubeUrl) {
    const yt = parseYouTubeUrl(input.youtubeUrl);
    if (!yt.valid || !yt.videoId || !yt.canonicalUrl) {
      return NextResponse.json(
        { error: yt.error || "Invalid YouTube URL" },
        { status: 400 }
      );
    }
    video.youtubeUrl = yt.canonicalUrl;
    video.youtubeVideoId = yt.videoId;
    video.isShort = yt.isShort;
    if (!input.thumbnailUrl && yt.thumbnailUrl) {
      video.thumbnailUrl = yt.thumbnailUrl;
    }
  }

  if (input.categorySlug) {
    const cat = await VideoCategory.findOne({ slug: input.categorySlug });
    if (!cat) {
      return NextResponse.json({ error: "Invalid video category" }, { status: 400 });
    }
    video.category = cat._id;
    video.categorySlug = cat.slug;
  }

  if (input.title) {
    video.title = {
      te: sanitizePlainText(input.title.te),
      en: sanitizePlainText(input.title.en),
    };
  }
  if (input.description) {
    video.description = {
      te: sanitizePlainText(input.description.te),
      en: sanitizePlainText(input.description.en),
    };
  }
  if (input.playlistName !== undefined) {
    video.playlistName = sanitizePlainText(input.playlistName);
  }
  if (input.thumbnailUrl !== undefined && input.thumbnailUrl.trim() !== "") {
    if (!isSafeHttpUrl(input.thumbnailUrl)) {
      return NextResponse.json({ error: "Invalid thumbnail URL" }, { status: 400 });
    }
    video.thumbnailUrl = input.thumbnailUrl.trim();
  }
  if (input.isFeatured !== undefined) video.isFeatured = input.isFeatured;
  if (input.isPublished !== undefined) video.isPublished = input.isPublished;

  await video.save();

  await recordAuditLog({
    actor: auth.user,
    action: "video.update",
    resourceType: "video",
    resourceId: id,
    request,
  });

  return NextResponse.json({ item: video });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("video:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { id } = await context.params;
  const video = await Video.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { $set: { isDeleted: true, deletedAt: new Date(), isPublished: false } },
    { returnDocument: "after" }
  );
  if (!video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  await recordAuditLog({
    actor: auth.user,
    action: "video.delete",
    resourceType: "video",
    resourceId: id,
    request,
  });

  return NextResponse.json({ ok: true });
}
