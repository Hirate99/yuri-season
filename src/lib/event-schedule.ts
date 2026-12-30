import type { CalendarEvent } from "@/domain";
import { clockTime, shortDate } from "./format";
import { timeZoneLabel } from "./timezone";

const DAY = 86_400_000;

type EventPeriod = Pick<CalendarEvent, "eventType" | "startsAt" | "endsAt" | "timezone">;

export type EventSchedule = {
  /** "1月8日" or "1月8日 — 1月13日", in the event's own time zone. */
  date: string;
  /** Whether `date` covers more than one day. */
  spansDays: boolean;
  time: string | null;
  /** The same time for the viewer, when their clock differs. */
  localTime: string | null;
};

function isTimed(value: string | null): value is string {
  return value !== null && !/^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** Clock times in `timeZone`, with the date only where it is not the one already shown. */
function clockRange(startsAt: string, endsAt: string | null, timeZone: string, shownDate: string) {
  let date = shownDate;

  const moments = [startsAt, endsAt].filter(isTimed).map((value) => {
    const nextDate = shortDate(value, timeZone);
    const prefix = nextDate === date ? "" : `${nextDate} `;
    date = nextDate;

    return prefix + clockTime(value, timeZone);
  });

  return `${[...new Set(moments)].join(" — ")} ${timeZoneLabel(timeZone, new Date(startsAt))}`;
}

export function eventSchedule(event: EventPeriod, viewerTimeZone: string | null): EventSchedule {
  const { startsAt, endsAt, timezone } = event;
  if (!startsAt) return { date: "时间待定", spansDays: false, time: null, localTime: null };

  const startDate = shortDate(startsAt, timezone);
  if (event.eventType === "birthday")
    return { date: startDate, spansDays: false, time: null, localTime: null };

  const endDate = endsAt ? shortDate(endsAt, timezone) : startDate;
  // A show that runs past midnight still belongs to the evening on which it begins.
  const overnight =
    isTimed(startsAt) && isTimed(endsAt) && Date.parse(endsAt) - Date.parse(startsAt) < DAY;

  if (startDate !== endDate && !overnight) {
    const times = [
      isTimed(startsAt) && `${clockTime(startsAt, timezone)} 开始`,
      isTimed(endsAt) && `${clockTime(endsAt, timezone)} 结束`,
    ].filter(Boolean);

    return {
      date: `${startDate} — ${endDate}`,
      spansDays: true,
      time: times.length
        ? `${times.join(" · ")} ${timeZoneLabel(timezone, new Date(startsAt))}`
        : null,
      localTime: null,
    };
  }

  const showLocal = isTimed(startsAt) && viewerTimeZone && viewerTimeZone !== timezone;

  return {
    date: startDate,
    spansDays: false,
    time: isTimed(startsAt) ? clockRange(startsAt, endsAt, timezone, startDate) : null,
    localTime: showLocal ? clockRange(startsAt, endsAt, viewerTimeZone, startDate) : null,
  };
}
