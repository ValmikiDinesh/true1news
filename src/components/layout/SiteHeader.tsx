"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, Scale, Video, BookOpen, X, ShieldCheck } from "lucide-react";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { getText } from "@/lib/i18n/dictionaries";
import { NEWS_CATEGORIES_SEED, type Locale } from "@/types";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = getText(locale);
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-xs">
      {/* Top utility bar */}
      <div className="bg-[#0f2544] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-xs sm:px-6">
          <div className="flex items-center gap-3">
            <span className="font-medium text-amber-300">
              {t.tagline}
            </span>
            <span className="hidden text-slate-300 sm:inline">•</span>
            <span className="hidden text-slate-200 sm:inline">
              {t.secondaryTagline}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/about"
              className="hidden text-slate-200 hover:text-white sm:inline"
            >
              {t.aboutUs}
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-white/20"
            >
              <ShieldCheck className="h-3 w-3" />
              {t.adminPortal}
            </Link>
          </div>
        </div>
      </div>

      {/* Main masthead */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#b91c1c] text-white font-black text-lg tracking-tighter shadow-xs">
              T1
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-black tracking-tight text-[#0f2544] sm:text-2xl">
                  TRUE<span className="text-[#b91c1c]">1</span>NEWS
                </span>
              </div>
              <p className="truncate text-[11px] font-medium text-slate-600">
                {locale === "te" ? t.tagline : t.secondaryTagline}
              </p>
            </div>
          </Link>
        </div>

        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          className="hidden max-w-md flex-1 items-center gap-2 md:flex"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-9 w-full rounded-full border border-slate-300 bg-slate-50 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f2544] focus:bg-white focus:outline-none"
            />
          </div>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageSwitcher locale={locale} />
        </div>
      </div>

      {/* Primary desktop navigation */}
      <nav
        aria-label="Primary Navigation"
        className="hidden border-t border-slate-100 bg-slate-50/90 lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-1 overflow-x-auto py-2 text-[13px] font-semibold text-slate-700">
            <Link
              href="/"
              className="whitespace-nowrap rounded-md px-2.5 py-1.5 text-[#0f2544] hover:bg-slate-200/70"
            >
              {t.home}
            </Link>
            {NEWS_CATEGORIES_SEED.slice(0, 7).map((cat) => (
              <Link
                key={cat.slug}
                href={`/news/${cat.slug}`}
                className="whitespace-nowrap rounded-md px-2.5 py-1.5 hover:bg-slate-200/70 hover:text-[#0f2544]"
              >
                {locale === "te" ? cat.te : cat.en}
              </Link>
            ))}
            <Link
              href="/news"
              className="whitespace-nowrap rounded-md px-2.5 py-1.5 text-slate-600 hover:bg-slate-200/70"
            >
              {t.viewAll}
            </Link>
          </div>

          <div className="flex items-center gap-2 py-1.5 shrink-0">
            <Link
              href="/videos"
              className="inline-flex items-center gap-1.5 rounded-md bg-red-50 px-2.5 py-1.5 text-xs font-bold text-[#b91c1c] hover:bg-red-100"
            >
              <Video className="h-3.5 w-3.5" />
              {t.videos}
            </Link>
            <Link
              href="/constitution"
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t.constitution}
            </Link>
            <Link
              href="/legal-awareness"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0f2544] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#173660]"
            >
              <Scale className="h-3.5 w-3.5" />
              {t.legalAwareness}
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="h-10 flex-1 rounded-md border border-slate-300 px-3 text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-[#0f2544] px-4 text-sm font-semibold text-white"
            >
              {t.searchButton}
            </button>
          </form>

          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Link
              href="/videos"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm font-bold text-[#b91c1c]"
            >
              <Video className="h-4 w-4" />
              {t.videos}
            </Link>
            <Link
              href="/constitution"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm font-bold text-amber-900"
            >
              <BookOpen className="h-4 w-4" />
              {t.constitution}
            </Link>
            <Link
              href="/legal-awareness"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg bg-[#0f2544] p-3 text-sm font-bold text-white"
            >
              <Scale className="h-4 w-4" />
              {t.legalAwareness}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              {t.home}
            </Link>
            {NEWS_CATEGORIES_SEED.map((cat) => (
              <Link
                key={cat.slug}
                href={`/news/${cat.slug}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {locale === "te" ? cat.te : cat.en}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
