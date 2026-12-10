import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Newspaper,
  PlayCircle,
  Scale,
  TrendingUp,
  Video,
} from "lucide-react";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getHomePageData } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { BreakingTicker, type TickerItem } from "@/components/layout/BreakingTicker";
import { NewsCard, type PublicNewsItem } from "@/components/news/NewsCard";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { LEGAL_AWARENESS_DISCLAIMER_TE } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title:
      locale === "te"
        ? "TRUE1NEWS — నిజం కోసం, న్యాయం కోసం"
        : "TRUE1NEWS — News. Truth. Justice.",
    description: t.footerDescription,
    path: "/",
    locale,
  });
}

function getArticleThumb(item: PublicNewsItem): string {
  if (item.featuredImage?.url) return item.featuredImage.url;
  if (item.youtubeVideoId) {
    return `https://i.ytimg.com/vi/${item.youtubeVideoId}/hqdefault.jpg`;
  }
  return "";
}

export default async function HomePage() {
  const locale = await getServerLocale();
  const t = getText(locale);
  const data = await getHomePageData();

  const featured = data.featured as PublicNewsItem | null;
  const latest = data.latest as PublicNewsItem[];
  const popular = data.popular as PublicNewsItem[];
  const breaking = data.breaking as TickerItem[];
  const videos = data.videos as Array<{
    _id: string;
    slug: string;
    title: { te: string; en: string };
    thumbnailUrl: string;
    categorySlug: string;
    publishedAt: string;
  }>;
  const constitutionArticles = data.constitutionArticles as Array<{
    _id: string;
    articleNumber: string;
    slug: string;
    partNumber: string;
    title: { te: string; en: string };
    provisionStatus: string;
    simpleExplanation?: { te: string; en: string };
  }>;
  const legalArticles = data.legalArticles as Array<{
    _id: string;
    slug: string;
    topicSlug: string;
    title: { te: string; en: string };
    summary?: { te: string; en: string };
  }>;

  const nonFeatured = latest.filter((a) => a._id !== featured?._id);
  const topStack = nonFeatured.slice(0, 4);
  const remainingLatest = nonFeatured.slice(4, 10);

  const apBucket = data.categoryBuckets.find((b) => b.slug === "andhra-pradesh");
  const tsBucket = data.categoryBuckets.find((b) => b.slug === "telangana");
  const otherBuckets = data.categoryBuckets.filter(
    (b) =>
      b.slug !== "andhra-pradesh" &&
      b.slug !== "telangana" &&
      b.articles.length > 0
  );

  const featuredThumb = featured ? getArticleThumb(featured) : "";

  return (
    <div className="bg-slate-50">
      <BreakingTicker items={breaking} locale={locale} />

      <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-6">
        {!data.dbConnected ? (
          <div className="mb-5 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
            {t.dbUnavailableNotice}
          </div>
        ) : null}

        {/* FRONT PAGE NEWSPAPER LEAD GRID (6 + 3 + 3) */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Column 1: Main Lead Story */}
          <div className="lg:col-span-6">
            {featured ? (
              <article className="h-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
                <Link
                  href={`/article/${featured.slug}`}
                  className="relative block aspect-video w-full overflow-hidden bg-slate-100"
                >
                  {featuredThumb ? (
                    <Image
                      src={featuredThumb}
                      alt={pickLocalized(featured.title, locale)}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f2544] to-slate-800 text-white/40">
                      <Newspaper className="h-16 w-16" />
                    </div>
                  )}
                  {featured.isBreaking ? (
                    <span className="absolute left-3 top-3 rounded bg-[#b91c1c] px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white shadow-xs">
                      {t.breaking}
                    </span>
                  ) : null}
                  {featured.youtubeVideoId ? (
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded bg-black/80 px-2.5 py-1 text-xs font-bold text-white">
                      <PlayCircle className="h-4 w-4 text-red-400" />
                      VIDEO
                    </span>
                  ) : null}
                </Link>

                <div className="p-4 sm:p-5">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                    <Link
                      href={`/news/${featured.categorySlug}`}
                      className="rounded bg-[#b91c1c] px-2 py-0.5 text-[11px] font-extrabold uppercase text-white"
                    >
                      {featured.categoryName
                        ? pickLocalized(featured.categoryName, locale)
                        : featured.categorySlug}
                    </Link>
                    {featured.publishedAt ? (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Calendar className="h-3 w-3" />
                        {formatDate(featured.publishedAt, locale)}
                      </span>
                    ) : null}
                  </div>
                  <h1 className="text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl lg:text-[26px] te-prose">
                    <Link
                      href={`/article/${featured.slug}`}
                      className="hover:text-[#b91c1c]"
                    >
                      {pickLocalized(featured.title, locale)}
                    </Link>
                  </h1>
                  {pickLocalized(featured.summary, locale) ? (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base te-prose">
                      {pickLocalized(featured.summary, locale)}
                    </p>
                  ) : null}
                </div>
              </article>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
                <Newspaper className="mb-3 h-10 w-10 text-slate-400" />
                <h1 className="text-xl font-bold text-[#0f2544]">
                  {t.brandName} — {t.tagline}
                </h1>
                <p className="mt-2 max-w-md text-sm text-slate-600">
                  {t.noArticlesYet}
                </p>
              </div>
            )}
          </div>

          {/* Column 2: Top Stories Stack (Compact Thumbnail Cards) */}
          <div className="lg:col-span-3">
            <div className="h-full rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
              <div className="mb-3 flex items-center justify-between border-b-2 border-[#b91c1c] pb-2">
                <h2 className="text-sm font-black uppercase tracking-wide text-[#0f2544]">
                  {t.latestNews}
                </h2>
                <Link
                  href="/news"
                  className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#b91c1c] hover:underline"
                >
                  {t.viewAll} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>

              {topStack.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {topStack.map((item) => {
                    const thumb = getArticleThumb(item);
                    return (
                      <article key={item._id} className="py-3 first:pt-1 last:pb-1">
                        <Link
                          href={`/article/${item.slug}`}
                          className="group flex items-start gap-3"
                        >
                          <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded bg-slate-100">
                            {thumb ? (
                              <Image
                                src={thumb}
                                alt={pickLocalized(item.title, locale)}
                                fill
                                sizes="96px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-300">
                                <Newspaper className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block text-[10px] font-extrabold uppercase text-[#b91c1c]">
                              {item.categoryName
                                ? pickLocalized(item.categoryName, locale)
                                : item.categorySlug}
                            </span>
                            <h3 className="mt-0.5 text-xs font-bold leading-snug text-slate-900 line-clamp-3 group-hover:text-[#0f2544] te-prose">
                              {pickLocalized(item.title, locale)}
                            </h3>
                          </div>
                        </Link>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500">{t.noArticlesYet}</p>
              )}
            </div>
          </div>

          {/* Column 3: Most Read + Constitution Quick Desk */}
          <aside className="space-y-4 lg:col-span-3">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
              <h2 className="mb-3 flex items-center gap-1.5 border-b-2 border-[#0f2544] pb-2 text-sm font-black uppercase tracking-wide text-[#0f2544]">
                <TrendingUp className="h-4 w-4 text-[#b91c1c]" />
                {t.popularArticles}
              </h2>
              {popular.length > 0 ? (
                <ol className="divide-y divide-slate-100">
                  {popular.map((item, idx) => (
                    <li key={item._id} className="flex gap-2.5 py-2.5 first:pt-0 last:pb-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-black text-[#b91c1c]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/article/${item.slug}`}
                          className="block text-xs font-bold leading-snug text-slate-900 hover:text-[#b91c1c] line-clamp-2 te-prose"
                        >
                          {pickLocalized(item.title, locale)}
                        </Link>
                        <span className="mt-0.5 block text-[10px] font-medium text-slate-500">
                          {item.categoryName
                            ? pickLocalized(item.categoryName, locale)
                            : item.categorySlug}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs text-slate-500">{t.noArticlesYet}</p>
              )}
            </div>

            <div className="rounded-lg border border-amber-300 bg-gradient-to-br from-amber-50 to-white p-4 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-amber-900">
                <Scale className="h-4 w-4 text-[#b91c1c]" />
                {t.rightsNote}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 te-prose">
                {t.constitutionSubtitle}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href="/constitution"
                  className="rounded bg-[#0f2544] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#173660]"
                >
                  {t.constitution}
                </Link>
                <Link
                  href="/legal-awareness"
                  className="rounded border border-amber-400 bg-white px-2.5 py-1.5 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                >
                  {t.legalAwareness}
                </Link>
              </div>
            </div>
          </aside>
        </section>

        {/* MORE LATEST NEWS ROW */}
        {remainingLatest.length > 0 ? (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-2">
              <h2 className="border-l-4 border-[#b91c1c] pl-3 text-lg font-extrabold text-[#0f2544]">
                {t.latestNews}
              </h2>
              <Link
                href="/news"
                className="text-xs font-bold text-[#b91c1c] hover:underline"
              >
                {t.viewAll} →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {remainingLatest.map((item) => (
                <NewsCard key={item._id} article={item} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        {/* ANDHRA PRADESH & TELANGANA DUAL REGIONAL DESK */}
        {(apBucket?.articles.length || tsBucket?.articles.length) ? (
          <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {[apBucket, tsBucket]
              .filter((b): b is NonNullable<typeof b> => Boolean(b && b.articles.length > 0))
              .map((bucket) => (
                <div
                  key={bucket.slug}
                  className="rounded-lg border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                    <h2 className="border-l-4 border-[#b91c1c] pl-2.5 text-base font-extrabold text-[#0f2544]">
                      {pickLocalized(bucket.name, locale)}
                    </h2>
                    <Link
                      href={`/news/${bucket.slug}`}
                      className="text-xs font-bold text-[#b91c1c] hover:underline"
                    >
                      {t.viewAll} →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {(bucket.articles as unknown as PublicNewsItem[])
                      .slice(0, 2)
                      .map((art) => (
                        <NewsCard
                          key={art._id}
                          article={art}
                          locale={locale}
                          compact
                        />
                      ))}
                  </div>
                </div>
              ))}
          </section>
        ) : null}

        {/* VIDEO NEWS BROADCAST STRIP */}
        <section className="mt-8 rounded-xl bg-[#0f2544] p-5 text-white shadow-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
            <h2 className="inline-flex items-center gap-2 text-lg font-extrabold sm:text-xl">
              <Video className="h-5 w-5 text-red-400" />
              {t.videos}
            </h2>
            <Link
              href="/videos"
              className="text-xs font-bold text-amber-300 hover:underline"
            >
              {t.viewAll} →
            </Link>
          </div>
          {videos.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {videos.map((v) => (
                <Link
                  key={v._id}
                  href={`/videos/${v.slug}`}
                  className="group overflow-hidden rounded-lg border border-white/10 bg-white/5 transition hover:bg-white/10"
                >
                  <div className="relative aspect-video w-full bg-black">
                    {v.thumbnailUrl ? (
                      <Image
                        src={v.thumbnailUrl}
                        alt={pickLocalized(v.title, locale)}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover"
                      />
                    ) : null}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <PlayCircle className="h-10 w-10 text-white/90 group-hover:scale-110 transition-transform" />
                    </div>
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-bold text-white line-clamp-2 group-hover:text-amber-300 te-prose">
                      {pickLocalized(v.title, locale)}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-300">{t.noVideosYet}</p>
          )}
        </section>

        {/* INDIAN CONSTITUTION & LEGAL AWARENESS CIVIC DESK */}
        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-amber-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between border-b border-amber-100 pb-2.5">
              <h2 className="inline-flex items-center gap-2 border-l-4 border-amber-600 pl-2.5 text-lg font-extrabold text-[#0f2544]">
                <BookOpen className="h-5 w-5 text-amber-700" />
                {t.constitution}
              </h2>
              <Link
                href="/constitution"
                className="text-xs font-bold text-amber-800 hover:underline"
              >
                {t.viewAll} →
              </Link>
            </div>
            {constitutionArticles.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {constitutionArticles.map((art) => (
                  <Link
                    key={art._id}
                    href={`/constitution/articles/${art.slug}`}
                    className="rounded-lg border border-slate-200 p-3.5 transition hover:border-amber-500 hover:bg-amber-50/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-amber-800">
                        Article {art.articleNumber}
                      </span>
                      <Badge variant="slate">{art.provisionStatus}</Badge>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900 line-clamp-2 te-prose">
                      {pickLocalized(art.title, locale)}
                    </h3>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600">{t.noConstitutionYet}</p>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="inline-flex items-center gap-2 border-l-4 border-[#b91c1c] pl-2.5 text-lg font-extrabold text-[#0f2544]">
                <Scale className="h-5 w-5 text-[#b91c1c]" />
                {t.legalAwareness}
              </h2>
              <Link
                href="/legal-awareness"
                className="text-xs font-bold text-[#b91c1c] hover:underline"
              >
                {t.viewAll} →
              </Link>
            </div>
            {legalArticles.length > 0 ? (
              <ul className="space-y-2.5">
                {legalArticles.map((la) => (
                  <li key={la._id}>
                    <Link
                      href={`/legal-awareness/article/${la.slug}`}
                      className="block rounded-lg border border-slate-200 p-3 hover:border-[#0f2544]"
                    >
                      <h3 className="text-sm font-bold text-slate-900 te-prose">
                        {pickLocalized(la.title, locale)}
                      </h3>
                      {pickLocalized(la.summary, locale) ? (
                        <p className="mt-1 text-xs text-slate-600 line-clamp-2 te-prose">
                          {pickLocalized(la.summary, locale)}
                        </p>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-600">{t.noLegalYet}</p>
            )}
            <p className="mt-4 rounded border border-slate-200 bg-slate-50 p-2.5 text-[11px] font-medium text-slate-600">
              {LEGAL_AWARENESS_DISCLAIMER_TE}
            </p>
          </div>
        </section>

        {/* OTHER NEWS CATEGORIES */}
        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <h2 className="border-l-4 border-[#0f2544] pl-3 text-lg font-extrabold text-[#0f2544]">
              {locale === "te" ? "ఇతర వార్తా విభాగాలు" : "Explore All Sections"}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {data.categoryBuckets.map((bucket) => (
                <Link
                  key={bucket.slug}
                  href={`/news/${bucket.slug}`}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#0f2544] hover:text-[#0f2544]"
                >
                  {pickLocalized(bucket.name, locale)}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            {otherBuckets.map((bucket) => (
              <div key={bucket.slug}>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="border-l-4 border-[#b91c1c] pl-2.5 text-base font-extrabold text-[#0f2544]">
                    {pickLocalized(bucket.name, locale)}
                  </h3>
                  <Link
                    href={`/news/${bucket.slug}`}
                    className="text-xs font-bold text-[#b91c1c] hover:underline"
                  >
                    {t.viewAll} →
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {(bucket.articles as unknown as PublicNewsItem[]).map((art) => (
                    <NewsCard
                      key={art._id}
                      article={art}
                      locale={locale}
                      compact
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
