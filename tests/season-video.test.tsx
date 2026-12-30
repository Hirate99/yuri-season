import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SeasonVideoPanel } from "@/components/season-video-panel";
import { homeSeasonVideo, seasonVideo, videoLength, videoPlayerUrl } from "@/lib/season-videos";

const winter = { slug: "2027-winter", label: "2027 冬", startsOn: "2027-01-01" };

describe("season overview video", () => {
  test("stays on the homepage until the season is a month old", () => {
    const shownAt = (now: string) => homeSeasonVideo(winter, new Date(now)) !== null;

    expect(shownAt("2026-12-30T00:00:00Z")).toBe(true);
    expect(shownAt("2027-01-30T14:59:59Z")).toBe(true);
    expect(shownAt("2027-01-30T15:00:00Z")).toBe(false);
    expect(seasonVideo(winter)).not.toBeNull();
    expect(seasonVideo({ slug: "2026-autumn" })).toBeNull();
  });

  test("does not load the player before it is asked to", () => {
    const video = seasonVideo(winter)!;
    const html = renderToStaticMarkup(<SeasonVideoPanel video={video} />);

    expect(html).toContain(`aria-label="播放：${video.title}"`);
    expect(html).toContain('href="https://www.bilibili.com/video/BV1wS2PzEEqv/"');
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("player.bilibili.com");
  });

  test("addresses the official player and formats the length", () => {
    const video = seasonVideo(winter)!;
    const url = new URL(videoPlayerUrl(video));

    expect(url.origin).toBe("https://player.bilibili.com");
    expect(url.searchParams.get("bvid")).toBe("BV1wS2PzEEqv");
    expect(videoLength(video)).toBe("5:19");
    expect(videoLength({ ...video, durationSeconds: 60 })).toBe("1:00");
  });
});
