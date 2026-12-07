"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import type { Locale } from "@/types";

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  async function switchLocale(next: Locale) {
    if (next === locale) return;
    await fetch("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: next }),
    });
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-semibold sm:text-xs"
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="mx-1 hidden h-3.5 w-3.5 text-slate-600 shrink-0 sm:inline" />
      <button
        type="button"
        onClick={() => switchLocale("te")}
        disabled={isPending}
        className={`rounded-md px-2 py-1 transition-colors cursor-pointer sm:px-2.5 ${
          locale === "te"
            ? "bg-[#0f2544] text-white shadow-xs"
            : "text-slate-700 hover:text-slate-900"
        }`}
      >
        తెలుగు
      </button>
      <button
        type="button"
        onClick={() => switchLocale("en")}
        disabled={isPending}
        className={`rounded-md px-2 py-1 transition-colors cursor-pointer sm:px-2.5 ${
          locale === "en"
            ? "bg-[#0f2544] text-white shadow-xs"
            : "text-slate-700 hover:text-slate-900"
        }`}
      >
        EN
      </button>
    </div>
  );
}
