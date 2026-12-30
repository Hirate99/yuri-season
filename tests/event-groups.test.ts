import { describe, expect, test } from "bun:test";
import type { CalendarEvent } from "@/domain";
import { matchesEventFilter } from "@/features/calendar/event-filter";
import { groupEventSessions, sessionNote } from "@/lib/event-groups";

function event(
  title: string,
  startsAt: string,
  options: Partial<CalendarEvent> = {},
): CalendarEvent {
  return {
    id: `${title}:${startsAt}`,
    animeId: "anime",
    animeSlug: "anime",
    animeTitle: "作品",
    characterId: null,
    characterName: null,
    characterPortraitUrl: null,
    characterPortraitSourceUrl: null,
    eventType: "event",
    title,
    startsAt,
    endsAt: null,
    timezone: "Asia/Tokyo",
    recurrenceRule: null,
    sourceUrl: null,
    verified: true,
    status: "scheduled",
    ...options,
  };
}

describe("event sessions", () => {
  test("merges the stops of one event under their shared title and full period", () => {
    const [group, ...others] = groupEventSessions([
      event("快闪店（梅田站）", "2026-12-25", { endsAt: "2027-01-17" }),
      event("快闪店（仙台站）", "2027-01-26", { endsAt: "2027-02-14" }),
    ]);

    expect(others).toHaveLength(0);
    expect(group?.event).toMatchObject({
      title: "快闪店",
      startsAt: "2026-12-25",
      endsAt: "2027-02-14",
    });
    expect(group?.sessions.map(sessionNote)).toEqual(["梅田站", "仙台站"]);
  });

  test("does not count an all-day overview as a session", () => {
    const [group] = groupEventSessions([
      event("舞台剧", "2027-01-08", { endsAt: "2027-01-13" }),
      event("舞台剧 第1场", "2027-01-08T19:00:00+09:00"),
      event("舞台剧 第2场", "2027-01-09T13:00:00+09:00"),
    ]);

    expect(group?.event).toMatchObject({ startsAt: "2027-01-08", endsAt: "2027-01-13" });
    expect(group?.sessions).toHaveLength(2);
  });

  test("keeps other works, other types and single events apart", () => {
    const single = event("见面会（东京）", "2027-01-08");
    const groups = groupEventSessions([
      single,
      event("见面会（东京）", "2027-01-09", { animeId: "other" }),
      event("见面会（东京）", "2027-01-10", { eventType: "stream" }),
    ]);

    expect(groups).toHaveLength(3);
    expect(groups[0]?.event).toBe(single);
  });

  test("filters by the kind of event", () => {
    const release = event("Blu-ray", "2027-01-27", { eventType: "release" });

    expect(matchesEventFilter(release, "all")).toBe(true);
    expect(matchesEventFilter(release, "release")).toBe(true);
    expect(matchesEventFilter(release, "event")).toBe(false);
  });
});
