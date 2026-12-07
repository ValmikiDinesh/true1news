import Link from "next/link";
import { Search } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { searchAllContent } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title: t.searchTitle,
    description: t.searchPlaceholder,
    path: "/search",
    locale,
  });
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const locale = await getServerLocale();
  const t = getText(locale);
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const results = await searchAllContent(q);

  const totalResults =
    results.news.length +
    results.constitution.length +
    results.legal.length +
    results.videos.length;

  return (
    <div className="mx-auto max-w-5xl px-3 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
        {t.searchTitle}
      </h1>

      <form action="/search" method="GET" className="mt-4 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t.searchPlaceholder}
            className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm focus:border-[#0f2544] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="h-11 rounded-lg bg-[#0f2544] px-5 text-sm font-bold text-white hover:bg-[#173660] cursor-pointer"
        >
          {t.searchButton}
        </button>
      </form>

      {q ? (
        <div className="mt-6 space-y-8">
          <p className="text-sm text-slate-600">
            {locale === "te"
              ? `"${q}" కోసం ${totalResults} ఫలితాలు లభించాయి`
              : `Found ${totalResults} results for "${q}"`}
          </p>

          {results.news.length > 0 ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-[#0f2544]">
                {t.latestNews} ({results.news.length})
              </h2>
              <div className="space-y-3">
                {results.news.map(
                  (item: {
                    _id: string;
                    slug: string;
                    title: { te: string; en: string };
                    summary?: { te: string; en: string };
                  }) => (
                    <Link
                      key={item._id}
                      href={`/article/${item.slug}`}
                      className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-[#0f2544]"
                    >
                      <h3 className="font-bold text-slate-900 te-prose">
                        {pickLocalized(item.title, locale)}
                      </h3>
                      {pickLocalized(item.summary, locale) ? (
                        <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                          {pickLocalized(item.summary, locale)}
                        </p>
                      ) : null}
                    </Link>
                  )
                )}
              </div>
            </section>
          ) : null}

          {results.constitution.length > 0 ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-[#0f2544]">
                {t.constitution} ({results.constitution.length})
              </h2>
              <div className="space-y-3">
                {results.constitution.map(
                  (art: {
                    _id: string;
                    slug: string;
                    articleNumber: string;
                    title: { te: string; en: string };
                  }) => (
                    <Link
                      key={art._id}
                      href={`/constitution/articles/${art.slug}`}
                      className="block rounded-xl border border-amber-200 bg-white p-4 hover:border-amber-500"
                    >
                      <span className="text-xs font-black text-amber-800">
                        Article {art.articleNumber}
                      </span>
                      <h3 className="font-bold text-slate-900 te-prose">
                        {pickLocalized(art.title, locale)}
                      </h3>
                    </Link>
                  )
                )}
              </div>
            </section>
          ) : null}

          {results.legal.length > 0 ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-[#0f2544]">
                {t.legalAwareness} ({results.legal.length})
              </h2>
              <div className="space-y-3">
                {results.legal.map(
                  (la: {
                    _id: string;
                    slug: string;
                    title: { te: string; en: string };
                  }) => (
                    <Link
                      key={la._id}
                      href={`/legal-awareness/article/${la.slug}`}
                      className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-[#0f2544]"
                    >
                      <h3 className="font-bold text-slate-900 te-prose">
                        {pickLocalized(la.title, locale)}
                      </h3>
                    </Link>
                  )
                )}
              </div>
            </section>
          ) : null}

          {results.videos.length > 0 ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-[#0f2544]">
                {t.videos} ({results.videos.length})
              </h2>
              <div className="space-y-3">
                {results.videos.map(
                  (v: {
                    _id: string;
                    slug: string;
                    title: { te: string; en: string };
                  }) => (
                    <Link
                      key={v._id}
                      href={`/videos/${v.slug}`}
                      className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-[#b91c1c]"
                    >
                      <h3 className="font-bold text-slate-900 te-prose">
                        {pickLocalized(v.title, locale)}
                      </h3>
                    </Link>
                  )
                )}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
