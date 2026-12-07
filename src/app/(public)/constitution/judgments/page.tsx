import Link from "next/link";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getConstitutionOverview } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title: t.judgments,
    description: "Landmark Supreme Court & Constitutional Judgments explained in Telugu and English.",
    path: "/constitution/judgments",
    locale,
  });
}

export default async function ConstitutionJudgmentsPage() {
  const locale = await getServerLocale();
  const t = getText(locale);
  const data = await getConstitutionOverview();
  const judgments = data.judgments as Array<{
    _id: string;
    caseName: { te: string; en: string };
    citation?: string;
    court: string;
    decisionDate?: string;
    summary?: { te: string; en: string };
    isLandmark?: boolean;
    relatedArticles?: string[];
  }>;

  return (
    <div className="mx-auto max-w-5xl px-3 py-8 sm:px-6">
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link href="/constitution" className="hover:underline">
          {t.constitution}
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{t.judgments}</span>
      </nav>

      <h1 className="mb-6 text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
        {t.judgments}
      </h1>

      {judgments.length > 0 ? (
        <div className="space-y-4">
          {judgments.map((j) => (
            <div
              key={j._id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="default">{j.court}</Badge>
                  {j.isLandmark ? <Badge variant="crimson">Landmark</Badge> : null}
                </div>
                {j.decisionDate ? (
                  <span className="text-xs text-slate-500">
                    {formatDate(j.decisionDate, locale)}
                  </span>
                ) : null}
              </div>
              <h2 className="mt-2 text-lg font-bold text-slate-900 te-prose">
                {pickLocalized(j.caseName, locale)}
              </h2>
              {j.citation ? (
                <p className="text-xs font-semibold text-slate-500">{j.citation}</p>
              ) : null}
              {pickLocalized(j.summary, locale) ? (
                <p className="mt-2 text-sm text-slate-700 te-prose">
                  {pickLocalized(j.summary, locale)}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          {locale === "te"
            ? "సుప్రీంకోర్టు తీర్పుల విశ్లేషణలు త్వరలో ప్రచురించబడతాయి."
            : "Landmark court judgments will appear here once published."}
        </div>
      )}
    </div>
  );
}
