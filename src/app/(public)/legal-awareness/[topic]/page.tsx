import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getLegalAwarenessList } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { LegalDisclaimerBanner } from "@/components/legal/LegalDisclaimerBanner";
import { LEGAL_AWARENESS_TOPICS } from "@/types";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const locale = await getServerLocale();
  const meta = LEGAL_AWARENESS_TOPICS.find((x) => x.slug === topic);
  if (!meta) return {};
  return buildPageMetadata({
    title: locale === "te" ? meta.te : meta.en,
    description: `${meta.en} — Legal Awareness on TRUE1NEWS`,
    path: `/legal-awareness/${topic}`,
    locale,
  });
}

export default async function LegalTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const meta = LEGAL_AWARENESS_TOPICS.find((x) => x.slug === topic);
  if (!meta) notFound();

  const locale = await getServerLocale();
  const t = getText(locale);
  const data = await getLegalAwarenessList(topic);
  const articles = data.articles as Array<{
    _id: string;
    slug: string;
    title: { te: string; en: string };
    summary?: { te: string; en: string };
    lastVerifiedDate?: string;
    publishedAt?: string;
  }>;

  const title = locale === "te" ? meta.te : meta.en;

  return (
    <div className="mx-auto max-w-5xl px-3 py-8 sm:px-6">
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link href="/legal-awareness" className="hover:underline">
          {t.legalAwareness}
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{title}</span>
      </nav>

      <h1 className="text-2xl font-extrabold text-[#0f2544] sm:text-3xl te-prose">
        {title}
      </h1>
      <div className="my-4">
        <LegalDisclaimerBanner locale={locale} />
      </div>

      {articles.length > 0 ? (
        <div className="mt-6 space-y-4">
          {articles.map((art) => (
            <Link
              key={art._id}
              href={`/legal-awareness/article/${art.slug}`}
              className="block rounded-xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#0f2544]"
            >
              <h2 className="text-lg font-bold text-slate-900 te-prose">
                {pickLocalized(art.title, locale)}
              </h2>
              {pickLocalized(art.summary, locale) ? (
                <p className="mt-2 text-sm text-slate-600 te-prose">
                  {pickLocalized(art.summary, locale)}
                </p>
              ) : null}
              <p className="mt-2 text-xs text-slate-500">
                {t.updatedOn}:{" "}
                {formatDate(art.lastVerifiedDate || art.publishedAt, locale)}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          {t.noLegalYet}
        </div>
      )}
    </div>
  );
}
