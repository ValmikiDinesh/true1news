import Link from "next/link";
import Image from "next/image";
import { PlayCircle, Video as VideoIcon } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getPublishedVideos } from "@/lib/db/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { Badge } from "@/components/ui/badge";
import { VIDEO_CATEGORIES_SEED } from "@/types";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getServerLocale();
  const t = getText(locale);
  return buildPageMetadata({
    title: t.videos,
    description:
      "TRUE1NEWS video bulletins, legal explainers, interviews, and Constitution of India educational videos.",
    path: "/videos",
    locale,
  });
}

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const locale = await getServerLocale();
  const t = getText(locale);
  const sp = await searchParams;
  const activeCat = sp.category || "all";

  const data = await getPublishedVideos(activeCat);
  const featured = data.featured as Array<{
    _id: string;
    slug: string;
    title: { te: string; en: string };
    thumbnailUrl: string;
    categorySlug: string;
    publishedAt: string;
  }>;
  const videos = data.videos as Array<{
    _id: string;
    slug: string;
    title: { te: string; en: string };
    description?: { te: string; en: string };
    thumbnailUrl: string;
    categorySlug: string;
    playlistName?: string;
    publishedAt: string;
  }>;

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6">
      <div className="mb-6 border-b border-slate-200 pb-4">
        <h1 className="inline-flex items-center gap-2.5 text-2xl font-extrabold text-[#0f2544] sm:text-3xl">
          <VideoIcon className="h-7 w-7 text-[#b91c1c]" />
          {t.videos}
        </h1>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/videos"
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
              activeCat === "all"
                ? "bg-[#0f2544] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            }`}
          >
            {t.viewAll}
          </Link>
          {VIDEO_CATEGORIES_SEED.map((vc) => (
            <Link
              key={vc.slug}
              href={`/videos?category=${vc.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                activeCat === vc.slug
                  ? "bg-[#b91c1c] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {locale === "te" ? vc.te : vc.en}
            </Link>
          ))}
        </div>
      </div>

      {activeCat === "all" && featured.length > 0 ? (
        <section className="mb-10">
          <h2 className="mb-4 text-lg font-extrabold text-[#0f2544]">
            {locale === "te" ? "ప్రత్యేక వీడియోలు" : "Featured Videos"}
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {featured.map((v) => (
              <Link
                key={v._id}
                href={`/videos/${v.slug}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs hover:shadow-md"
              >
                <div className="relative aspect-video w-full bg-slate-900">
                  {v.thumbnailUrl ? (
                    <Image
                      src={v.thumbnailUrl}
                      alt={pickLocalized(v.title, locale)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : null}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <PlayCircle className="h-12 w-12 text-white/90 group-hover:scale-110 transition-transform" />
                  </div>
                </div>
                <div className="p-4">
                  <Badge variant="crimson">{v.categorySlug}</Badge>
                  <h3 className="mt-2 font-bold text-slate-900 line-clamp-2 te-prose">
                    {pickLocalized(v.title, locale)}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {videos.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <Link
              key={v._id}
              href={`/videos/${v.slug}`}
              className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs hover:shadow-md"
            >
              <div className="relative aspect-video w-full bg-slate-900">
                {v.thumbnailUrl ? (
                  <Image
                    src={v.thumbnailUrl}
                    alt={pickLocalized(v.title, locale)}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                ) : null}
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <PlayCircle className="h-10 w-10 text-white/90 group-hover:scale-110 transition-transform" />
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-bold text-[#b91c1c]">{v.categorySlug}</span>
                  <span>{formatDate(v.publishedAt, locale)}</span>
                </div>
                <h3 className="mt-1.5 font-bold text-slate-900 line-clamp-2 te-prose">
                  {pickLocalized(v.title, locale)}
                </h3>
                {v.playlistName ? (
                  <p className="mt-1 text-xs text-slate-500">
                    Playlist: {v.playlistName}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          {t.noVideosYet}
        </div>
      )}
    </div>
  );
}
