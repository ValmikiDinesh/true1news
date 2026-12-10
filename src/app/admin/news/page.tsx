"use client";

import { useEffect, useState } from "react";
import { Eye, Image as ImageIcon, Plus, Trash2, Video as VideoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArticleMediaSection } from "@/components/admin/ArticleMediaSection";
import { NEWS_CATEGORIES_SEED, type WorkflowStatus } from "@/types";

interface NewsRow {
  _id: string;
  slug: string;
  title: { te: string; en: string };
  summary: { te: string; en: string };
  content: { te: string; en: string };
  categorySlug: string;
  authorName?: { te: string; en: string };
  featuredImage?: { url?: string };
  youtubeUrl?: string;
  status: WorkflowStatus;
  isBreaking: boolean;
  isFeatured: boolean;
  scheduledAt?: string | null;
  updatedAt: string;
}

export default function AdminNewsPage() {
  const [items, setItems] = useState<NewsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Form fields
  const [titleTe, setTitleTe] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [summaryTe, setSummaryTe] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [contentTe, setContentTe] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [categorySlug, setCategorySlug] = useState<string>("andhra-pradesh");
  const [tagsText, setTagsText] = useState("");
  const [authorTe, setAuthorTe] = useState("");
  const [authorEn, setAuthorEn] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [status, setStatus] = useState<WorkflowStatus>("draft");
  const [scheduledAt, setScheduledAt] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  async function loadNews() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/news");
      const data = (await res.json()) as { items?: NewsRow[] };
      setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/news")
      .then((r) => r.json())
      .then((data: { items?: NewsRow[] }) => {
        if (mounted) setItems(data.items || []);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setTitleTe("");
    setTitleEn("");
    setSummaryTe("");
    setSummaryEn("");
    setContentTe("");
    setContentEn("");
    setCategorySlug("andhra-pradesh");
    setTagsText("");
    setAuthorTe("");
    setAuthorEn("");
    setImageUrl("");
    setYoutubeUrl("");
    setStatus("draft");
    setScheduledAt("");
    setIsBreaking(false);
    setIsFeatured(false);
    setPreviewMode(false);
    setError("");
  }

  function startEdit(row: NewsRow) {
    setEditingId(row._id);
    setTitleTe(row.title.te || "");
    setTitleEn(row.title.en || "");
    setSummaryTe(row.summary?.te || "");
    setSummaryEn(row.summary?.en || "");
    setContentTe(row.content?.te || "");
    setContentEn(row.content?.en || "");
    setCategorySlug(row.categorySlug || "andhra-pradesh");
    setAuthorTe(row.authorName?.te || "");
    setAuthorEn(row.authorName?.en || "");
    setImageUrl(row.featuredImage?.url || "");
    setYoutubeUrl(row.youtubeUrl || "");
    setStatus(row.status);
    setIsBreaking(Boolean(row.isBreaking));
    setIsFeatured(Boolean(row.isFeatured));
    setScheduledAt(row.scheduledAt ? row.scheduledAt.slice(0, 16) : "");
    setShowForm(true);
    setPreviewMode(false);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      title: { te: titleTe, en: titleEn },
      summary: { te: summaryTe, en: summaryEn },
      content: { te: contentTe, en: contentEn },
      categorySlug,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      authorName: { te: authorTe, en: authorEn },
      featuredImage: { url: imageUrl.trim() },
      youtubeUrl: youtubeUrl.trim(),
      status,
      scheduledAt:
        status === "scheduled" && scheduledAt
          ? new Date(scheduledAt).toISOString()
          : null,
      isBreaking,
      isFeatured,
    };

    const url = editingId ? `/api/admin/news/${editingId}` : "/api/admin/news";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to save article");
      return;
    }

    setMessage(editingId ? "Article updated." : "Article saved.");
    setShowForm(false);
    resetForm();
    await loadNews();
  }

  async function quickStatus(id: string, nextStatus: WorkflowStatus) {
    setError("");
    const res = await fetch(`/api/admin/news/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Workflow transition denied");
      return;
    }
    await loadNews();
  }

  async function handleDelete(id: string) {
    if (!confirm("Archive/delete this news article?")) return;
    const res = await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
    if (res.ok) await loadNews();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0f2544]">
            News Management
          </h2>
          <p className="text-sm text-slate-600">
            Workflow: Draft → Review → Approved → Published / Scheduled
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setShowForm((v) => !v);
          }}
        >
          <Plus className="h-4 w-4" />
          {showForm ? "Close Editor" : "New Article"}
        </Button>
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

      {showForm ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{editingId ? "Edit News Article" : "Create News Article"}</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setPreviewMode((v) => !v)}
            >
              <Eye className="h-4 w-4" />
              {previewMode ? "Edit Mode" : "Preview"}
            </Button>
          </CardHeader>
          <CardContent>
            {previewMode ? (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <Badge variant="crimson">{categorySlug}</Badge>
                <h3 className="text-2xl font-extrabold te-prose">
                  {titleTe || titleEn}
                </h3>
                <p className="text-sm text-slate-600 te-prose">
                  {summaryTe || summaryEn}
                </p>
                <div className="whitespace-pre-line text-base te-prose">
                  {contentTe || contentEn}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      Telugu Headline (తెలుగు శీర్షిక)
                    </label>
                    <Input
                      value={titleTe}
                      onChange={(e) => setTitleTe(e.target.value)}
                      placeholder="తెలుగులో వార్తా శీర్షిక"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      English Headline
                    </label>
                    <Input
                      value={titleEn}
                      onChange={(e) => setTitleEn(e.target.value)}
                      placeholder="English headline"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      Telugu Summary
                    </label>
                    <Textarea
                      value={summaryTe}
                      onChange={(e) => setSummaryTe(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      English Summary
                    </label>
                    <Textarea
                      value={summaryEn}
                      onChange={(e) => setSummaryEn(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      Telugu Content
                    </label>
                    <Textarea
                      className="min-h-[180px]"
                      value={contentTe}
                      onChange={(e) => setContentTe(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      English Content
                    </label>
                    <Textarea
                      className="min-h-[180px]"
                      value={contentEn}
                      onChange={(e) => setContentEn(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold">Category</label>
                    <Select
                      value={categorySlug}
                      onChange={(e) => setCategorySlug(e.target.value)}
                    >
                      {NEWS_CATEGORIES_SEED.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.en} ({c.te})
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      Workflow Status
                    </label>
                    <Select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as WorkflowStatus)}
                    >
                      <option value="draft">Draft</option>
                      <option value="review">Submit for Review</option>
                      <option value="approved">Approved</option>
                      <option value="published">Publish Immediately</option>
                      <option value="scheduled">Schedule Publication</option>
                      <option value="archived">Archived</option>
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      Tags (comma separated)
                    </label>
                    <Input
                      value={tagsText}
                      onChange={(e) => setTagsText(e.target.value)}
                      placeholder="High Court, Constitution, AP"
                    />
                  </div>
                </div>

                {status === "scheduled" ? (
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      Schedule Date & Time
                    </label>
                    <Input
                      type="datetime-local"
                      required
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                    />
                  </div>
                ) : null}

                <ArticleMediaSection
                  imageUrl={imageUrl}
                  onImageUrlChange={setImageUrl}
                  youtubeUrl={youtubeUrl}
                  onYoutubeUrlChange={setYoutubeUrl}
                />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      Author Name (Telugu)
                    </label>
                    <Input
                      value={authorTe}
                      onChange={(e) => setAuthorTe(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold">
                      Author Name (English)
                    </label>
                    <Input
                      value={authorEn}
                      onChange={(e) => setAuthorEn(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 pt-2 text-sm font-medium">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isBreaking}
                      onChange={(e) => setIsBreaking(e.target.checked)}
                    />
                    Breaking News Ticker
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                    />
                    Main Featured Story
                  </label>
                </div>

                <div className="flex gap-3">
                  <Button type="submit">
                    {editingId ? "Update Article" : "Save Article"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowForm(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>All Articles ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-500">Loading articles...</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-slate-500">
              No news articles created yet. Click &ldquo;New Article&rdquo; to publish.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-2 pr-4">Headline</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((row) => (
                    <tr key={row._id}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        <div className="te-prose">{row.title.te || row.title.en}</div>
                        {row.title.en && row.title.te ? (
                          <div className="text-xs font-normal text-slate-500">
                            {row.title.en}
                          </div>
                        ) : null}
                        <div className="mt-1 flex gap-2 text-[11px] text-slate-500">
                          {row.featuredImage?.url ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700">
                              <ImageIcon className="h-3 w-3" /> Photo
                            </span>
                          ) : null}
                          {row.youtubeUrl ? (
                            <span className="inline-flex items-center gap-1 text-red-700">
                              <VideoIcon className="h-3 w-3" /> Video
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-xs">{row.categorySlug}</td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={
                            row.status === "published"
                              ? "emerald"
                              : row.status === "review"
                                ? "gold"
                                : "slate"
                          }
                        >
                          {row.status}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => startEdit(row)}
                          >
                            Edit
                          </Button>
                          {row.status === "draft" ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => quickStatus(row._id, "review")}
                            >
                              Send to Review
                            </Button>
                          ) : null}
                          {row.status === "review" ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => quickStatus(row._id, "approved")}
                            >
                              Approve
                            </Button>
                          ) : null}
                          {row.status !== "published" ? (
                            <Button
                              size="sm"
                              onClick={() => quickStatus(row._id, "published")}
                            >
                              Publish
                            </Button>
                          ) : null}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(row._id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
