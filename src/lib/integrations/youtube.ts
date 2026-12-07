const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export interface ParsedYouTubeUrl {
  valid: boolean;
  videoId: string | null;
  isShort: boolean;
  canonicalUrl: string | null;
  embedUrl: string | null;
  thumbnailUrl: string | null;
  error?: string;
}

export function parseYouTubeUrl(input: string): ParsedYouTubeUrl {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      valid: false,
      videoId: null,
      isShort: false,
      canonicalUrl: null,
      embedUrl: null,
      thumbnailUrl: null,
      error: "YouTube URL is required",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      videoId: null,
      isShort: false,
      canonicalUrl: null,
      embedUrl: null,
      thumbnailUrl: null,
      error: "Invalid URL format",
    };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let videoId: string | null = null;
  let isShort = false;

  if (hostname === "youtu.be") {
    const seg = parsed.pathname.split("/").filter(Boolean)[0];
    if (seg) videoId = seg;
  } else if (
    hostname === "youtube.com" ||
    hostname === "m.youtube.com" ||
    hostname === "youtube-nocookie.com"
  ) {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v");
    } else if (segments[0] === "embed" && segments[1]) {
      videoId = segments[1];
    } else if (segments[0] === "shorts" && segments[1]) {
      videoId = segments[1];
      isShort = true;
    }
  } else {
    return {
      valid: false,
      videoId: null,
      isShort: false,
      canonicalUrl: null,
      embedUrl: null,
      thumbnailUrl: null,
      error:
        "Unsupported domain. Use youtube.com/watch?v=, youtu.be/, youtube.com/embed/, or youtube.com/shorts/",
    };
  }

  if (!videoId || !YOUTUBE_ID_REGEX.test(videoId)) {
    return {
      valid: false,
      videoId: null,
      isShort: false,
      canonicalUrl: null,
      embedUrl: null,
      thumbnailUrl: null,
      error: "Could not extract a valid 11-character YouTube video ID",
    };
  }

  return {
    valid: true,
    videoId,
    isShort,
    canonicalUrl: isShort
      ? `https://www.youtube.com/shorts/${videoId}`
      : `https://www.youtube.com/watch?v=${videoId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
    thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  };
}

export function isYouTubeApiConfigured(): boolean {
  return Boolean(process.env.YOUTUBE_API_KEY?.trim());
}

export interface YouTubeSyncedItem {
  videoId: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  youtubeUrl: string;
}

export async function fetchYouTubeChannelUploads(
  channelId: string,
  maxResults = 15
): Promise<{
  configured: boolean;
  items: YouTubeSyncedItem[];
  uploadsPlaylistId?: string;
  error?: string;
}> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) {
    return {
      configured: false,
      items: [],
      error:
        "YOUTUBE_API_KEY is not configured. Manual video addition remains available.",
    };
  }

  try {
    const channelRes = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=contentDetails,snippet&id=${encodeURIComponent(
        channelId
      )}&key=${encodeURIComponent(apiKey)}`,
      { cache: "no-store" }
    );

    if (!channelRes.ok) {
      return {
        configured: true,
        items: [],
        error: `YouTube API returned status ${channelRes.status}`,
      };
    }

    const channelData = (await channelRes.json()) as {
      items?: Array<{
        contentDetails?: { relatedPlaylists?: { uploads?: string } };
      }>;
    };

    const uploadsPlaylistId =
      channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsPlaylistId) {
      return {
        configured: true,
        items: [],
        error: "Could not resolve uploads playlist for the specified channel ID",
      };
    }

    const playlistRes = await fetch(
      `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(
        uploadsPlaylistId
      )}&maxResults=${Math.min(maxResults, 50)}&key=${encodeURIComponent(apiKey)}`,
      { cache: "no-store" }
    );

    if (!playlistRes.ok) {
      return {
        configured: true,
        items: [],
        uploadsPlaylistId,
        error: `YouTube playlistItems API returned status ${playlistRes.status}`,
      };
    }

    const playlistData = (await playlistRes.json()) as {
      items?: Array<{
        snippet?: {
          title?: string;
          description?: string;
          publishedAt?: string;
          thumbnails?: {
            maxres?: { url?: string };
            high?: { url?: string };
            medium?: { url?: string };
          };
          resourceId?: { videoId?: string };
        };
      }>;
    };

    const items: YouTubeSyncedItem[] = [];
    for (const entry of playlistData.items || []) {
      const vid = entry.snippet?.resourceId?.videoId;
      if (!vid || !YOUTUBE_ID_REGEX.test(vid)) continue;
      const thumb =
        entry.snippet?.thumbnails?.high?.url ||
        entry.snippet?.thumbnails?.medium?.url ||
        `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
      items.push({
        videoId: vid,
        title: entry.snippet?.title || "Untitled Video",
        description: entry.snippet?.description || "",
        thumbnailUrl: thumb,
        publishedAt: entry.snippet?.publishedAt || new Date().toISOString(),
        youtubeUrl: `https://www.youtube.com/watch?v=${vid}`,
      });
    }

    return { configured: true, items, uploadsPlaylistId };
  } catch (err) {
    return {
      configured: true,
      items: [],
      error: err instanceof Error ? err.message : "YouTube synchronization failed",
    };
  }
}
