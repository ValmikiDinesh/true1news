import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText } from "@/lib/i18n/dictionaries";
import { getCategoryNews } from "@/lib/db/public-queries";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo/metadata";
import { NewsCard, type PublicNewsItem } from "@/components/news/NewsCard";
import { NEWS_CATEGORIES_SEED } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const locale = await getServerLocale();
  const catMeta = NEWS_CATEGORIES_SEED.find((c) => c.slug === category);
  if (!catMeta) return {};
  const label = locale === "te" ? catMeta.te : catMeta.en;
  return buildPageMetadata({
    title: label,
    description: `${label} — TRUE1NEWS`,
    path: `/news/${category}`,
    locale,
  });
}

export default async function NewsCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { category } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const locale = await getServerLocale();
  const t = getText(locale);

  const catMeta = NEWS_CATEGORIES_SEED.find((c) => c.slug === category);
  if (!catMeta) {
    notFound();
  }

  const label = locale === "te" ? catMeta.te : catMeta.en;
  const data = await getCategoryNews({ categorySlug: category, page, limit: 12 });
  const articles = data.articles as PublicNewsItem[];
  const breadcrumb = buildBreadcrumbJsonLd([
    { name: t.home, path: "/" },
    { name: t.latestNews, path: "/news" },
    { name: label, path: `/news/${category}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link href="/news" className="hover:underline">
          {t.latestNews}
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{label}</span>
      </nav>

      <div className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
          {label}
        </h1>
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
              href={`/news/${category}?page=${page - 1}`}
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
              href={`/news/${category}?page=${page + 1}`}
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
