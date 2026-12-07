"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Trash2, Video as VideoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { YouTubeEmbed } from "@/components/video/YouTubeEmbed";
import { VIDEO_CATEGORIES_SEED } from "@/types";

interface VideoRow {
  _id: string;
  slug: string;
  youtubeUrl: string;
  youtubeVideoId: string;
  title: { te: string; en: string };
  description?: { te: string; en: string };
  categorySlug: string;
  playlistName?: string;
  isFeatured: boolean;
  isPublished: boolean;
  isShort: boolean;
  sourceType: string;
}

export default function AdminVideosPage() {
  const [items, setItems] = useState<VideoRow[]>([]);
  const [youtubeApiConfigured, setYoutubeApiConfigured] = useState(false);
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [titleTe, setTitleTe] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descTe, setDescTe] = useState("");
  const [descEn, setDescEn] = useState("");
  const [categorySlug, setCategorySlug] = useState("news-bulletins");
  const [playlistName, setPlaylistName] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [channelId, setChannelId] = useState("");
  const [syncResult, setSyncResult] = useState("");
  const [error, setError] = useState("");
  const [previewId, setPreviewId] = useState("");

  async function loadVideos() {
    const res = await fetch("/api/admin/videos");
    const data = (await res.json()) as {
      items?: VideoRow[];
      youtubeApiConfigured?: boolean;
    };
    setItems(data.items || []);
    setYoutubeApiConfigured(Boolean(data.youtubeApiConfigured));
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/videos")
      .then((r) => r.json())
      .then((data: { items?: VideoRow[]; youtubeApiConfigured?: boolean }) => {
        if (!mounted) return;
        setItems(data.items || []);
        setYoutubeApiConfigured(Boolean(data.youtubeApiConfigured));
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function handleAddVideo(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/admin/videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        youtubeUrl,
        title: { te: titleTe, en: titleEn },
        description: { te: descTe, en: descEn },
        categorySlug,
        playlistName,
        isFeatured,
        isPublished: true,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to add video");
      return;
    }

    setYoutubeUrl("");
    setTitleTe("");
    setTitleEn("");
    setDescTe("");
    setDescEn("");
    setPlaylistName("");
    setIsFeatured(false);
    await loadVideos();
  }

  async function handleToggle(id: string, patch: Partial<VideoRow>) {
    await fetch(`/api/admin/videos/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    await loadVideos();
  }

  async function handleDelete(id: string) {
    if (!confirm("Remove this video?")) return;
    await fetch(`/api/admin/videos/${id}`, { method: "DELETE" });
    await loadVideos();
  }

  async function handleChannelSync(e: React.FormEvent) {
    e.preventDefault();
    setSyncResult("");
    const res = await fetch("/api/admin/videos/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ channelId, defaultCategorySlug: categorySlug }),
    });
    const data = (await res.json()) as {
      configured?: boolean;
      createdCount?: number;
      updatedCount?: number;
      error?: string;
    };
    if (data.error) {
      setSyncResult(data.error);
    } else {
      setSyncResult(
        `Sync completed: ${data.createdCount || 0} created, ${
          data.updatedCount || 0
        } updated.`
      );
      await loadVideos();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0f2544]">
          YouTube Video Management
        </h2>
        <p className="text-sm text-slate-600">
          Add YouTube videos manually (always available) or sync via YouTube Data API v3.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Manual Video Add */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <VideoIcon className="h-5 w-5 text-[#b91c1c]" />
              Add YouTube Video URL
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddVideo} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold">
                  YouTube URL (watch, youtu.be, embed, or shorts)
                </label>
                <Input
                  required
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  value={titleTe}
                  onChange={(e) => setTitleTe(e.target.value)}
                  placeholder="Telugu Title"
                />
                <Input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="English Title"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Select
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                >
                  {VIDEO_CATEGORIES_SEED.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.en} ({c.te})
                    </option>
                  ))}
                </Select>
                <Input
                  value={playlistName}
                  onChange={(e) => setPlaylistName(e.target.value)}
                  placeholder="Playlist / Series Name"
                />
              </div>
              <Textarea
                value={descTe}
                onChange={(e) => setDescTe(e.target.value)}
                placeholder="Telugu description"
              />
              <Textarea
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                placeholder="English description"
              />
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                />
                Feature on Video Portal
              </label>
              <div>
                <Button type="submit">Add Video</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Optional YouTube API Sync */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>YouTube Channel Sync</span>
              <Badge variant={youtubeApiConfigured ? "emerald" : "gold"}>
                {youtubeApiConfigured ? "API Configured" : "API Key Not Set"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-slate-600">
              {youtubeApiConfigured
                ? "YOUTUBE_API_KEY is configured. Enter an authorized Channel ID to sync public uploads."
                : "YOUTUBE_API_KEY is not configured in environment variables. Manual YouTube URL entry continues to work normally."}
            </p>
            <form onSubmit={handleChannelSync} className="flex gap-2">
              <Input
                required
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                placeholder="UCxxxxxxxxxxxxxxxxxxxxxx"
              />
              <Button type="submit" variant="outline">
                <RefreshCw className="h-4 w-4" />
                Sync
              </Button>
            </form>
            {syncResult ? (
              <p className="rounded bg-slate-50 p-3 text-xs text-slate-700 border border-slate-200">
                {syncResult}
              </p>
            ) : null}

            {previewId ? (
              <div className="pt-2">
                <YouTubeEmbed videoId={previewId} title="Video preview" />
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Video Library ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-slate-500">No videos added yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {items.map((v) => (
                <div
                  key={v._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <div className="font-bold text-slate-900 te-prose">
                      {v.title.te || v.title.en}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-2 text-xs text-slate-500">
                      <span>ID: {v.youtubeVideoId}</span>
                      <span>Category: {v.categorySlug}</span>
                      {v.isFeatured ? <Badge variant="gold">Featured</Badge> : null}
                      <Badge variant={v.isPublished ? "emerald" : "slate"}>
                        {v.isPublished ? "Published" : "Unpublished"}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewId(v.youtubeVideoId)}
                    >
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        handleToggle(v._id, { isFeatured: !v.isFeatured })
                      }
                    >
                      {v.isFeatured ? "Unfeature" : "Feature"}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        handleToggle(v._id, { isPublished: !v.isPublished })
                      }
                    >
                      {v.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(v._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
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
