"use client";

import { useState } from "react";
import { Image as ImageIcon, Upload, Video as VideoIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { YouTubeEmbed } from "@/components/video/YouTubeEmbed";

interface MediaRow {
  _id: string;
  url: string;
  altEn?: string;
  altTe?: string;
}

function extractYouTubeIdClient(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    let id = "";
    if (host === "youtu.be") {
      id = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const segs = parsed.pathname.split("/").filter(Boolean);
      if (parsed.pathname === "/watch") id = parsed.searchParams.get("v") || "";
      else if ((segs[0] === "embed" || segs[0] === "shorts") && segs[1]) id = segs[1];
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}

export function ArticleMediaSection({
  imageUrl,
  onImageUrlChange,
  youtubeUrl,
  onYoutubeUrlChange,
}: {
  imageUrl: string;
  onImageUrlChange: (url: string) => void;
  youtubeUrl: string;
  onYoutubeUrlChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryItems, setLibraryItems] = useState<MediaRow[]>([]);

  const youtubeId = extractYouTubeIdClient(youtubeUrl);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadErr("");
    setUploadSuccess(false);

    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/media", { method: "POST", body: form });
      const data = (await res.json()) as { item?: { url: string }; error?: string };
      if (!res.ok || !data.item?.url) {
        setUploadErr(data.error || "Image upload failed");
      } else {
        onImageUrlChange(data.item.url);
        setUploadSuccess(true);
      }
    } catch {
      setUploadErr("Network error while uploading image");
    } finally {
      setUploading(false);
    }
  }

  async function toggleLibrary() {
    if (libraryOpen) {
      setLibraryOpen(false);
      return;
    }
    const res = await fetch("/api/admin/media");
    const data = (await res.json()) as { items?: MediaRow[] };
    setLibraryItems(data.items || []);
    setLibraryOpen(true);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div>
          <h4 className="text-sm font-extrabold text-[#0f2544]">
            Article Media — Photo &amp; YouTube Video
          </h4>
          <p className="text-xs text-slate-600">
            Upload a featured photo, pick from your Media Library, or attach a YouTube video (or both).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Photo Upload / URL */}
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2544]">
              <ImageIcon className="h-4 w-4 text-[#b91c1c]" />
              Featured Photo
            </span>
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#0f2544] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#173660]">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Uploading..." : "Upload Photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileSelect}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={toggleLibrary}
              >
                {libraryOpen ? "Hide Library" : "Media Library"}
              </Button>
            </div>
          </div>

          <Input
            value={imageUrl}
            onChange={(e) => {
              setUploadSuccess(false);
              onImageUrlChange(e.target.value);
            }}
            placeholder="Or paste image URL (https://... or /api/media/file/...)"
          />

          {uploadErr ? (
            <p className="text-xs font-semibold text-red-600">{uploadErr}</p>
          ) : null}
          {uploadSuccess && imageUrl ? (
            <p className="text-xs font-semibold text-emerald-700">
              Photo uploaded and attached. Save/Publish the article to display it on the portal.
            </p>
          ) : null}

          {libraryOpen ? (
            <div className="grid max-h-40 grid-cols-3 gap-2 overflow-y-auto rounded border border-slate-200 p-2">
              {libraryItems.length === 0 ? (
                <p className="col-span-3 text-xs text-slate-500">
                  No uploaded images yet.
                </p>
              ) : (
                libraryItems.map((m) => (
                  <button
                    key={m._id}
                    type="button"
                    onClick={() => {
                      onImageUrlChange(m.url);
                      setLibraryOpen(false);
                    }}
                    className="overflow-hidden rounded border border-slate-200 hover:border-[#0f2544] cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.url}
                      alt={m.altEn || "Media item"}
                      className="aspect-video w-full object-cover"
                    />
                  </button>
                ))
              )}
            </div>
          ) : null}

          {imageUrl ? (
            <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Article preview"
                className="aspect-video w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onImageUrlChange("")}
                className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white hover:bg-black cursor-pointer"
                aria-label="Remove photo"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}
        </div>

        {/* YouTube Video URL + Live Preview */}
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0f2544]">
              <VideoIcon className="h-4 w-4 text-[#b91c1c]" />
              YouTube Video (Optional)
            </span>
            {youtubeId ? (
              <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Valid ID: {youtubeId}
              </span>
            ) : youtubeUrl.trim() ? (
              <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                Invalid YouTube URL
              </span>
            ) : null}
          </div>

          <Input
            value={youtubeUrl}
            onChange={(e) => onYoutubeUrlChange(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
          />

          {youtubeId ? (
            <YouTubeEmbed videoId={youtubeId} title="YouTube preview" />
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-400">
              Paste a YouTube watch, youtu.be, embed, or Shorts URL to preview
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
