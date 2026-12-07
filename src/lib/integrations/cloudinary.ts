import crypto from "node:crypto";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateImageUpload(file: {
  type: string;
  size: number;
}): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: "Unsupported file format. Allowed: JPEG, PNG, WebP, AVIF.",
    };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: "File size must be between 1 byte and 5 MB.",
    };
  }
  return { valid: true };
}

export async function uploadImageToCloudinary(params: {
  buffer: Buffer;
  mimeType: string;
  folder?: string;
}): Promise<{
  success: boolean;
  configured: boolean;
  url?: string;
  publicId?: string;
  width?: number;
  height?: number;
  bytes?: number;
  error?: string;
}> {
  if (!isCloudinaryConfigured()) {
    return {
      success: false,
      configured: false,
      error:
        "Cloudinary credentials are not configured. You can paste a verified HTTPS image URL instead.",
    };
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
  const folder = params.folder || "true1news";
  const timestamp = Math.floor(Date.now() / 1000).toString();

  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const dataUri = `data:${params.mimeType};base64,${params.buffer.toString("base64")}`;

  const form = new FormData();
  form.append("file", dataUri);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: "POST", body: form }
  );

  if (!res.ok) {
    const errText = await res.text();
    return {
      success: false,
      configured: true,
      error: `Cloudinary upload failed (${res.status}): ${errText.slice(0, 200)}`,
    };
  }

  const data = (await res.json()) as {
    secure_url?: string;
    public_id?: string;
    width?: number;
    height?: number;
    bytes?: number;
  };

  return {
    success: true,
    configured: true,
    url: data.secure_url,
    publicId: data.public_id,
    width: data.width,
    height: data.height,
    bytes: data.bytes,
  };
}
