"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getText } from "@/lib/i18n/dictionaries";
import { NEWS_CATEGORIES_SEED, type Locale } from "@/types";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getText(locale);
  const [email, setEmail] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatusMsg("");
    setIsError(false);

    try {
      const res = await fetch("/api/public/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), preferredLanguage: locale }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setIsError(true);
        setStatusMsg(data.error || "Subscription failed");
      } else {
        setEmail("");
        setStatusMsg(
          data.message ||
            (locale === "te"
              ? "వార్తాలేఖ సభ్యత్వం విజయవంతమైంది."
              : "Subscribed successfully.")
        );
      }
    } catch {
      setIsError(true);
      setStatusMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <footer className="mt-auto border-t border-slate-200 bg-[#0f2544] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-block overflow-hidden rounded-xl border border-amber-400/25 bg-black p-2 shadow-sm"
            >
              <Image
                src="/images/true1news-logo.jpg"
                alt="TRUE1NEWS"
                width={200}
                height={112}
                className="h-auto w-[180px] object-contain"
              />
            </Link>
            <p className="text-sm font-semibold text-amber-300">
              {t.tagline} — {t.secondaryTagline}
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              {t.footerDescription}
            </p>
          </div>

          {/* News Categories */}
          <div>
            <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">
              {t.latestNews}
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {NEWS_CATEGORIES_SEED.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/news/${cat.slug}`}
                    className="text-slate-300 hover:text-white hover:underline"
                  >
                    {locale === "te" ? cat.te : cat.en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Education & Policies */}
          <div>
            <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">
              {t.rightsNote}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/constitution" className="text-amber-300 hover:underline">
                  {t.constitution}
                </Link>
              </li>
              <li>
                <Link href="/legal-awareness" className="text-amber-300 hover:underline">
                  {t.legalAwareness}
                </Link>
              </li>
              <li>
                <Link href="/videos" className="text-slate-300 hover:text-white hover:underline">
                  {t.videos}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-300 hover:text-white hover:underline">
                  {t.aboutUs}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-300 hover:text-white hover:underline">
                  {t.contactUs}
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy" className="text-slate-300 hover:text-white hover:underline">
                  {t.editorialPolicy}
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter & Legal Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              {t.newsletterTitle}
            </h4>
            <p className="text-xs text-slate-300">{t.newsletterSubtitle}</p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                className="h-10 rounded-md border border-slate-600 bg-slate-900/60 px-3 text-sm text-white placeholder:text-slate-400 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="h-9 rounded-md bg-[#b91c1c] px-4 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {loading ? "..." : t.subscribe}
              </button>
              {statusMsg ? (
                <p className={`text-xs ${isError ? "text-red-300" : "text-emerald-300"}`}>
                  {statusMsg}
                </p>
              ) : null}
            </form>
          </div>
        </div>

        {/* Legal disclaimer bar */}
        <div className="mt-8 rounded-lg border border-white/10 bg-white/5 p-3 text-xs text-slate-300">
          <strong className="text-amber-300">{t.legalDisclaimerTitle}: </strong>
          {t.legalDisclaimerText}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} TRUE1NEWS. {t.allRightsReserved}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-white">
              {t.privacyPolicy}
            </Link>
            <Link href="/terms" className="hover:text-white">
              {t.termsConditions}
            </Link>
            <Link href="/disclaimer" className="hover:text-white">
              {t.disclaimer}
            </Link>
            <Link href="/corrections-policy" className="hover:text-white">
              {t.correctionsPolicy}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
