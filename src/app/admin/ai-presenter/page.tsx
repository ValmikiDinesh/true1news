"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProviderMap {
  heygen: { configured: boolean; label: string };
  synthesia: { configured: boolean; label: string };
  did: { configured: boolean; label: string };
}

interface PresenterRow {
  _id: string;
  name: string;
  personaType: string;
  language: string;
  provider: string;
  voiceLabel: string;
  authorizationConfirmed: boolean;
}

interface ScriptRow {
  _id: string;
  title: string;
  language: string;
  presenterId: string;
  status: string;
}

interface JobRow {
  _id: string;
  provider: string;
  generationStatus: string;
  providerMessage: string;
  humanReviewStatus: string;
  aiDisclosed: boolean;
}

export default function AdminAIPresenterPage() {
  const [providers, setProviders] = useState<ProviderMap | null>(null);
  const [presenters, setPresenters] = useState<PresenterRow[]>([]);
  const [scripts, setScripts] = useState<ScriptRow[]>([]);
  const [jobs, setJobs] = useState<JobRow[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [pName, setPName] = useState("");
  const [personaType, setPersonaType] = useState("telugu_female");
  const [pLanguage, setPLanguage] = useState("te");
  const [provider, setProvider] = useState("heygen");
  const [avatarId, setAvatarId] = useState("");
  const [voiceId, setVoiceId] = useState("");
  const [voiceLabel, setVoiceLabel] = useState("");
  const [authConfirmed, setAuthConfirmed] = useState(false);

  const [sTitle, setSTitle] = useState("");
  const [sLang, setSLang] = useState("te");
  const [sPresenterId, setSPresenterId] = useState("");
  const [sText, setSText] = useState("");
  const [sNotes, setSNotes] = useState("");

  async function loadAll() {
    const res = await fetch("/api/admin/ai-presenter");
    const data = (await res.json()) as {
      providers?: ProviderMap;
      presenters?: PresenterRow[];
      scripts?: ScriptRow[];
      jobs?: JobRow[];
    };
    setProviders(data.providers || null);
    setPresenters(data.presenters || []);
    setScripts(data.scripts || []);
    setJobs(data.jobs || []);
    if (data.presenters?.[0] && !sPresenterId) {
      setSPresenterId(data.presenters[0]._id);
    }
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/ai-presenter")
      .then((r) => r.json())
      .then(
        (data: {
          providers?: ProviderMap;
          presenters?: PresenterRow[];
          scripts?: ScriptRow[];
          jobs?: JobRow[];
        }) => {
          if (!mounted) return;
          setProviders(data.providers || null);
          setPresenters(data.presenters || []);
          setScripts(data.scripts || []);
          setJobs(data.jobs || []);
          if (data.presenters?.[0]) {
            setSPresenterId((prev) => prev || data.presenters![0]._id);
          }
        }
      );
    return () => {
      mounted = false;
    };
  }, []);

  async function createPresenter(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/ai-presenter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "presenter",
        name: pName,
        personaType,
        language: pLanguage,
        provider,
        externalAvatarId: avatarId,
        externalVoiceId: voiceId,
        voiceLabel,
        authorizationConfirmed: authConfirmed,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to add presenter");
      return;
    }
    setPName("");
    setAuthConfirmed(false);
    setMessage("Authorized AI presenter profile created.");
    await loadAll();
  }

  async function createScript(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/ai-presenter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "script",
        title: sTitle,
        language: sLang,
        presenterId: sPresenterId,
        scriptText: sText,
        pronunciationNotes: sNotes,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to save script");
      return;
    }
    setSTitle("");
    setSText("");
    setSNotes("");
    setMessage("News script saved.");
    await loadAll();
  }

  async function triggerJob(scriptId: string) {
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/ai-presenter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "generate_job", scriptId }),
    });
    const data = (await res.json()) as {
      dispatch?: { message?: string };
      error?: string;
    };
    if (!res.ok) {
      setError(data.error || "Failed to create generation job");
      return;
    }
    setMessage(data.dispatch?.message || "Job recorded.");
    await loadAll();
  }

  async function reviewJob(jobId: string, humanReviewStatus: "approved" | "rejected") {
    await fetch("/api/admin/ai-presenter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "review_job", jobId, humanReviewStatus }),
    });
    await loadAll();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#0f2544]">
          <Bot className="h-6 w-6 text-[#b91c1c]" />
          AI News Presenter (Optional Future Module)
        </h2>
        <p className="text-sm text-slate-600">
          Architecture for HeyGen, Synthesia, and D-ID. Never simulates video generation without provider credentials, requires authorized avatars, and mandates human review & AI disclosure before YouTube publication.
        </p>
      </div>

      {providers ? (
        <div className="flex flex-wrap gap-3">
          {Object.entries(providers).map(([key, info]) => (
            <Badge key={key} variant={info.configured ? "emerald" : "gold"}>
              {info.label}: {info.configured ? "Configured" : "Not Configured"}
            </Badge>
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium text-slate-800">
          {message}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Register Authorized Presenter</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createPresenter} className="space-y-3">
              <Input
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                placeholder="Presenter Name"
              />
              <div className="grid grid-cols-3 gap-2">
                <Select
                  value={personaType}
                  onChange={(e) => setPersonaType(e.target.value)}
                >
                  <option value="telugu_female">Telugu Female</option>
                  <option value="telugu_male">Telugu Male</option>
                  <option value="english">English</option>
                </Select>
                <Select
                  value={pLanguage}
                  onChange={(e) => setPLanguage(e.target.value)}
                >
                  <option value="te">Telugu (te)</option>
                  <option value="en">English (en)</option>
                </Select>
                <Select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                >
                  <option value="heygen">HeyGen</option>
                  <option value="synthesia">Synthesia</option>
                  <option value="did">D-ID</option>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={avatarId}
                  onChange={(e) => setAvatarId(e.target.value)}
                  placeholder="Authorized Avatar ID"
                />
                <Input
                  value={voiceId}
                  onChange={(e) => setVoiceId(e.target.value)}
                  placeholder="Authorized Voice ID"
                />
              </div>
              <Input
                value={voiceLabel}
                onChange={(e) => setVoiceLabel(e.target.value)}
                placeholder="Voice description / tone"
              />
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={authConfirmed}
                  onChange={(e) => setAuthConfirmed(e.target.checked)}
                />
                I confirm written authorization exists for this avatar & voice and AI disclosure will be displayed.
              </label>
              <Button type="submit">Save Presenter</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Create Bilingual News Script</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createScript} className="space-y-3">
              <Input
                required
                value={sTitle}
                onChange={(e) => setSTitle(e.target.value)}
                placeholder="Bulletin Script Title"
              />
              <div className="grid grid-cols-2 gap-2">
                <Select value={sLang} onChange={(e) => setSLang(e.target.value)}>
                  <option value="te">Telugu Script</option>
                  <option value="en">English Script</option>
                </Select>
                <Select
                  value={sPresenterId}
                  onChange={(e) => setSPresenterId(e.target.value)}
                >
                  <option value="">Select Presenter</option>
                  {presenters.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.provider})
                    </option>
                  ))}
                </Select>
              </div>
              <Textarea
                required
                value={sText}
                onChange={(e) => setSText(e.target.value)}
                placeholder="News anchor script..."
              />
              <Input
                value={sNotes}
                onChange={(e) => setSNotes(e.target.value)}
                placeholder="Pronunciation notes (legal terms, names)"
              />
              <Button type="submit" disabled={presenters.length === 0}>
                Save Script
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Scripts & Generation Jobs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {scripts.map((s) => (
            <div
              key={s._id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-sm"
            >
              <div>
                <strong>{s.title}</strong> ({s.language})
              </div>
              <Button size="sm" variant="outline" onClick={() => triggerJob(s._id)}>
                Request Generation
              </Button>
            </div>
          ))}

          {jobs.length > 0 ? (
            <div className="space-y-2 pt-2">
              {jobs.map((j) => (
                <div
                  key={j._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 text-xs"
                >
                  <div>
                    <Badge variant="gold">{j.generationStatus}</Badge>{" "}
                    <span className="ml-2 text-slate-700">{j.providerMessage}</span>
                    <div className="mt-1 text-slate-500">
                      Human Review: <strong>{j.humanReviewStatus}</strong> | AI Disclosed:{" "}
                      {j.aiDisclosed ? "Yes" : "No"}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => reviewJob(j._id, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => reviewJob(j._id, "rejected")}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
