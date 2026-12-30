import type { Season } from "@/domain";

/** Our own overview of a season, published on Bilibili. */
export type SeasonVideo = {
  bvid: string;
  title: string;
  durationSeconds: number;
  coverUrl: string;
};

const seasonVideos: Record<string, SeasonVideo> = {
  "2027-winter": {
    bvid: "BV1wS2PzEEqv",
    title: "2027 冬季新番前瞻",
    durationSeconds: 319,
    coverUrl:
      "https://i2.hdslb.com/bfs/archive/c9cb65f80de8b42509b861a43acf604f646057e7.jpg@960w_540h_1c.webp",
  },
};

export function seasonVideo(season: Pick<Season, "slug">): SeasonVideo | null {
  return seasonVideos[season.slug] ?? null;
}

const HOME_DAYS = 30;

/** The homepage drops the overview once the season is well under way. */
export function homeSeasonVideo(
  season: Pick<Season, "slug" | "startsOn">,
  now: Date,
): SeasonVideo | null {
  const start = Date.parse(`${season.startsOn}T00:00:00+09:00`);

  return now.valueOf() < start + HOME_DAYS * 86_400_000 ? seasonVideo(season) : null;
}

export function videoPageUrl({ bvid }: SeasonVideo): string {
  return `https://www.bilibili.com/video/${bvid}/`;
}

/** Bilibili's own player for other sites. */
export function videoPlayerUrl({ bvid }: SeasonVideo): string {
  const query = new URLSearchParams({
    isOutside: "true",
    bvid,
    p: "1",
    autoplay: "1",
    danmaku: "0",
  });

  return `https://player.bilibili.com/player.html?${query}`;
}

export function videoLength({ durationSeconds }: SeasonVideo): string {
  const seconds = String(durationSeconds % 60).padStart(2, "0");

  return `${Math.floor(durationSeconds / 60)}:${seconds}`;
}
