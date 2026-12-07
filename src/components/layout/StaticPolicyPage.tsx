import Link from "next/link";
import { getText } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types";

export function StaticPolicyPage({
  locale,
  titleTe,
  titleEn,
  sections,
}: {
  locale: Locale;
  titleTe: string;
  titleEn: string;
  sections: Array<{ headingTe: string; headingEn: string; bodyTe: string; bodyEn: string }>;
}) {
  const t = getText(locale);
  const title = locale === "te" ? titleTe : titleEn;

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-6">
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{title}</span>
      </nav>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <h1 className="border-b border-slate-100 pb-4 text-2xl font-extrabold text-[#0f2544] sm:text-3xl te-prose">
          {title}
        </h1>

        <div className="mt-6 space-y-6">
          {sections.map((sec, idx) => (
            <section key={idx}>
              <h2 className="text-lg font-bold text-[#0f2544] te-prose">
                {locale === "te" ? sec.headingTe : sec.headingEn}
              </h2>
              <p className="mt-2 text-base leading-relaxed text-slate-700 te-prose">
                {locale === "te" ? sec.bodyTe : sec.bodyEn}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
