import { describe, expect, test } from "bun:test";
import type { CalendarEvent } from "@/domain";
import { groupEventsByMonth } from "@/lib/event-agenda";
import { groupEventSessions } from "@/lib/event-groups";
import { eventSchedule } from "@/lib/event-schedule";

function event(id: string, startsAt: string | null, endsAt: string | null = null): CalendarEvent {
  return {
    id,
    animeId: "anime",
    animeSlug: "work",
    animeTitle: "作品",
    characterId: null,
    characterName: null,
    characterPortraitUrl: null,
    characterPortraitSourceUrl: null,
    eventType: "event",
    title: id,
    startsAt,
    endsAt,
    timezone: "Asia/Tokyo",
    recurrenceRule: null,
    sourceUrl: null,
    verified: true,
    status: "scheduled",
  };
}

describe("event agenda", () => {
  test("files events under the month and day of their own time zone", () => {
    const months = groupEventsByMonth(
      groupEventSessions([
        event("a", "2026-12-31T14:00:00Z"),
        event("b", "2026-12-31T15:30:00Z"),
        event("c", "2027-01-01"),
        event("d", null),
      ]),
      new Date("2026-12-30T00:00:00Z"),
    );

    expect(
      months.map(({ year, month, days }) => [
        year,
        month,
        days.map(({ day, weekday, groups }) => [day, weekday, groups.map((g) => g.event.id)]),
      ]),
    ).toEqual([
      [2026, 12, [[31, 4, ["a"]]]],
      [2027, 1, [[1, 5, ["b", "c"]]]],
      [0, null, [[0, expect.anything(), ["d"]]]],
    ]);
  });

  test("puts a yearly birthday in the current year", () => {
    const birthday = { ...event("a", "2000-09-06"), eventType: "birthday" as const };
    const [month] = groupEventsByMonth(
      groupEventSessions([birthday]),
      new Date("2026-08-01T00:00:00Z"),
    );

    expect(month).toMatchObject({ year: 2026, month: 9, days: [{ day: 6, weekday: 0 }] });
  });
});

describe("event schedule", () => {
  test("shows the viewer's time, with its date only when that differs", () => {
    const late = event("a", "2027-01-08T00:30:00+09:00");

    expect(eventSchedule(late, "Asia/Shanghai")).toEqual({
      date: "1月8日",
      spansDays: false,
      time: "00:30 JST",
      localTime: "1月7日 23:30 GMT+8",
    });
    expect(eventSchedule(late, "Asia/Tokyo").localTime).toBeNull();
    expect(eventSchedule(late, null).localTime).toBeNull();
  });

  test("keeps a show that ends after midnight on one date", () => {
    const show = event("a", "2026-10-02T23:00:00+09:00", "2026-10-03T01:00:00+09:00");

    expect(eventSchedule(show, "Asia/Shanghai")).toMatchObject({
      date: "10月2日",
      spansDays: false,
      time: "23:00 — 10月3日 01:00 JST",
      localTime: "22:00 — 10月3日 00:00 GMT+8",
    });
  });

  test("writes long events as dates, with the hours of opening and closing", () => {
    expect(
      eventSchedule(event("a", "2026-12-27T11:00:00+09:00", "2027-01-07"), "Asia/Shanghai"),
    ).toEqual({
      date: "12月27日 — 1月7日",
      spansDays: true,
      time: "11:00 开始 JST",
      localTime: null,
    });
    expect(eventSchedule(event("a", "2027-01-08", "2027-01-13"), null)).toMatchObject({
      date: "1月8日 — 1月13日",
      time: null,
    });
  });

  test("leaves out times that are not known", () => {
    expect(eventSchedule(event("a", "2027-01-27"), "Asia/Shanghai")).toMatchObject({
      date: "1月27日",
      time: null,
      localTime: null,
    });
    expect(eventSchedule(event("a", null), "Asia/Shanghai").date).toBe("时间待定");
  });
});
