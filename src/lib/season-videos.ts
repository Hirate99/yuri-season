import type { Season } from "@/domain";

/** Our own overview of a season, published on Bilibili. */
export type SeasonVideo = {
  bvid: string;
  /** The same video by number. Bilibili's phone player needs both to find it. */
  aid: number;
  cid: number;
  title: string;
  durationSeconds: number;
  coverUrl: string;
};

const seasonVideos: Record<string, SeasonVideo> = {
  "2027-winter": {
    bvid: "BV1wS2PzEEqv",
    aid: 117867777364473,
    cid: 44878070741,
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
export function videoPlayerUrl({ aid, bvid, cid }: SeasonVideo, autoplay: boolean): string {
  const query = new URLSearchParams({
    isOutside: "true",
    aid: String(aid),
    bvid,
    cid: String(cid),
    p: "1",
    // The phone player only understands the word, not "1".
    autoplay: String(autoplay),
    danmaku: "0",
  });

  return `https://player.bilibili.com/player.html?${query}`;
}

/** Phones are sent on from the first address to the second, which needs the same permissions. */
const PLAYER_ORIGINS = "https://player.bilibili.com https://www.bilibili.com";

export const videoPlayerPermissions = [
  "autoplay",
  "fullscreen",
  "encrypted-media",
  "picture-in-picture",
]
  .map((feature) => `${feature} ${PLAYER_ORIGINS}`)
  .join("; ");

/** iPhones refuse to start sound for a page, and the player then looks stuck while buffering. */
export function startsOnItsOwn(userAgent: string): boolean {
  return !/iPhone|iPad|iPod/u.test(userAgent);
}

export function videoLength({ durationSeconds }: SeasonVideo): string {
  const seconds = String(durationSeconds % 60).padStart(2, "0");

  return `${Math.floor(durationSeconds / 60)}:${seconds}`;
}
