import type { FeedItem } from "@/domain";
import { calendarParts, weekdayInTimeZone } from "./timezone";

export type FeedDay = {
  /** Stays the same while later pages add items to the end of the day. */
  key: string;
  year: number;
  month: number;
  day: number;
  weekday: number;
  items: FeedItem[];
};

/** Splits a feed into runs of items published on the same date in `timeZone`. */
export function groupFeedByDay(items: FeedItem[], timeZone: string): FeedDay[] {
  const days: FeedDay[] = [];

  for (const item of items) {
    const published = new Date(item.publishedAt);
    const { year, month, day } = calendarParts(published, timeZone);
    const current = days.at(-1);

    if (current?.year === year && current.month === month && current.day === day) {
      current.items.push(item);
    } else {
      const weekday = weekdayInTimeZone(timeZone, published);
      days.push({ key: item.id, year, month, day, weekday, items: [item] });
    }
  }

  return days;
}

/** "今天" or "昨天" for the two latest dates. */
export function relativeDay(
  { year, month, day }: Pick<FeedDay, "year" | "month" | "day">,
  timeZone: string,
  now: Date,
): string | null {
  const today = calendarParts(now, timeZone);
  const age =
    (Date.UTC(today.year, today.month - 1, today.day) - Date.UTC(year, month - 1, day)) /
    86_400_000;

  return age === 0 ? "今天" : age === 1 ? "昨天" : null;
}
