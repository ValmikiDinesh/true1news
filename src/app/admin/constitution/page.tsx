"use client";

import { useEffect, useState } from "react";
import { BookOpen, History, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ProvisionStatus, WorkflowStatus } from "@/types";

interface PartRow {
  partNumber: string;
  title: { te: string; en: string };
}

interface ArticleRow {
  _id: string;
  articleNumber: string;
  partNumber: string;
  title: { te: string; en: string };
  provisionStatus: ProvisionStatus;
  historicalNote?: { te: string; en: string };
  officialEnglishText: string;
  teluguTranslation: string;
  simpleExplanation: { te: string; en: string };
  detailedExplanation: { te: string; en: string };
  sourceCitations?: string[];
  status: WorkflowStatus;
  version: number;
}

interface VersionRow {
  _id: string;
  version: number;
  status: string;
  changeNote: string;
  createdAt: string;
}

export default function AdminConstitutionPage() {
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [parts, setParts] = useState<PartRow[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [versions, setVersions] = useState<VersionRow[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [articleNumber, setArticleNumber] = useState("");
  const [partNumber, setPartNumber] = useState("III");
  const [titleTe, setTitleTe] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [provisionStatus, setProvisionStatus] =
    useState<ProvisionStatus>("operative");
  const [historicalNoteTe, setHistoricalNoteTe] = useState("");
  const [historicalNoteEn, setHistoricalNoteEn] = useState("");
  const [officialEnglishText, setOfficialEnglishText] = useState("");
  const [teluguTranslation, setTeluguTranslation] = useState("");
  const [simpleTe, setSimpleTe] = useState("");
  const [simpleEn, setSimpleEn] = useState("");
  const [detailedTe, setDetailedTe] = useState("");
  const [detailedEn, setDetailedEn] = useState("");
  const [sourcesText, setSourcesText] = useState("");
  const [status, setStatus] = useState<WorkflowStatus>("draft");
  const [changeNote, setChangeNote] = useState("");

  // Amendment quick form
  const [amendNum, setAmendNum] = useState("");
  const [amendTitleTe, setAmendTitleTe] = useState("");
  const [amendTitleEn, setAmendTitleEn] = useState("");
  const [amendSummaryTe, setAmendSummaryTe] = useState("");
  const [amendSummaryEn, setAmendSummaryEn] = useState("");

  async function loadAll() {
    const res = await fetch("/api/admin/constitution");
    const data = (await res.json()) as {
      items?: ArticleRow[];
      parts?: PartRow[];
    };
    setArticles(data.items || []);
    setParts(data.parts || []);
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/constitution")
      .then((r) => r.json())
      .then((data: { items?: ArticleRow[]; parts?: PartRow[] }) => {
        if (!mounted) return;
        setArticles(data.items || []);
        setParts(data.parts || []);
      });
    return () => {
      mounted = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setVersions([]);
    setArticleNumber("");
    setPartNumber("III");
    setTitleTe("");
    setTitleEn("");
    setProvisionStatus("operative");
    setHistoricalNoteTe("");
    setHistoricalNoteEn("");
    setOfficialEnglishText("");
    setTeluguTranslation("");
    setSimpleTe("");
    setSimpleEn("");
    setDetailedTe("");
    setDetailedEn("");
    setSourcesText("");
    setStatus("draft");
    setChangeNote("");
    setError("");
  }

  async function startEdit(row: ArticleRow) {
    setEditingId(row._id);
    setArticleNumber(row.articleNumber);
    setPartNumber(row.partNumber || "III");
    setTitleTe(row.title.te);
    setTitleEn(row.title.en);
    setProvisionStatus(row.provisionStatus);
    setHistoricalNoteTe(row.historicalNote?.te || "");
    setHistoricalNoteEn(row.historicalNote?.en || "");
    setOfficialEnglishText(row.officialEnglishText || "");
    setTeluguTranslation(row.teluguTranslation || "");
    setSimpleTe(row.simpleExplanation?.te || "");
    setSimpleEn(row.simpleExplanation?.en || "");
    setDetailedTe(row.detailedExplanation?.te || "");
    setDetailedEn(row.detailedExplanation?.en || "");
    setSourcesText((row.sourceCitations || []).join("\n"));
    setStatus(row.status);
    setShowForm(true);

    const res = await fetch(`/api/admin/constitution/${row._id}`);
    const data = (await res.json()) as { versions?: VersionRow[] };
    setVersions(data.versions || []);
  }

  async function handleSaveArticle(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      articleNumber: articleNumber.trim(),
      partNumber,
      title: { te: titleTe, en: titleEn },
      provisionStatus,
      historicalNote: { te: historicalNoteTe, en: historicalNoteEn },
      officialEnglishText,
      teluguTranslation,
      simpleExplanation: { te: simpleTe, en: simpleEn },
      detailedExplanation: { te: detailedTe, en: detailedEn },
      sourceCitations: sourcesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      lastVerifiedDate: new Date().toISOString(),
      status,
      changeNote,
    };

    const url = editingId
      ? `/api/admin/constitution/${editingId}`
      : "/api/admin/constitution";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to save constitutional article");
      return;
    }

    setMessage("Constitutional article saved with version snapshot.");
    setShowForm(false);
    resetForm();
    await loadAll();
  }

  async function transitionArticle(id: string, nextStatus: WorkflowStatus) {
    setError("");
    const res = await fetch(`/api/admin/constitution/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        changeNote: `Workflow transition to ${nextStatus}`,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Transition failed");
      return;
    }
    await loadAll();
  }

  async function handleAddAmendment(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/amendments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amendmentNumber: Number(amendNum),
        title: { te: amendTitleTe, en: amendTitleEn },
        summary: { te: amendSummaryTe, en: amendSummaryEn },
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to save amendment");
      return;
    }
    setAmendNum("");
    setAmendTitleTe("");
    setAmendTitleEn("");
    setAmendSummaryTe("");
    setAmendSummaryEn("");
    setMessage("Constitutional amendment added.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0f2544]">
            Indian Constitution Management
          </h2>
          <p className="text-sm text-slate-600">
            Mandatory Legal Review required before publication. Version history is automatically tracked.
          </p>
        </div>
        <Button
          onClick={() => {
            resetForm();
            setShowForm((v) => !v);
          }}
        >
          <Plus className="h-4 w-4" />
          {showForm ? "Close Editor" : "Add Constitutional Article"}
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
          <CardHeader>
            <CardTitle>
              {editingId
                ? `Edit Article ${articleNumber}`
                : "Add Constitutional Article"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveArticle} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Article Number (e.g. 21, 21A, 370)
                  </label>
                  <Input
                    required
                    disabled={Boolean(editingId)}
                    value={articleNumber}
                    onChange={(e) => setArticleNumber(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Part</label>
                  <Select
                    value={partNumber}
                    onChange={(e) => setPartNumber(e.target.value)}
                  >
                    {parts.map((p) => (
                      <option key={p.partNumber} value={p.partNumber}>
                        Part {p.partNumber} — {p.title.en}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Provision Status
                  </label>
                  <Select
                    value={provisionStatus}
                    onChange={(e) =>
                      setProvisionStatus(e.target.value as ProvisionStatus)
                    }
                  >
                    <option value="operative">Operative</option>
                    <option value="inserted">Inserted</option>
                    <option value="amended">Historically Amended</option>
                    <option value="substituted">Substituted</option>
                    <option value="omitted">Omitted</option>
                    <option value="repealed">Repealed</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  required
                  value={titleTe}
                  onChange={(e) => setTitleTe(e.target.value)}
                  placeholder="Article Title (Telugu)"
                />
                <Input
                  required
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="Article Title (English)"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input
                  value={historicalNoteTe}
                  onChange={(e) => setHistoricalNoteTe(e.target.value)}
                  placeholder="Historical / Amendment Note (Telugu)"
                />
                <Input
                  value={historicalNoteEn}
                  onChange={(e) => setHistoricalNoteEn(e.target.value)}
                  placeholder="Historical / Amendment Note (English)"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Original Official English Text
                  </label>
                  <Textarea
                    className="min-h-[120px]"
                    value={officialEnglishText}
                    onChange={(e) => setOfficialEnglishText(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Telugu Translation (తెలుగు అనువాదం)
                  </label>
                  <Textarea
                    className="min-h-[120px]"
                    value={teluguTranslation}
                    onChange={(e) => setTeluguTranslation(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Simple Telugu Explanation
                  </label>
                  <Textarea
                    value={simpleTe}
                    onChange={(e) => setSimpleTe(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Simple English Explanation
                  </label>
                  <Textarea
                    value={simpleEn}
                    onChange={(e) => setSimpleEn(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Detailed Telugu Explanation
                  </label>
                  <Textarea
                    className="min-h-[140px]"
                    value={detailedTe}
                    onChange={(e) => setDetailedTe(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Detailed English Explanation
                  </label>
                  <Textarea
                    className="min-h-[140px]"
                    value={detailedEn}
                    onChange={(e) => setDetailedEn(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">
                  Official Source Citations (one per line)
                </label>
                <Textarea
                  value={sourcesText}
                  onChange={(e) => setSourcesText(e.target.value)}
                  placeholder="Constitution of India (Ministry of Law & Justice)"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Workflow Status
                  </label>
                  <Select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as WorkflowStatus)}
                  >
                    <option value="draft">Draft</option>
                    <option value="review">Submit for Legal Review</option>
                    {editingId ? (
                      <>
                        <option value="approved">Approved (Legal Reviewer)</option>
                        <option value="published">Published (After Review)</option>
                      </>
                    ) : null}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    Version Change Note
                  </label>
                  <Input
                    value={changeNote}
                    onChange={(e) => setChangeNote(e.target.value)}
                    placeholder="Reason for edit or citation verification"
                  />
                </div>
              </div>

              <Button type="submit">Save Article</Button>
            </form>

            {versions.length > 0 ? (
              <div className="mt-6 border-t border-slate-200 pt-4">
                <h4 className="mb-2 inline-flex items-center gap-1.5 text-sm font-bold text-[#0f2544]">
                  <History className="h-4 w-4" /> Version History
                </h4>
                <ul className="space-y-1 text-xs text-slate-600">
                  {versions.map((v) => (
                    <li key={v._id}>
                      <strong>v{v.version}</strong> ({v.status}) — {v.changeNote}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-amber-700" />
            Constitutional Articles ({articles.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {articles.length === 0 ? (
            <p className="text-sm text-slate-500">
              No constitutional articles created yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {articles.map((art) => (
                <div
                  key={art._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <span className="font-black text-amber-800 mr-2">
                      Article {art.articleNumber}
                    </span>
                    <span className="font-bold text-slate-900 te-prose">
                      {art.title.te} — {art.title.en}
                    </span>
                    <div className="mt-1 flex flex-wrap gap-2">
                      <Badge variant="slate">{art.provisionStatus}</Badge>
                      <Badge
                        variant={
                          art.status === "published"
                            ? "emerald"
                            : art.status === "review"
                              ? "gold"
                              : "slate"
                        }
                      >
                        {art.status} (v{art.version})
                      </Badge>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startEdit(art)}
                    >
                      Edit / Versions
                    </Button>
                    {art.status === "draft" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => transitionArticle(art._id, "review")}
                      >
                        Send to Review
                      </Button>
                    ) : null}
                    {art.status === "review" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => transitionArticle(art._id, "approved")}
                      >
                        Legal Approve
                      </Button>
                    ) : null}
                    {art.status === "approved" || art.status === "review" ? (
                      <Button
                        size="sm"
                        onClick={() => transitionArticle(art._id, "published")}
                      >
                        Publish
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add Constitutional Amendment</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddAmendment} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input
                type="number"
                required
                value={amendNum}
                onChange={(e) => setAmendNum(e.target.value)}
                placeholder="Amendment # (e.g. 42)"
              />
              <Input
                required
                value={amendTitleTe}
                onChange={(e) => setAmendTitleTe(e.target.value)}
                placeholder="Telugu Title"
              />
              <Input
                required
                value={amendTitleEn}
                onChange={(e) => setAmendTitleEn(e.target.value)}
                placeholder="English Title"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Textarea
                value={amendSummaryTe}
                onChange={(e) => setAmendSummaryTe(e.target.value)}
                placeholder="Telugu Summary"
              />
              <Textarea
                value={amendSummaryEn}
                onChange={(e) => setAmendSummaryEn(e.target.value)}
                placeholder="English Summary"
              />
            </div>
            <Button type="submit" variant="outline">
              Save Amendment
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
