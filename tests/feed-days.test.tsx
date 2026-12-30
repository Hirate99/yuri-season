import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { FeedItem } from "@/domain";
import { FeedDay } from "@/features/feed/feed-day";
import { groupFeedByDay, relativeDay } from "@/lib/feed-days";
import { titleWithinWork } from "@/lib/work-title";

function item(id: string, publishedAt: string, options: Partial<FeedItem> = {}): FeedItem {
  return {
    id,
    animeId: "anime",
    animeSlug: "work",
    animeTitle: "作品",
    animeCoverUrl: null,
    personId: null,
    personName: null,
    characterId: null,
    characterName: null,
    contentClass: "official_news",
    sourceIdentity: "official",
    title: `《作品》消息${id}`,
    summary: "摘要",
    url: `https://example.com/${id}`,
    sourceName: "官网",
    sourceAccount: null,
    importance: 1,
    publishedAt,
    safetyRating: "safe",
    spoilerLevel: "none",
    autoPublished: false,
    pinned: false,
    media: null,
    ...options,
  };
}

const items = [
  item("a", "2026-12-29T16:30:00.000Z"),
  item("b", "2026-12-29T15:30:00.000Z"),
  item("c", "2026-12-28T04:00:00.000Z"),
];

describe("feed timeline", () => {
  test("groups by the viewer's date and keeps the order of the feed", () => {
    const summary = (timeZone: string) =>
      groupFeedByDay(items, timeZone).map((day) => [day.day, day.items.map(({ id }) => id)]);

    expect(summary("Asia/Tokyo")).toEqual([
      [30, ["a", "b"]],
      [28, ["c"]],
    ]);
    expect(summary("Asia/Shanghai")).toEqual([
      [30, ["a"]],
      [29, ["b"]],
      [28, ["c"]],
    ]);
  });

  test("keeps a day's key when more of it loads", () => {
    const [before] = groupFeedByDay(items.slice(0, 1), "Asia/Tokyo");
    const [after] = groupFeedByDay(items, "Asia/Tokyo");

    expect(after?.key).toBe(before!.key);
  });

  test("names the two latest dates, across a new year", () => {
    const now = new Date("2026-12-31T15:30:00Z");

    expect(relativeDay({ year: 2027, month: 1, day: 1 }, "Asia/Tokyo", now)).toBe("今天");
    expect(relativeDay({ year: 2026, month: 12, day: 31 }, "Asia/Tokyo", now)).toBe("昨天");
    expect(relativeDay({ year: 2026, month: 12, day: 30 }, "Asia/Tokyo", now)).toBeNull();
  });

  test("shows the work once and links to it", async () => {
    const [day] = groupFeedByDay(items, "Asia/Tokyo");
    const router = createRouter({
      history: createMemoryHistory({ initialEntries: ["/"] }),
      routeTree: createRootRoute({
        component: () => (
          <FeedDay day={day!} timeZone="Asia/Tokyo" now={new Date("2026-12-30T00:00:00Z")} />
        ),
      }),
    });
    await router.load();
    const html = renderToStaticMarkup(<RouterProvider router={router} />);

    expect(html).toContain("12月 · 周三");
    expect(html).toContain("今天");
    expect(html).toContain(">01:30</time>");
    expect(html).toContain('href="/anime/work"');
    expect(html).toContain(">消息a</a>");
    expect(html).toContain('aria-label="查看详情：《作品》消息a"');
  });
});

describe("headlines beside a named work", () => {
  test("drop the work unless the rest depends on it", () => {
    expect(titleWithinWork("《作品》公开预告", "作品")).toBe("公开预告");
    expect(titleWithinWork("《作品》的预告公开", "作品")).toBe("《作品》的预告公开");
    expect(titleWithinWork("《作品》《另一部》登上杂志", "作品")).toBe(
      "《作品》《另一部》登上杂志",
    );
    expect(titleWithinWork("《作品 第二季》公开预告", "作品")).toBe("《作品 第二季》公开预告");
    expect(titleWithinWork("《作品》", "作品")).toBe("《作品》");
    expect(titleWithinWork("《作品》×《另一部》联动", "作品")).toBe("《作品》×《另一部》联动");
    expect(titleWithinWork("《作品》公开预告", "作品 〜副标题〜")).toBe("公开预告");
    expect(titleWithinWork("公开预告", null)).toBe("公开预告");
  });
});
