"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MediaRow {
  _id: string;
  url: string;
  provider: string;
  altTe?: string;
  altEn?: string;
  createdAt: string;
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [cloudinaryConfigured, setCloudinaryConfigured] = useState(false);
  const [externalUrl, setExternalUrl] = useState("");
  const [altTe, setAltTe] = useState("");
  const [altEn, setAltEn] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadMedia() {
    const res = await fetch("/api/admin/media");
    const data = (await res.json()) as {
      cloudinaryConfigured?: boolean;
      items?: MediaRow[];
    };
    setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
    setItems(data.items || []);
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/media")
      .then((r) => r.json())
      .then((data: { cloudinaryConfigured?: boolean; items?: MediaRow[] }) => {
        if (!mounted) return;
        setCloudinaryConfigured(Boolean(data.cloudinaryConfigured));
        setItems(data.items || []);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setMessage("");

    const form = new FormData();
    form.append("file", file);
    form.append("altTe", altTe);
    form.append("altEn", altEn);

    const res = await fetch("/api/admin/media", { method: "POST", body: form });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Upload failed");
      return;
    }
    setMessage("Image uploaded to Cloudinary.");
    await loadMedia();
  }

  async function handleRegisterUrl(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: externalUrl, altTe, altEn }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to register image URL");
      return;
    }
    setExternalUrl("");
    setMessage("External image URL saved to Media Library.");
    await loadMedia();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0f2544]">
            Media Library
          </h2>
          <p className="text-sm text-slate-600">
            Cloudinary upload and verified HTTPS image asset registry.
          </p>
        </div>
        <Badge variant={cloudinaryConfigured ? "emerald" : "gold"}>
          {cloudinaryConfigured ? "Cloudinary Configured" : "Cloudinary Not Configured"}
        </Badge>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
          {message}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Cloudinary Upload
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-slate-600">
              {cloudinaryConfigured
                ? "Upload JPEG, PNG, WebP, or AVIF images (max 5 MB)."
                : "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to enable direct uploads."}
            </p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileUpload}
              className="block w-full text-xs text-slate-600"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon className="h-5 w-5" />
              Register HTTPS Image URL
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegisterUrl} className="space-y-3">
              <Input
                required
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://..."
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={altTe}
                  onChange={(e) => setAltTe(e.target.value)}
                  placeholder="Alt text (Telugu)"
                />
                <Input
                  value={altEn}
                  onChange={(e) => setAltEn(e.target.value)}
                  placeholder="Alt text (English)"
                />
              </div>
              <Button type="submit">Save URL</Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Saved Assets ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-slate-500">No media assets registered yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((m) => (
                <div
                  key={m._id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white p-3 text-xs"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.url}
                    alt={m.altEn || m.altTe || "Media asset"}
                    className="aspect-video w-full rounded object-cover bg-slate-100"
                  />
                  <div className="mt-2 truncate font-mono text-[11px] text-slate-600">
                    {m.url}
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <Badge variant="slate">{m.provider}</Badge>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(m.url)}
                      className="text-xs font-bold text-[#0f2544] hover:underline cursor-pointer"
                    >
                      Copy URL
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
