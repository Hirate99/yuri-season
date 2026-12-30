import type { CatalogAnime } from "@/domain";
import { broadcastInstantOnDate, calendarParts, nextBroadcastInstant } from "./timezone";

type AiringWork = Pick<CatalogAnime, "status" | "premiereAt" | "primarySlot">;
type CalendarDate = { year: number; month: number; day: number };

const DAY_MS = 24 * 60 * 60 * 1_000;

/** Null when the premiere has no exact time, so the weekly slot decides instead. */
function timedPremiere(work: AiringWork): Date | null {
  if (!work.premiereAt.includes("T")) return null;

  const date = new Date(work.premiereAt);

  return Number.isNaN(date.valueOf()) ? null : date;
}

function hasEnded(work: AiringWork): boolean {
  return work.status === "finished" || work.status === "paused";
}

/** The first moment the regular weekly slot counts. The premiere may air at its own time. */
function weeklySlotStart(work: AiringWork): number {
  const premiere = timedPremiere(work);
  if (premiere) return premiere.valueOf() + DAY_MS;

  const date = Date.parse(work.premiereAt);

  return Number.isNaN(date) ? Number.NEGATIVE_INFINITY : date - DAY_MS;
}

export function isPremiere(work: AiringWork, instant: Date): boolean {
  return timedPremiere(work)?.valueOf() === instant.valueOf();
}

/** When a work airs on a viewer's calendar date, or null if it does not air that day. */
export function airingOnDate(work: AiringWork, timeZone: string, date: CalendarDate): Date | null {
  if (!work.primarySlot || hasEnded(work)) return null;

  const premiere = timedPremiere(work);

  if (premiere) {
    const day = calendarParts(premiere, timeZone);
    if (day.year === date.year && day.month === date.month && day.day === date.day) return premiere;
  }

  const instant = broadcastInstantOnDate(work.primarySlot, timeZone, date);

  return instant && instant.valueOf() >= weeklySlotStart(work) ? instant : null;
}

/** The next time a work airs after `now`, or null once it has finished. */
export function nextAiring(work: AiringWork, now: Date): Date | null {
  if (!work.primarySlot || hasEnded(work)) return null;

  const premiere = timedPremiere(work);
  if (premiere && premiere > now) return premiere;

  return nextBroadcastInstant(
    work.primarySlot,
    new Date(Math.max(now.valueOf(), weeklySlotStart(work))),
  );
}
