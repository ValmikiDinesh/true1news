"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Menu, Search, Scale, Video, BookOpen, X, ShieldCheck, CalendarDays } from "lucide-react";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { getText } from "@/lib/i18n/dictionaries";
import { NEWS_CATEGORIES_SEED, type Locale } from "@/types";

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = getText(locale);
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");

  const todayFormatted = new Intl.DateTimeFormat(
    locale === "te" ? "te-IN" : "en-IN",
    { weekday: "long", year: "numeric", month: "long", day: "numeric" }
  ).format(new Date());

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Top official date & editorial bar */}
      <div className="bg-[#0f2544] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-[11px] sm:px-6 sm:text-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="hidden items-center gap-1 text-slate-300 md:inline-flex">
              <CalendarDays className="h-3.5 w-3.5 text-amber-300" />
              {todayFormatted}
            </span>
            <span className="hidden text-slate-500 md:inline">|</span>
            <span className="font-semibold text-amber-300 truncate">
              {t.tagline}
            </span>
            <span className="hidden text-slate-400 sm:inline">•</span>
            <span className="hidden text-slate-200 sm:inline">
              {t.secondaryTagline}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/about"
              className="hidden text-slate-200 hover:text-white sm:inline"
            >
              {t.aboutUs}
            </Link>
            <Link
              href="/contact"
              className="hidden text-slate-200 hover:text-white md:inline"
            >
              {t.contactUs}
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-white/25"
            >
              <ShieldCheck className="h-3 w-3" />
              {t.adminPortal}
            </Link>
          </div>
        </div>
      </div>

      {/* Main clean white editorial masthead with transparent PNG logo */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-4 sm:px-6 sm:py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-300 text-slate-700 hover:bg-slate-100 lg:hidden cursor-pointer sm:h-10 sm:w-10"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link
              href="/"
              className="flex items-center gap-3 min-w-0 shrink-0"
              aria-label="TRUE1NEWS Home"
            >
              <div className="relative h-11 w-[150px] shrink-0 sm:h-14 sm:w-[210px] md:h-16 md:w-[240px]">
                <Image
                  src="/images/true1news-logo.png"
                  alt="TRUE1NEWS — Truth. Trust. Transforming."
                  fill
                  priority
                  sizes="(max-width: 640px) 150px, (max-width: 768px) 210px, 240px"
                  className="object-contain object-left"
                />
              </div>
              <div className="hidden border-l border-slate-200 pl-3 xl:block">
                <p className="text-xs font-extrabold text-[#0f2544] te-prose">
                  {t.tagline}
                </p>
                <p className="text-[11px] font-semibold text-[#b91c1c]">
                  {locale === "te" ? "తెలుగు డిజిటల్ న్యూస్ & న్యాయ వేదిక" : "Telugu Digital News & Legal Education"}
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
                className="h-9 w-full rounded-md border border-slate-300 bg-slate-50 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#0f2544] focus:bg-white focus:outline-none"
              />
            </div>
          </form>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher locale={locale} />
          </div>
        </div>
      </div>

      {/* Primary desktop newsroom navigation bar */}
      <nav
        aria-label="Primary Navigation"
        className="hidden border-b-[3px] border-[#b91c1c] bg-[#0f2544] text-white lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-0.5 overflow-x-auto py-1.5 text-[13px] font-semibold">
            <Link
              href="/"
              className="whitespace-nowrap rounded px-2.5 py-1.5 bg-[#b91c1c] text-white font-bold"
            >
              {t.home}
            </Link>
            {NEWS_CATEGORIES_SEED.slice(0, 8).map((cat) => (
              <Link
                key={cat.slug}
                href={`/news/${cat.slug}`}
                className="whitespace-nowrap rounded px-2.5 py-1.5 text-slate-100 hover:bg-white/10 hover:text-white"
              >
                {locale === "te" ? cat.te : cat.en}
              </Link>
            ))}
            <Link
              href="/news"
              className="whitespace-nowrap rounded px-2.5 py-1.5 text-amber-300 hover:bg-white/10"
            >
              {t.viewAll}
            </Link>
          </div>

          <div className="flex items-center gap-1.5 py-1.5 shrink-0">
            <Link
              href="/videos"
              className="inline-flex items-center gap-1 rounded bg-[#b91c1c] px-2.5 py-1 text-xs font-bold text-white hover:bg-red-700"
            >
              <Video className="h-3.5 w-3.5" />
              {t.videos}
            </Link>
            <Link
              href="/constitution"
              className="inline-flex items-center gap-1 rounded bg-amber-400 px-2.5 py-1 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {t.constitution}
            </Link>
            <Link
              href="/legal-awareness"
              className="inline-flex items-center gap-1 rounded border border-white/25 bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/20"
            >
              <Scale className="h-3.5 w-3.5" />
              {t.legalAwareness}
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen ? (
        <div className="border-b border-slate-200 bg-white px-4 py-4 lg:hidden">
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
