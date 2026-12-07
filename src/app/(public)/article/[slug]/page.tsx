import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, User as UserIcon } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getArticleBySlug } from "@/lib/db/public-queries";
import {
  buildBreadcrumbJsonLd,
  buildNewsArticleJsonLd,
  buildPageMetadata,
  getAppUrl,
} from "@/lib/seo/metadata";
import { sanitizeRichText } from "@/lib/security/sanitize";
import { ShareButtons } from "@/components/news/ShareButtons";
import { YouTubeEmbed } from "@/components/video/YouTubeEmbed";
import { NewsCard } from "@/components/news/NewsCard";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const result = await getArticleBySlug(slug);
  if (!result) return {};

  const { article } = result;

  const title =
    (locale === "te" ? article.seo?.metaTitleTe : article.seo?.metaTitleEn) ||
    pickLocalized(article.title, locale);
  const description =
    (locale === "te"
      ? article.seo?.metaDescriptionTe
      : article.seo?.metaDescriptionEn) ||
    pickLocalized(article.summary, locale) ||
    title;

  return buildPageMetadata({
    title,
    description,
    path: `/article/${slug}`,
    image: article.featuredImage?.url || undefined,
    locale,
    type: "article",
    publishedTime: article.publishedAt || undefined,
    modifiedTime: article.updatedAt || undefined,
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const t = getText(locale);
  const result = await getArticleBySlug(slug);
  if (!result) notFound();

  const { article, related } = result;

  const headline = pickLocalized(article.title, locale);
  const summary = pickLocalized(article.summary, locale);
  const rawBody = pickLocalized(article.content, locale);
  const safeHtml = sanitizeRichText(
    rawBody.includes("<")
      ? rawBody
      : rawBody
          .split(/\n{2,}/)
          .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
          .join("")
  );
  const categoryName = article.category?.name
    ? pickLocalized(article.category.name, locale)
    : article.categorySlug;
  const authorDisplay =
    pickLocalized(article.authorName, locale) || "TRUE1NEWS Editorial Desk";
  const articleUrl = `${getAppUrl()}/article/${article.slug}`;

  const newsJsonLd = buildNewsArticleJsonLd({
    headline,
    description: summary || headline,
    path: `/article/${article.slug}`,
    image: article.featuredImage?.url || undefined,
    datePublished: article.publishedAt || undefined,
    dateModified: article.updatedAt || undefined,
    authorName: authorDisplay,
    inLanguage: locale,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: t.home, path: "/" },
    { name: categoryName, path: `/news/${article.categorySlug}` },
    { name: headline, path: `/article/${article.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-5xl px-3 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(newsJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link
          href={`/news/${article.categorySlug}`}
          className="hover:underline text-[#b91c1c] font-semibold"
        >
          {categoryName}
        </Link>
      </nav>

      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <Badge variant="crimson">{categoryName}</Badge>

        <h1 className="mt-3 text-2xl font-extrabold leading-snug text-slate-900 sm:text-4xl te-prose">
          {headline}
        </h1>

        {summary ? (
          <p className="mt-3 text-lg font-medium text-slate-600 te-prose">
            {summary}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-slate-100 py-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
            <UserIcon className="h-3.5 w-3.5" />
            {t.author}: {authorDisplay}
          </span>
          {article.publishedAt ? (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {t.publishedOn}: {formatDateTime(article.publishedAt, locale)}
            </span>
          ) : null}
          {article.updatedAt ? (
            <span>
              {t.updatedOn}: {formatDateTime(article.updatedAt, locale)}
            </span>
          ) : null}
        </div>

        {article.featuredImage?.url ? (
          <figure className="my-6">
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-100">
              <Image
                src={article.featuredImage.url}
                alt={
                  (locale === "te"
                    ? article.featuredImage.altTe
                    : article.featuredImage.altEn) || headline
                }
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-cover"
              />
            </div>
            {(locale === "te"
              ? article.featuredImage.captionTe
              : article.featuredImage.captionEn) ? (
              <figcaption className="mt-2 text-xs text-slate-500">
                {locale === "te"
                  ? article.featuredImage.captionTe
                  : article.featuredImage.captionEn}
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        {article.youtubeVideoId ? (
          <div className="my-6">
            <YouTubeEmbed videoId={article.youtubeVideoId} title={headline} />
          </div>
        ) : null}

        <div
          className="article-body mt-6 text-base text-slate-800 sm:text-lg te-prose"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />

        {article.tags && article.tags.length > 0 ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <Badge key={tag.slug} variant="slate">
                #{pickLocalized(tag.name, locale)}
              </Badge>
            ))}
          </div>
        ) : null}

        <div className="mt-8">
          <ShareButtons title={headline} url={articleUrl} locale={locale} />
        </div>
      </article>

      {related.length > 0 ? (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-extrabold text-[#0f2544]">
            {t.relatedNews}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {related.map((item) => (
              <NewsCard
                key={item._id}
                article={{
                  ...item,
                  categoryName: article.category?.name,
                }}
                locale={locale}
                compact
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
