export interface YouTubeItem {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
}

const API_KEY = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;
const searchCache = new Map<string, YouTubeItem[]>();

export async function searchYouTubeMusic(query: string): Promise<YouTubeItem[]> {
  const trimmed = query.trim();
  if (!trimmed || !API_KEY) return [];

  const cacheKey = trimmed.toLowerCase();
  const cached = searchCache.get(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    videoCategoryId: "10", // Music
    maxResults: "12",
    q: trimmed,
    key: API_KEY,
  });

  const res = await fetch(`https://www.googleapis.com/youtube/v3/search?${params}`);
  if (!res.ok) {
    throw new Error(`YouTube search failed (${res.status})`);
  }

  const data = await res.json();
  const items: YouTubeItem[] = (data.items ?? [])
    .map((entry: any) => ({
      videoId: entry?.id?.videoId ?? "",
      title: entry?.snippet?.title ?? "Untitled",
      channelTitle: entry?.snippet?.channelTitle ?? "Unknown Channel",
      thumbnail:
        entry?.snippet?.thumbnails?.high?.url ??
        entry?.snippet?.thumbnails?.medium?.url ??
        "",
    }))
    .filter((item: YouTubeItem) => Boolean(item.videoId));

  searchCache.set(cacheKey, items);
  return items;
}