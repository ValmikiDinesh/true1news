import Link from "next/link";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText } from "@/lib/i18n/dictionaries";
import { getCategoryNews } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { NewsCard, type PublicNewsItem } from "@/components/news/NewsCard";
import { NEWS_CATEGORIES_SEED } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title: t.latestNews,
    description: t.footerDescription,
    path: "/news",
    locale,
  });
}

export default async function AllNewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const locale = await getServerLocale();
  const t = getText(locale);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const data = await getCategoryNews({ page, limit: 12 });
  const articles = data.articles as PublicNewsItem[];

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6">
      <div className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
          {t.latestNews}
        </h1>
        <div className="mt-3 flex flex-wrap gap-2">
          {NEWS_CATEGORIES_SEED.map((cat) => (
            <Link
              key={cat.slug}
              href={`/news/${cat.slug}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 hover:border-[#0f2544] hover:text-[#0f2544]"
            >
              {locale === "te" ? cat.te : cat.en}
            </Link>
          ))}
        </div>
      </div>

      {articles.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((item) => (
            <NewsCard key={item._id} article={item} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          {t.noArticlesYet}
        </div>
      )}

      {data.totalPages > 1 ? (
        <div className="mt-8 flex items-center justify-center gap-3">
          {page > 1 ? (
            <Link
              href={`/news?page=${page - 1}`}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-100"
            >
              ← Prev
            </Link>
          ) : null}
          <span className="text-sm font-medium text-slate-600">
            {page} / {data.totalPages}
          </span>
          {page < data.totalPages ? (
            <Link
              href={`/news?page=${page + 1}`}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-100"
            >
              Next →
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
