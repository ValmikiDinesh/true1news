"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminSetupPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [dbError, setDbError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("Founder & Managing Advocate");
  const [barCouncilId, setBarCouncilId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/setup")
      .then((r) => r.json())
      .then((data: { needsSetup?: boolean; dbConnected?: boolean; error?: string }) => {
        if (!data.dbConnected) {
          setDbError(data.error || "Database not connected");
        }
        setNeedsSetup(Boolean(data.needsSetup));
      })
      .finally(() => setChecking(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, title, barCouncilId }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Setup failed");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 inline-block overflow-hidden rounded-xl border border-amber-400/30 bg-black p-2 shadow-sm">
            <Image
              src="/images/true1news-logo.jpg"
              alt="TRUE1NEWS"
              width={200}
              height={112}
              className="h-auto w-[180px] object-contain"
              priority
            />
          </div>
          <h1 className="text-xl font-black text-[#0f2544]">
            Initial Super Admin Setup
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            One-time bootstrap for TRUE1NEWS editorial & legal portal
          </p>
        </div>

        {checking ? (
          <p className="text-center text-sm text-slate-500">Checking system status...</p>
        ) : dbError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-800">
            <p className="font-bold">MongoDB connection unavailable</p>
            <p className="mt-1">{dbError}</p>
          </div>
        ) : !needsSetup ? (
          <div className="text-center space-y-3">
            <p className="text-sm text-slate-700">
              Setup is already complete. Please sign in with your administrator credentials.
            </p>
            <Link
              href="/admin/login"
              className="inline-block rounded-md bg-[#0f2544] px-4 py-2 text-xs font-bold text-white"
            >
              Go to Admin Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Full Name
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Adv. ..."
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Email Address
              </label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@true1news.in"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Password (min 10 characters)
              </label>
              <Input
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Designation / Title
              </label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Bar Council Enrollment ID (Optional)
              </label>
              <Input
                value={barCouncilId}
                onChange={(e) => setBarCouncilId(e.target.value)}
              />
            </div>

            {error ? (
              <p className="rounded bg-red-50 p-2 text-xs font-semibold text-red-700">
                {error}
              </p>
            ) : null}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Creating Super Admin..." : "Complete Setup"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
