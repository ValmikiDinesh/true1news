import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  Flame,
  Newspaper,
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

  const nonFeaturedLatest = latest.filter((a) => a._id !== featured?._id).slice(0, 6);

  return (
    <div>
      <BreakingTicker items={breaking} locale={locale} />

      <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6">
        {!data.dbConnected ? (
          <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            {t.dbUnavailableNotice}
          </div>
        ) : null}

        {/* Hero Grid: Featured Story + Popular Sidebar */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#0f2544]">
                <Flame className="h-5 w-5 text-[#b91c1c]" />
                {t.featuredStory}
              </h2>
              <Link
                href="/news"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#b91c1c] hover:underline"
              >
                {t.viewAll} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {featured ? (
              <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <Link
                  href={`/article/${featured.slug}`}
                  className="relative block aspect-video w-full bg-slate-100"
                >
                  {featured.featuredImage?.url ? (
                    <Image
                      src={featured.featuredImage.url}
                      alt={pickLocalized(featured.title, locale)}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f2544] to-slate-800 text-white/40">
                      <Newspaper className="h-16 w-16" />
                    </div>
                  )}
                </Link>
                <div className="p-5 sm:p-6">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant="crimson">
                      {featured.categoryName
                        ? pickLocalized(featured.categoryName, locale)
                        : featured.categorySlug}
                    </Badge>
                    {featured.publishedAt ? (
                      <span className="text-xs text-slate-500">
                        {formatDate(featured.publishedAt, locale)}
                      </span>
                    ) : null}
                  </div>
                  <h1 className="text-2xl font-extrabold leading-snug text-slate-900 sm:text-3xl te-prose">
                    <Link
                      href={`/article/${featured.slug}`}
                      className="hover:text-[#0f2544]"
                    >
                      {pickLocalized(featured.title, locale)}
                    </Link>
                  </h1>
                  {pickLocalized(featured.summary, locale) ? (
                    <p className="mt-3 text-base text-slate-600 te-prose">
                      {pickLocalized(featured.summary, locale)}
                    </p>
                  ) : null}
                </div>
              </article>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <Newspaper className="mb-3 h-10 w-10 text-slate-400" />
                <h1 className="text-xl font-bold text-[#0f2544]">
                  {t.brandName} — {t.tagline}
                </h1>
                <p className="mt-2 max-w-md text-sm text-slate-600">
                  {t.noArticlesYet}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/constitution"
                    className="rounded-md bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    {t.constitution}
                  </Link>
                  <Link
                    href="/legal-awareness"
                    className="rounded-md bg-[#0f2544] px-4 py-2 text-xs font-bold text-white hover:bg-[#173660]"
                  >
                    {t.legalAwareness}
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Popular Sidebar */}
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="mb-4 inline-flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-extrabold text-[#0f2544] w-full">
                <TrendingUp className="h-4 w-4 text-[#b91c1c]" />
                {t.popularArticles}
              </h2>
              {popular.length > 0 ? (
                <ol className="space-y-4">
                  {popular.map((item, idx) => (
                    <li key={item._id} className="flex gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-black text-[#0f2544]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/article/${item.slug}`}
                          className="block text-sm font-bold text-slate-900 hover:text-[#b91c1c] line-clamp-2 te-prose"
                        >
                          {pickLocalized(item.title, locale)}
                        </Link>
                        <span className="mt-1 block text-[11px] font-medium text-slate-500">
                          {item.categoryName
                            ? pickLocalized(item.categoryName, locale)
                            : item.categorySlug}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-slate-500">{t.noArticlesYet}</p>
              )}
            </div>

            {/* Quick Legal & Constitution Callout */}
            <div className="mt-5 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm">
                <Scale className="h-4 w-4" />
                {t.rightsNote}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700 te-prose">
                {t.constitutionSubtitle}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href="/constitution"
                  className="rounded-md bg-[#0f2544] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#173660]"
                >
                  {t.constitution}
                </Link>
                <Link
                  href="/legal-awareness"
                  className="rounded-md border border-amber-400 bg-white px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                >
                  {t.legalAwareness}
                </Link>
              </div>
            </div>
          </aside>
        </section>

        {/* Latest News */}
        {nonFeaturedLatest.length > 0 ? (
          <section className="mt-10">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-2">
              <h2 className="text-xl font-extrabold text-[#0f2544]">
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
              {nonFeaturedLatest.map((item) => (
                <NewsCard key={item._id} article={item} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}

        {/* Video News Strip */}
        <section className="mt-10 rounded-2xl bg-[#0f2544] p-5 text-white sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-xl font-extrabold">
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
                  className="group overflow-hidden rounded-xl border border-white/10 bg-white/5 transition hover:bg-white/10"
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

        {/* Indian Constitution & Legal Awareness Two-Column Portal */}
        <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Indian Constitution */}
          <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-amber-100 pb-3">
              <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#0f2544]">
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
                    className="rounded-xl border border-slate-200 p-3.5 transition hover:border-amber-400 hover:bg-amber-50/40"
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
              <div className="space-y-3">
                <p className="text-sm text-slate-600">{t.noConstitutionYet}</p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/constitution/preamble"
                    className="rounded-md bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900"
                  >
                    {t.preamble}
                  </Link>
                  <Link
                    href="/constitution/parts"
                    className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800"
                  >
                    {t.parts}
                  </Link>
                  <Link
                    href="/constitution/schedules"
                    className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800"
                  >
                    {t.schedules}
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Legal Awareness */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#0f2544]">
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
              <ul className="space-y-3">
                {legalArticles.map((la) => (
                  <li key={la._id}>
                    <Link
                      href={`/legal-awareness/article/${la.slug}`}
                      className="block rounded-xl border border-slate-200 p-3.5 hover:border-[#0f2544]"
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
            <p className="mt-4 rounded-lg bg-slate-50 p-2.5 text-[11px] font-medium text-slate-600 border border-slate-200">
              {LEGAL_AWARENESS_DISCLAIMER_TE}
            </p>
          </div>
        </section>

        {/* Category Sections (only render non-empty category sections cleanly + quick links to all 11 categories) */}
        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <h2 className="text-xl font-extrabold text-[#0f2544]">
              {locale === "te" ? "వార్తా విభాగాలు" : "News Categories"}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {data.categoryBuckets.map((bucket) => (
                <Link
                  key={bucket.slug}
                  href={`/news/${bucket.slug}`}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#0f2544] hover:text-[#0f2544]"
                >
                  {pickLocalized(bucket.name, locale)}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            {data.categoryBuckets
              .filter((b) => b.articles.length > 0)
              .map((bucket) => (
                <div key={bucket.slug}>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-[#0f2544]">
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
