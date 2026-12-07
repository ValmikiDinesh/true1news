import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth/session";
import { safeConnectDB } from "@/lib/db/mongoose";
import { MediaAsset } from "@/models/MediaAsset";
import {
  isCloudinaryConfigured,
  uploadImageToCloudinary,
  validateImageUpload,
} from "@/lib/integrations/cloudinary";
import { isSafeHttpUrl, sanitizePlainText } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/security/audit";
import { verifySameOrigin } from "@/lib/security/csrf";

export async function GET() {
  const auth = await requireApiAuth("media:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const items = await MediaAsset.find().sort({ createdAt: -1 }).limit(50).lean();
  return NextResponse.json({
    cloudinaryConfigured: isCloudinaryConfigured(),
    items,
  });
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const auth = await requireApiAuth("media:manage");
  if (auth.errorResponse) return auth.errorResponse;

  const db = await safeConnectDB();
  if (!db.connected) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 });
    }

    const validation = validateImageUpload({ type: file.type, size: file.size });
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadImageToCloudinary({
      buffer,
      mimeType: file.type,
    });

    if (!result.success || !result.url) {
      return NextResponse.json(
        {
          error: result.error || "Upload failed",
          cloudinaryConfigured: result.configured,
        },
        { status: result.configured ? 502 : 400 }
      );
    }

    const asset = await MediaAsset.create({
      url: result.url,
      publicId: result.publicId || "",
      provider: "cloudinary",
      mimeType: file.type,
      bytes: result.bytes || file.size,
      width: result.width || 0,
      height: result.height || 0,
      altTe: sanitizePlainText(String(form.get("altTe") || "")),
      altEn: sanitizePlainText(String(form.get("altEn") || "")),
      uploadedBy: auth.user.id,
    });

    await recordAuditLog({
      actor: auth.user,
      action: "media.upload_cloudinary",
      resourceType: "media_asset",
      resourceId: asset._id.toString(),
      request,
    });

    return NextResponse.json({ item: asset }, { status: 201 });
  }

  try {
    const body = (await request.json()) as {
      url?: string;
      altTe?: string;
      altEn?: string;
    };
    const url = (body.url || "").trim();
    if (!isSafeHttpUrl(url)) {
      return NextResponse.json(
        { error: "Valid HTTP/HTTPS image URL is required" },
        { status: 400 }
      );
    }

    const asset = await MediaAsset.create({
      url,
      provider: "external_url",
      altTe: sanitizePlainText(body.altTe || ""),
      altEn: sanitizePlainText(body.altEn || ""),
      uploadedBy: auth.user.id,
    });

    await recordAuditLog({
      actor: auth.user,
      action: "media.register_url",
      resourceType: "media_asset",
      resourceId: asset._id.toString(),
      request,
    });

    return NextResponse.json({ item: asset }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
