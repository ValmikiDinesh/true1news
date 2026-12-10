"use client";

import { useEffect, useState } from "react";
import { Plus, Scale, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArticleMediaSection } from "@/components/admin/ArticleMediaSection";
import { LEGAL_AWARENESS_TOPICS, type WorkflowStatus } from "@/types";

interface LegalRow {
  _id: string;
  slug: string;
  topicSlug: string;
  title: { te: string; en: string };
  summary: { te: string; en: string };
  content: { te: string; en: string };
  featuredImage?: { url?: string };
  youtubeUrl?: string;
  sourceCitations?: string[];
  applicableLaws?: string[];
  status: WorkflowStatus;
}

export default function AdminLegalPage() {
  const [items, setItems] = useState<LegalRow[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [topicSlug, setTopicSlug] = useState<string>("fundamental-rights");
  const [titleTe, setTitleTe] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [summaryTe, setSummaryTe] = useState("");
  const [summaryEn, setSummaryEn] = useState("");
  const [contentTe, setContentTe] = useState("");
  const [contentEn, setContentEn] = useState("");
  const [lawsText, setLawsText] = useState("");
  const [sourcesText, setSourcesText] = useState("");
  const [reviewerTe, setReviewerTe] = useState("");
  const [reviewerEn, setReviewerEn] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [status, setStatus] = useState<WorkflowStatus>("draft");
  const [error, setError] = useState("");

  async function loadLegal() {
    const res = await fetch("/api/admin/legal");
    const data = (await res.json()) as { items?: LegalRow[] };
    setItems(data.items || []);
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/legal")
      .then((r) => r.json())
      .then((data: { items?: LegalRow[] }) => {
        if (mounted) setItems(data.items || []);
      });
    return () => {
      mounted = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setTopicSlug("fundamental-rights");
    setTitleTe("");
    setTitleEn("");
    setSummaryTe("");
    setSummaryEn("");
    setContentTe("");
    setContentEn("");
    setLawsText("");
    setSourcesText("");
    setReviewerTe("");
    setReviewerEn("");
    setImageUrl("");
    setYoutubeUrl("");
    setStatus("draft");
    setError("");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const payload = {
      topicSlug,
      title: { te: titleTe, en: titleEn },
      summary: { te: summaryTe, en: summaryEn },
      content: { te: contentTe, en: contentEn },
      applicableLaws: lawsText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      sourceCitations: sourcesText
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      reviewerName: { te: reviewerTe, en: reviewerEn },
      featuredImage: { url: imageUrl.trim() },
      youtubeUrl: youtubeUrl.trim(),
      status,
    };

    const url = editingId ? `/api/admin/legal/${editingId}` : "/api/admin/legal";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to save");
      return;
    }

    setShowForm(false);
    resetForm();
    await loadLegal();
  }

  async function handleDelete(id: string) {
    if (!confirm("Archive this legal awareness article?")) return;
    await fetch(`/api/admin/legal/${id}`, { method: "DELETE" });
    await loadLegal();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0f2544]">
            Legal Awareness Management
          </h2>
          <p className="text-sm text-slate-600">
            Manage bilingual citizen legal education across 15 statutory & rights topics.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setShowForm((v) => !v);
          }}
        >
          <Plus className="h-4 w-4" />
          {showForm ? "Close Editor" : "New Legal Guide"}
        </Button>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      ) : null}

      {showForm ? (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingId ? "Edit Legal Article" : "Create Legal Awareness Article"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Topic</label>
                  <Select
                    value={topicSlug}
                    onChange={(e) => setTopicSlug(e.target.value)}
                  >
                    {LEGAL_AWARENESS_TOPICS.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.en} ({t.te})
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Status</label>
                  <Select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as WorkflowStatus)}
                  >
                    <option value="draft">Draft</option>
                    <option value="review">Submit for Review</option>
                    <option value="approved">Approved</option>
                    <option value="published">Published</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Textarea
                  value={summaryTe}
                  onChange={(e) => setSummaryTe(e.target.value)}
                  placeholder="Telugu Summary"
                />
                <Textarea
                  value={summaryEn}
                  onChange={(e) => setSummaryEn(e.target.value)}
                  placeholder="English Summary"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Textarea
                  className="min-h-[160px]"
                  value={contentTe}
                  onChange={(e) => setContentTe(e.target.value)}
                  placeholder="Telugu Content"
                />
                <Textarea
                  className="min-h-[160px]"
                  value={contentEn}
                  onChange={(e) => setContentEn(e.target.value)}
                  placeholder="English Content"
                />
              </div>

              <ArticleMediaSection
                imageUrl={imageUrl}
                onImageUrlChange={setImageUrl}
                youtubeUrl={youtubeUrl}
                onYoutubeUrlChange={setYoutubeUrl}
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Textarea
                  value={lawsText}
                  onChange={(e) => setLawsText(e.target.value)}
                  placeholder="Applicable Laws (one per line)"
                />
                <Textarea
                  value={sourcesText}
                  onChange={(e) => setSourcesText(e.target.value)}
                  placeholder="Official Legal Sources (one per line)"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  value={reviewerTe}
                  onChange={(e) => setReviewerTe(e.target.value)}
                  placeholder="Legal Reviewer Name (Telugu)"
                />
                <Input
                  value={reviewerEn}
                  onChange={(e) => setReviewerEn(e.target.value)}
                  placeholder="Legal Reviewer Name (English)"
                />
              </div>

              <Button type="submit">Save Legal Article</Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-[#b91c1c]" />
            Legal Awareness Articles ({items.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-slate-500">
              No legal awareness articles created yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {items.map((row) => (
                <div
                  key={row._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <div className="font-bold text-slate-900 te-prose">
                      {row.title.te || row.title.en}
                    </div>
                    <div className="mt-1 flex gap-2">
                      <Badge variant="slate">{row.topicSlug}</Badge>
                      <Badge
                        variant={row.status === "published" ? "emerald" : "gold"}
                      >
                        {row.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(row._id);
                        setTopicSlug(row.topicSlug);
                        setTitleTe(row.title.te || "");
                        setTitleEn(row.title.en || "");
                        setSummaryTe(row.summary?.te || "");
                        setSummaryEn(row.summary?.en || "");
                        setContentTe(row.content?.te || "");
                        setContentEn(row.content?.en || "");
                        setLawsText((row.applicableLaws || []).join("\n"));
                        setSourcesText((row.sourceCitations || []).join("\n"));
                        setImageUrl(row.featuredImage?.url || "");
                        setYoutubeUrl(row.youtubeUrl || "");
                        setStatus(row.status);
                        setShowForm(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(row._id)}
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
