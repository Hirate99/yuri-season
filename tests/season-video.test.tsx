import { describe, expect, test } from "bun:test";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { SeasonVideoFeature } from "@/components/season-video-feature";
import type { CatalogAnime } from "@/domain";
import {
  homeSeasonVideo,
  seasonVideo,
  startsOnItsOwn,
  videoLength,
  videoPlayerPermissions,
  videoPlayerUrl,
} from "@/lib/season-videos";

const winter = { slug: "2027-winter", label: "2027 冬", startsOn: "2027-01-01" };

function work(slug: string, premiereAt: string) {
  return {
    id: slug,
    slug,
    titleZh: slug,
    synopsis: `About ${slug}`,
    coverUrl: null,
    premiereAt,
  } as CatalogAnime;
}

async function renderFeature(anime: CatalogAnime[], now: string) {
  const router = createRouter({
    routeTree: createRootRoute({
      component: () => (
        <SeasonVideoFeature
          video={seasonVideo(winter)!}
          season={winter}
          anime={anime}
          viewerTimeZone="Asia/Tokyo"
          now={new Date(now)}
        />
      ),
    }),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();

  return renderToStaticMarkup(<RouterProvider router={router} />);
}

describe("season overview video", () => {
  test("stays on the homepage until the season is a month old", () => {
    const shownAt = (now: string) => homeSeasonVideo(winter, new Date(now)) !== null;

    expect(shownAt("2026-12-30T00:00:00Z")).toBe(true);
    expect(shownAt("2027-01-30T14:59:59Z")).toBe(true);
    expect(shownAt("2027-01-30T15:00:00Z")).toBe(false);
    expect(seasonVideo(winter)).not.toBeNull();
    expect(seasonVideo({ slug: "2026-autumn" })).toBeNull();
  });

  test("does not load the player before it is asked to", async () => {
    const html = await renderFeature([], "2026-12-30T00:00:00Z");

    expect(html).toContain('aria-label="播放：2027 冬季新番前瞻"');
    expect(html).toContain('href="https://www.bilibili.com/video/BV1wS2PzEEqv/"');
    expect(html).not.toContain("<iframe");
    expect(html).not.toContain("player.bilibili.com");
  });

  test("lists the premieres in order and marks those that have aired", async () => {
    const html = await renderFeature(
      [work("later", "2027-01-09T15:30:00Z"), work("first", "2027-01-04T14:00:00Z")],
      "2027-01-05T00:00:00Z",
    );

    expect(html.indexOf("first")).toBeLessThan(html.indexOf("later"));
    expect(html).toMatch(/1月4日.*已开播.*1月10日.*周日/su);
    expect(html.match(/已开播/gu)).toHaveLength(1);
    expect(html).toContain("About first");
  });

  test("addresses the official player and formats the length", () => {
    const video = seasonVideo(winter)!;
    const url = new URL(videoPlayerUrl(video, true));

    expect(url.origin).toBe("https://player.bilibili.com");
    expect(url.searchParams.get("bvid")).toBe("BV1wS2PzEEqv");
    expect(videoLength(video)).toBe("5:19");
    expect(videoLength({ ...video, durationSeconds: 60 })).toBe("1:00");
  });

  test("gives the phone player what it needs to find and start the video", () => {
    const query = new URL(videoPlayerUrl(seasonVideo(winter)!, true)).searchParams;

    expect(query.get("aid")).toBe("117867777364473");
    expect(query.get("cid")).toBe("44878070741");
    expect(query.get("autoplay")).toBe("true");
    // Phones are redirected there, and permissions do not follow by themselves.
    for (const feature of ["autoplay", "fullscreen"]) {
      expect(videoPlayerPermissions).toMatch(
        new RegExp(`${feature} [^;]*https://www\\.bilibili\\.com`, "u"),
      );
    }
  });

  test("leaves the start to the viewer on an iPhone", () => {
    expect(startsOnItsOwn("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)")).toBe(false);
    expect(startsOnItsOwn("Mozilla/5.0 (Linux; Android 14; Pixel 8)")).toBe(true);
    expect(startsOnItsOwn("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe(true);
  });
});
