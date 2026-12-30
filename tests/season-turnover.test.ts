import { describe, expect, test } from "bun:test";
import type { Season } from "@/domain";
import { bangumiCoverUrl } from "@/lib/media-url";
import { seasonHasEnded } from "@/lib/season-presentation";
import { previewSeasonOn } from "~/repositories/seasons/current";

const autumn: Season = {
  id: "autumn",
  slug: "2026-autumn",
  label: "2026 秋",
  startsOn: "2026-10-01",
  endsOn: "2026-12-31",
};
const winter: Season = {
  id: "winter",
  slug: "2027-winter",
  label: "2027 冬",
  startsOn: "2027-01-01",
  endsOn: "2027-03-31",
};

describe("season turnover", () => {
  test("previews the next season only in the last two weeks", () => {
    const seasons = [winter, autumn];

    expect(previewSeasonOn(seasons, new Date("2026-12-17T14:59:59Z"))).toBeNull();
    expect(previewSeasonOn(seasons, new Date("2026-12-17T15:00:00Z"))).toBe(winter);
    expect(previewSeasonOn(seasons, new Date("2026-12-31T14:59:59Z"))).toBe(winter);
    expect(previewSeasonOn(seasons, new Date("2026-12-31T15:00:00Z"))).toBeNull();
  });

  test("ends a season after its last day in Japan", () => {
    expect(seasonHasEnded(autumn, new Date("2026-12-31T14:59:59Z"))).toBe(false);
    expect(seasonHasEnded(autumn, new Date("2026-12-31T15:00:00Z"))).toBe(true);
  });

  test("asks Bangumi for a cover of the needed width", () => {
    const resized = "https://lain.bgm.tv/r/400/pic/cover/l/1c/e4/1.jpg";

    expect(bangumiCoverUrl("https://lain.bgm.tv/pic/cover/l/1c/e4/1.jpg", 400)).toBe(resized);
    expect(bangumiCoverUrl("https://lain.bgm.tv/r/800/pic/cover/l/1c/e4/1.jpg", 400)).toBe(resized);
    expect(bangumiCoverUrl("https://example.com/1.jpg", 400)).toBe("https://example.com/1.jpg");
    expect(bangumiCoverUrl(null, 400)).toBeNull();
  });
});
