import { describe, expect, test } from "bun:test";
import type { CatalogAnime } from "@/domain";
import { airingOnDate, isPremiere, nextAiring } from "@/lib/airing";

const work: Pick<CatalogAnime, "status" | "premiereAt" | "primarySlot"> = {
  status: "airing",
  premiereAt: "2027-01-03T16:05:00.000Z",
  primarySlot: {
    id: "slot",
    label: "BS11",
    weekday: 1,
    localTime: "01:05",
    timezone: "Asia/Tokyo",
    platformUrl: null,
    isPrimary: true,
  },
};

const monday = { year: 2027, month: 1, day: 4 };

describe("airing dates", () => {
  test("starts at the premiere and continues in the weekly slot", () => {
    const premiere = airingOnDate(work, "Asia/Tokyo", monday);

    expect(premiere?.toISOString()).toBe("2027-01-03T16:05:00.000Z");
    expect(isPremiere(work, premiere!)).toBe(true);
    expect(airingOnDate(work, "Asia/Tokyo", { year: 2026, month: 12, day: 28 })).toBeNull();
    expect(airingOnDate(work, "Asia/Tokyo", { year: 2027, month: 1, day: 11 })?.toISOString()).toBe(
      "2027-01-10T16:05:00.000Z",
    );
  });

  test("uses the viewer's own calendar date", () => {
    expect(airingOnDate(work, "America/Los_Angeles", monday)).toBeNull();
    expect(
      airingOnDate(work, "America/Los_Angeles", { year: 2027, month: 1, day: 3 }),
    ).not.toBeNull();
  });

  test("never schedules finished or paused works", () => {
    for (const status of ["finished", "paused"] as const) {
      expect(airingOnDate({ ...work, status }, "Asia/Tokyo", monday)).toBeNull();
      expect(nextAiring({ ...work, status }, new Date("2026-12-30T00:00:00Z"))).toBeNull();
    }
  });

  test("finds the premiere first, then the following week", () => {
    expect(nextAiring(work, new Date("2026-12-30T00:00:00Z"))?.toISOString()).toBe(
      "2027-01-03T16:05:00.000Z",
    );
    expect(nextAiring(work, new Date("2027-01-04T00:00:00Z"))?.toISOString()).toBe(
      "2027-01-10T16:05:00.000Z",
    );
  });
});
