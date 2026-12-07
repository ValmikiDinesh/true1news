"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    fetch("/api/auth/setup")
      .then((r) => r.json())
      .then((data: { needsSetup?: boolean }) => {
        if (data.needsSetup) setNeedsSetup(true);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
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
          <h1 className="text-lg font-black text-[#0f2544]">
            Admin Portal Login
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Newsroom, Constitution & Legal Operations Portal
          </p>
        </div>

        {needsSetup ? (
          <div className="mb-5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
            <div className="flex items-center gap-2 font-bold">
              <ShieldCheck className="h-4 w-4 text-amber-700" />
              First-time setup required
            </div>
            <p className="mt-1">No administrator accounts exist yet.</p>
            <Link
              href="/admin/setup"
              className="mt-2 inline-block font-bold text-[#0f2544] underline"
            >
              Create Initial Super Admin →
            </Link>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Email Address
            </label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="advocate@true1news.in"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Password
            </label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error ? (
            <p className="rounded-md bg-red-50 p-2.5 text-xs font-semibold text-red-700">
              {error}
            </p>
          ) : null}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-6 text-center text-xs">
          <Link href="/" className="text-slate-500 hover:text-[#0f2544]">
            ← Back to TRUE1NEWS Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
