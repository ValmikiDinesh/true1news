import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BookMarked, Calendar, ShieldCheck, User as UserIcon } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getLegalArticleBySlug } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { LegalDisclaimerBanner } from "@/components/legal/LegalDisclaimerBanner";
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
  const article = (await getLegalArticleBySlug(slug)) as {
    title: { te: string; en: string };
    summary?: { te: string; en: string };
  } | null;
  if (!article) return {};
  const title = pickLocalized(article.title, locale);
  return buildPageMetadata({
    title,
    description: pickLocalized(article.summary, locale) || title,
    path: `/legal-awareness/article/${slug}`,
    locale,
    type: "article",
  });
}

export default async function LegalArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const t = getText(locale);
  const article = (await getLegalArticleBySlug(slug)) as {
    slug: string;
    topicSlug: string;
    title: { te: string; en: string };
    summary?: { te: string; en: string };
    content: { te: string; en: string };
    featuredImage?: { url?: string; altTe?: string; altEn?: string };
    youtubeVideoId?: string;
    authorName?: { te: string; en: string };
    reviewerName?: { te: string; en: string };
    sourceCitations?: string[];
    applicableLaws?: string[];
    relatedVideos?: Array<{ _id: string; youtubeVideoId: string; title: { te: string; en: string } }>;
    relatedJudgments?: Array<{ _id: string; caseName: { te: string; en: string }; citation?: string; court?: string }>;
    lastVerifiedDate?: string;
    updatedAt?: string;
  } | null;

  if (!article) notFound();

  const title = pickLocalized(article.title, locale);
  const rawBody = pickLocalized(article.content, locale);
  const safeHtml = sanitizeRichText(
    rawBody.includes("<")
      ? rawBody
      : rawBody
          .split(/\n{2,}/)
          .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
          .join("")
  );

  return (
    <div className="mx-auto max-w-4xl px-3 py-8 sm:px-6">
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link href="/legal-awareness" className="hover:underline">
          {t.legalAwareness}
        </Link>{" "}
        /{" "}
        <Link href={`/legal-awareness/${article.topicSlug}`} className="hover:underline">
          {article.topicSlug}
        </Link>
      </nav>

      <div className="mb-6">
        <LegalDisclaimerBanner locale={locale} />
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <Badge variant="crimson">{article.topicSlug}</Badge>
        <h1 className="mt-3 text-2xl font-extrabold text-[#0f2544] sm:text-3xl te-prose">
          {title}
        </h1>

        <div className="mt-4 flex flex-wrap gap-4 border-y border-slate-100 py-3 text-xs text-slate-600">
          {pickLocalized(article.authorName, locale) ? (
            <span className="inline-flex items-center gap-1">
              <UserIcon className="h-3.5 w-3.5" />
              {t.author}: {pickLocalized(article.authorName, locale)}
            </span>
          ) : null}
          {pickLocalized(article.reviewerName, locale) ? (
            <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.reviewer}: {pickLocalized(article.reviewerName, locale)}
            </span>
          ) : null}
          {article.lastVerifiedDate || article.updatedAt ? (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {t.updatedOn}:{" "}
              {formatDate(article.lastVerifiedDate || article.updatedAt, locale)}
            </span>
          ) : null}
        </div>

        {article.featuredImage?.url ? (
          <div className="relative my-6 aspect-video w-full overflow-hidden rounded-xl bg-slate-100">
            <Image
              src={article.featuredImage.url}
              alt={title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
        ) : null}

        {article.youtubeVideoId ? (
          <div className="my-6">
            <YouTubeEmbed videoId={article.youtubeVideoId} title={title} />
          </div>
        ) : null}

        <div
          className="article-body mt-6 text-base text-slate-800 te-prose"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />

        {article.applicableLaws && article.applicableLaws.length > 0 ? (
          <div className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <h2 className="text-sm font-bold text-[#0f2544]">
              {locale === "te" ? "సంబంధిత చట్టాలు" : "Applicable Laws & Statutes"}
            </h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
              {article.applicableLaws.map((law, i) => (
                <li key={i}>{law}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {article.sourceCitations && article.sourceCitations.length > 0 ? (
          <div className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-200">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0f2544]">
              <BookMarked className="h-4 w-4" />
              {t.officialSources}
            </h2>
            <ul className="mt-2 list-disc pl-5 text-sm text-slate-700">
              {article.sourceCitations.map((src, i) => (
                <li key={i}>{src}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {article.relatedJudgments && article.relatedJudgments.length > 0 ? (
          <div className="mt-6 rounded-xl bg-amber-50/50 p-4 border border-amber-200">
            <h2 className="text-sm font-bold text-[#0f2544]">{t.judgments}</h2>
            <ul className="mt-2 space-y-2 text-sm">
              {article.relatedJudgments.map((j) => (
                <li key={j._id}>
                  <strong>{pickLocalized(j.caseName, locale)}</strong>{" "}
                  {j.citation ? `(${j.citation})` : ""} — {j.court}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {article.relatedVideos && article.relatedVideos.length > 0 ? (
          <div className="mt-6 space-y-4">
            <h2 className="text-base font-bold text-[#0f2544]">{t.videos}</h2>
            {article.relatedVideos.map((v) => (
              <YouTubeEmbed
                key={v._id}
                videoId={v.youtubeVideoId}
                title={pickLocalized(v.title, locale)}
              />
            ))}
          </div>
        ) : null}
      </article>
    </div>
  );
}
