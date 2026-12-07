import Link from "next/link";
import { notFound } from "next/navigation";
import { BookMarked, Calendar, ShieldCheck } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getConstitutionArticleBySlug } from "@/lib/db/public-queries";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { YouTubeEmbed } from "@/components/video/YouTubeEmbed";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const article = (await getConstitutionArticleBySlug(slug)) as {
    articleNumber: string;
    title: { te: string; en: string };
    simpleExplanation?: { te: string; en: string };
  } | null;
  if (!article) return {};
  const title = `Article ${article.articleNumber}: ${pickLocalized(
    article.title,
    locale
  )}`;
  return buildPageMetadata({
    title,
    description:
      pickLocalized(article.simpleExplanation, locale) || title,
    path: `/constitution/articles/${slug}`,
    locale,
    type: "article",
  });
}

export default async function ConstitutionArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const t = getText(locale);
  const article = (await getConstitutionArticleBySlug(slug)) as {
    articleNumber: string;
    slug: string;
    partNumber: string;
    title: { te: string; en: string };
    provisionStatus: string;
    historicalNote?: { te: string; en: string };
    officialEnglishText: string;
    teluguTranslation: string;
    simpleExplanation?: { te: string; en: string };
    detailedExplanation?: { te: string; en: string };
    clauses?: Array<{
      label: string;
      officialText: string;
      teluguTranslation: string;
      explanationTe: string;
      explanationEn: string;
      provisionStatus: string;
    }>;
    relatedArticles?: string[];
    relevantAmendments?: Array<{
      _id: string;
      amendmentNumber: number;
      title: { te: string; en: string };
    }>;
    importantJudgments?: Array<{
      _id: string;
      caseName: { te: string; en: string };
      citation?: string;
      court?: string;
    }>;
    relatedVideos?: Array<{
      _id: string;
      youtubeVideoId: string;
      title: { te: string; en: string };
    }>;
    sourceCitations?: string[];
    lastVerifiedDate?: string;
  } | null;

  if (!article) notFound();

  const title = pickLocalized(article.title, locale);
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: t.home, path: "/" },
    { name: t.constitution, path: "/constitution" },
    { name: `Article ${article.articleNumber}`, path: `/constitution/articles/${article.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-5xl px-3 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link href="/constitution" className="hover:underline">
          {t.constitution}
        </Link>{" "}
        /{" "}
        <span className="font-semibold text-slate-900">
          Article {article.articleNumber}
        </span>
      </nav>

      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="gold">Article {article.articleNumber}</Badge>
          <Badge variant="slate">Part {article.partNumber}</Badge>
          <Badge
            variant={
              article.provisionStatus === "operative"
                ? "emerald"
                : article.provisionStatus === "omitted" ||
                    article.provisionStatus === "repealed"
                  ? "destructive"
                  : "gold"
            }
          >
            {article.provisionStatus.toUpperCase()}
          </Badge>
          {article.lastVerifiedDate ? (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-800 font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.verifiedOn}: {formatDate(article.lastVerifiedDate, locale)}
            </span>
          ) : null}
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-[#0f2544] sm:text-3xl te-prose">
          {title}
        </h1>

        {pickLocalized(article.historicalNote, locale) ? (
          <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-950 te-prose">
            <strong>Historical / Amendment Status: </strong>
            {pickLocalized(article.historicalNote, locale)}
          </div>
        ) : null}

        {/* Official English & Telugu Translation */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {article.officialEnglishText ? (
            <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <h2 className="text-xs font-black uppercase tracking-wider text-[#0f2544]">
                {t.officialEnglishText}
              </h2>
              <div
                className="article-body mt-2 text-sm text-slate-800"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichText(article.officialEnglishText),
                }}
              />
            </section>
          ) : null}

          {article.teluguTranslation ? (
            <section className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
              <h2 className="text-xs font-black uppercase tracking-wider text-amber-900">
                {t.teluguTranslation}
              </h2>
              <div
                className="article-body mt-2 text-sm text-slate-800 te-prose"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichText(article.teluguTranslation),
                }}
              />
            </section>
          ) : null}
        </div>

        {/* Simple Telugu & English Explanations */}
        {article.simpleExplanation?.te || article.simpleExplanation?.en ? (
          <section className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">
            <h2 className="text-base font-extrabold text-[#0f2544]">
              {t.simpleExplanation}
            </h2>
            {article.simpleExplanation?.te ? (
              <div
                className="article-body mt-2 text-base text-slate-800 te-prose"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichText(article.simpleExplanation.te),
                }}
              />
            ) : null}
            {article.simpleExplanation?.en ? (
              <div
                className="article-body mt-3 border-t border-emerald-200 pt-3 text-sm text-slate-700"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichText(article.simpleExplanation.en),
                }}
              />
            ) : null}
          </section>
        ) : null}

        {/* Detailed Explanations */}
        {article.detailedExplanation?.te || article.detailedExplanation?.en ? (
          <section className="mt-6">
            <h2 className="text-lg font-extrabold text-[#0f2544]">
              {t.detailedExplanation}
            </h2>
            {article.detailedExplanation?.te ? (
              <div
                className="article-body mt-2 text-base text-slate-800 te-prose"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichText(article.detailedExplanation.te),
                }}
              />
            ) : null}
            {article.detailedExplanation?.en ? (
              <div
                className="article-body mt-4 border-t border-slate-100 pt-4 text-sm text-slate-700"
                dangerouslySetInnerHTML={{
                  __html: sanitizeRichText(article.detailedExplanation.en),
                }}
              />
            ) : null}
          </section>
        ) : null}

        {/* Clauses */}
        {article.clauses && article.clauses.length > 0 ? (
          <section className="mt-6">
            <h2 className="mb-3 text-lg font-extrabold text-[#0f2544]">
              {t.clausesTitle}
            </h2>
            <div className="space-y-3">
              {article.clauses.map((c, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0f2544]">
                      Clause {c.label}
                    </span>
                    <Badge variant="slate">{c.provisionStatus}</Badge>
                  </div>
                  {c.officialText ? (
                    <p className="mt-2 text-sm text-slate-700">{c.officialText}</p>
                  ) : null}
                  {c.teluguTranslation ? (
                    <p className="mt-1.5 text-sm text-slate-800 te-prose">
                      {c.teluguTranslation}
                    </p>
                  ) : null}
                  {c.explanationTe ? (
                    <p className="mt-1.5 text-xs text-slate-600 te-prose">
                      {c.explanationTe}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Related Articles, Amendments, Judgments, Sources */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {article.relatedArticles && article.relatedArticles.length > 0 ? (
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-bold text-[#0f2544]">
                {locale === "te" ? "సంబంధిత ఆర్టికల్స్" : "Related Articles"}
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {article.relatedArticles.map((num) => (
                  <Link
                    key={num}
                    href={`/constitution/articles/article-${num.toLowerCase()}`}
                    className="rounded bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200"
                  >
                    Article {num}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {article.sourceCitations && article.sourceCitations.length > 0 ? (
            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0f2544]">
                <BookMarked className="h-4 w-4" />
                {t.officialSources}
              </h3>
              <ul className="mt-2 list-disc pl-5 text-xs text-slate-700">
                {article.sourceCitations.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {article.relevantAmendments && article.relevantAmendments.length > 0 ? (
          <section className="mt-6 rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-[#0f2544]">{t.amendments}</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {article.relevantAmendments.map((a) => (
                <li key={a._id}>
                  <strong>Amendment #{a.amendmentNumber}:</strong>{" "}
                  {pickLocalized(a.title, locale)}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {article.importantJudgments && article.importantJudgments.length > 0 ? (
          <section className="mt-6 rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-bold text-[#0f2544]">{t.judgments}</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {article.importantJudgments.map((j) => (
                <li key={j._id}>
                  <strong>{pickLocalized(j.caseName, locale)}</strong>{" "}
                  {j.citation ? `(${j.citation})` : ""}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {article.relatedVideos && article.relatedVideos.length > 0 ? (
          <section className="mt-6 space-y-4">
            <h3 className="text-base font-bold text-[#0f2544]">{t.videos}</h3>
            {article.relatedVideos.map((v) => (
              <YouTubeEmbed
                key={v._id}
                videoId={v.youtubeVideoId}
                title={pickLocalized(v.title, locale)}
              />
            ))}
          </section>
        ) : null}

        {article.lastVerifiedDate ? (
          <div className="mt-6 flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {t.verifiedOn}: {formatDate(article.lastVerifiedDate, locale)}
          </div>
        ) : null}
      </article>
    </div>
  );
}
