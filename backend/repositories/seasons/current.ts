import type { Season } from "@/domain";
import { calendarParts } from "@/lib/timezone";

const PREVIEW_DAYS = 14;

/** Seasons turn over at midnight in Japan. */
function japaneseDate(date: Date): string {
  const { year, month, day } = calendarParts(date, "Asia/Tokyo");

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function currentSeasonOn<T extends Season>(seasons: T[], now = new Date()): T | null {
  const today = japaneseDate(now);
  const ordered = [...seasons].sort((a, b) => b.startsOn.localeCompare(a.startsOn));

  // Keep the latest available season visible until a newer one begins.
  return ordered.find((season) => season.startsOn <= today) ?? ordered.at(-1) ?? null;
}

/** The following season, once it is close enough to preview. */
export function previewSeasonOn<T extends Season>(seasons: T[], now = new Date()): T | null {
  const today = japaneseDate(now);
  const horizon = japaneseDate(new Date(now.valueOf() + PREVIEW_DAYS * 24 * 60 * 60 * 1_000));

  return (
    [...seasons]
      .sort((a, b) => a.startsOn.localeCompare(b.startsOn))
      .find((season) => season.startsOn > today && season.startsOn <= horizon) ?? null
  );
}
