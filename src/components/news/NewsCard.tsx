import Link from "next/link";
import Image from "next/image";
import { Calendar, Newspaper, PlayCircle } from "lucide-react";
import { pickLocalized } from "@/lib/i18n/dictionaries";
import { formatDate } from "@/lib/utils";
import type { Locale } from "@/types";

export interface PublicNewsItem {
  _id: string;
  slug: string;
  title: { te: string; en: string };
  summary?: { te: string; en: string };
  categorySlug: string;
  categoryName?: { te: string; en: string };
  featuredImage?: { url?: string; altTe?: string; altEn?: string };
  authorName?: { te: string; en: string };
  publishedAt?: string | Date | null;
  isBreaking?: boolean;
  isFeatured?: boolean;
  youtubeVideoId?: string;
}

export function NewsCard({
  article,
  locale,
  compact = false,
}: {
  article: PublicNewsItem;
  locale: Locale;
  compact?: boolean;
}) {
  const headline = pickLocalized(article.title, locale);
  const summary = pickLocalized(article.summary, locale);
  const catLabel = article.categoryName
    ? pickLocalized(article.categoryName, locale)
    : article.categorySlug;

  const thumbnailUrl =
    article.featuredImage?.url ||
    (article.youtubeVideoId
      ? `https://i.ytimg.com/vi/${article.youtubeVideoId}/hqdefault.jpg`
      : "");

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-all hover:border-slate-300 hover:shadow-md">
      <Link
        href={`/article/${article.slug}`}
        className="relative block aspect-video w-full overflow-hidden bg-slate-100"
      >
        {thumbnailUrl ? (
          <Image
            src={thumbnailUrl}
            alt={headline}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
            <Newspaper className="h-10 w-10" />
          </div>
        )}
        {article.isBreaking ? (
          <span className="absolute left-2 top-2 rounded bg-[#b91c1c] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-xs">
            BREAKING
          </span>
        ) : null}
        {article.youtubeVideoId ? (
          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded bg-black/80 px-2 py-0.5 text-[10px] font-bold text-white">
            <PlayCircle className="h-3.5 w-3.5 text-red-400" />
            VIDEO
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
          <Link
            href={`/news/${article.categorySlug}`}
            className="font-extrabold uppercase tracking-wide text-[#b91c1c] hover:underline"
          >
            {catLabel}
          </Link>
          {article.publishedAt ? (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Calendar className="h-3 w-3" />
              {formatDate(article.publishedAt, locale)}
            </span>
          ) : null}
        </div>

        <h3
          className={`font-bold leading-snug text-slate-900 group-hover:text-[#0f2544] te-prose ${
            compact ? "text-[15px] line-clamp-2" : "text-base sm:text-lg line-clamp-3"
          }`}
        >
          <Link href={`/article/${article.slug}`}>{headline}</Link>
        </h3>

        {!compact && summary ? (
          <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm text-slate-600 te-prose">
            {summary}
          </p>
        ) : null}
      </div>
    </article>
  );
}
