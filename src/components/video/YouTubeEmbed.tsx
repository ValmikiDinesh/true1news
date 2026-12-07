export function YouTubeEmbed({
  videoId,
  title,
  isShort = false,
}: {
  videoId: string;
  title: string;
  isShort?: boolean;
}) {
  if (!videoId) return null;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-slate-200 bg-black shadow-xs ${
        isShort ? "mx-auto max-w-sm aspect-[9/16]" : "aspect-video"
      }`}
    >
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(
          videoId
        )}?rel=0&modestbranding=1`}
        title={title}
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
