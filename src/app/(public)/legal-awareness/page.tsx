import Link from "next/link";
import { Scale } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getLegalAwarenessList } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { LegalDisclaimerBanner } from "@/components/legal/LegalDisclaimerBanner";
import { LEGAL_AWARENESS_TOPICS } from "@/types";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title: t.legalAwareness,
    description:
      "Legal awareness articles in Telugu and English covering Fundamental Rights, Women's Rights, Children's Rights, Consumer Rights, Cybercrime, RTI, and Court Procedures.",
    path: "/legal-awareness",
    locale,
  });
}

export default async function LegalAwarenessPage() {
  const locale = await getServerLocale();
  const t = getText(locale);
  const data = await getLegalAwarenessList();
  const articles = data.articles as Array<{
    _id: string;
    slug: string;
    topicSlug: string;
    title: { te: string; en: string };
    summary?: { te: string; en: string };
    publishedAt?: string;
    lastVerifiedDate?: string;
  }>;

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6">
      <div className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="inline-flex items-center gap-2.5 text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
          <Scale className="h-7 w-7 text-[#b91c1c]" />
          {t.legalAwareness}
        </h1>
        <div className="mt-4">
          <LegalDisclaimerBanner locale={locale} />
        </div>
      </div>

      {/* 15 Legal Awareness Topics */}
      <section className="mb-10">
        <h2 className="mb-4 text-lg font-extrabold text-[#0f2544]">
          {locale === "te" ? "న్యాయ అవగాహన అంశాలు" : "Legal Education Topics"}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {LEGAL_AWARENESS_TOPICS.map((topic) => (
            <Link
              key={topic.slug}
              href={`/legal-awareness/${topic.slug}`}
              className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm font-bold text-[#0f2544] shadow-xs transition hover:border-[#0f2544] hover:bg-slate-50 te-prose"
            >
              {locale === "te" ? topic.te : topic.en}
            </Link>
          ))}
        </div>
      </section>

      {/* Published Legal Awareness Articles */}
      <section>
        <h2 className="mb-4 text-lg font-extrabold text-[#0f2544]">
          {locale === "te" ? "న్యాయ అవగాహన కథనాలు" : "Published Legal Guides"}
        </h2>
        {articles.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((art) => (
              <Link
                key={art._id}
                href={`/legal-awareness/article/${art.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#0f2544]"
              >
                <Badge variant="slate">{art.topicSlug}</Badge>
                <h3 className="mt-2.5 text-lg font-bold text-slate-900 te-prose">
                  {pickLocalized(art.title, locale)}
                </h3>
                {pickLocalized(art.summary, locale) ? (
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3 te-prose">
                    {pickLocalized(art.summary, locale)}
                  </p>
                ) : null}
                {art.lastVerifiedDate || art.publishedAt ? (
                  <p className="mt-3 text-xs text-slate-500">
                    {t.updatedOn}:{" "}
                    {formatDate(art.lastVerifiedDate || art.publishedAt, locale)}
                  </p>
                ) : null}
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
            {t.noLegalYet}
          </div>
        )}
      </section>
    </div>
  );
}
