import Link from "next/link";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getConstitutionOverview } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title: t.amendments,
    description: "Constitutional Amendments of India explained in Telugu and English.",
    path: "/constitution/amendments",
    locale,
  });
}

export default async function ConstitutionAmendmentsPage() {
  const locale = await getServerLocale();
  const t = getText(locale);
  const data = await getConstitutionOverview();
  const amendments = data.amendments as Array<{
    _id: string;
    amendmentNumber: number;
    title: { te: string; en: string };
    enactedDate?: string;
    summary?: { te: string; en: string };
    affectedArticles?: string[];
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
        / <span className="font-semibold text-slate-900">{t.amendments}</span>
      </nav>

      <h1 className="mb-6 text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
        {t.amendments}
      </h1>

      {amendments.length > 0 ? (
        <div className="space-y-4">
          {amendments.map((am) => (
            <div
              key={am._id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="gold">Amendment #{am.amendmentNumber}</Badge>
                {am.enactedDate ? (
                  <span className="text-xs text-slate-500">
                    {formatDate(am.enactedDate, locale)}
                  </span>
                ) : null}
              </div>
              <h2 className="mt-2 text-lg font-bold text-slate-900 te-prose">
                {pickLocalized(am.title, locale)}
              </h2>
              {pickLocalized(am.summary, locale) ? (
                <p className="mt-2 text-sm text-slate-700 te-prose">
                  {pickLocalized(am.summary, locale)}
                </p>
              ) : null}
              {am.affectedArticles && am.affectedArticles.length > 0 ? (
                <p className="mt-2 text-xs font-medium text-slate-500">
                  Affected Articles: {am.affectedArticles.join(", ")}
                </p>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          {locale === "te"
            ? "రాజ్యాంగ సవరణల వివరాలు త్వరలో ప్రచురించబడతాయి."
            : "Constitutional amendments will appear here once published."}
        </div>
      )}
    </div>
  );
}
