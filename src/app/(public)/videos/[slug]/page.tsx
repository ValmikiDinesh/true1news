import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerLocale } from "@/lib/i18n/locale";
import { getText, pickLocalized } from "@/lib/i18n/dictionaries";
import { getVideoBySlug } from "@/lib/db/public-queries";
import { buildPageMetadata, buildVideoObjectJsonLd } from "@/lib/seo/metadata";
import { YouTubeEmbed } from "@/components/video/YouTubeEmbed";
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
  const video = (await getVideoBySlug(slug)) as {
    title: { te: string; en: string };
    description?: { te: string; en: string };
    thumbnailUrl?: string;
  } | null;
  if (!video) return {};
  const title = pickLocalized(video.title, locale);
  return buildPageMetadata({
    title,
    description: pickLocalized(video.description, locale) || title,
    path: `/videos/${slug}`,
    image: video.thumbnailUrl,
    locale,
  });
}

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getServerLocale();
  const t = getText(locale);
  const video = (await getVideoBySlug(slug)) as {
    slug: string;
    youtubeVideoId: string;
    youtubeUrl: string;
    title: { te: string; en: string };
    description?: { te: string; en: string };
    categorySlug: string;
    thumbnailUrl: string;
    isShort?: boolean;
    publishedAt: string;
  } | null;

  if (!video) notFound();

  const title = pickLocalized(video.title, locale);
  const desc = pickLocalized(video.description, locale);
  const videoJsonLd = buildVideoObjectJsonLd({
    name: title,
    description: desc || title,
    thumbnailUrl: video.thumbnailUrl,
    uploadDate: video.publishedAt,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeVideoId}`,
    contentUrl: video.youtubeUrl,
  });

  return (
    <div className="mx-auto max-w-5xl px-3 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />
      <nav className="mb-4 text-xs text-slate-500">
        <Link href="/" className="hover:underline">
          {t.home}
        </Link>{" "}
        /{" "}
        <Link href="/videos" className="hover:underline">
          {t.videos}
        </Link>
      </nav>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-8">
        <YouTubeEmbed
          videoId={video.youtubeVideoId}
          title={title}
          isShort={Boolean(video.isShort)}
        />

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Badge variant="crimson">{video.categorySlug}</Badge>
          <span className="text-xs text-slate-500">
            {formatDateTime(video.publishedAt, locale)}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl te-prose">
          {title}
        </h1>

        {desc ? (
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-700 te-prose">
            {desc}
          </p>
        ) : null}
      </div>
    </div>
  );
}
