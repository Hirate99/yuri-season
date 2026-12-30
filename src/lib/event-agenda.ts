import { eventComparisonDateKey } from "./calendar-events";
import type { EventGroup } from "./event-groups";

export type AgendaDay = { key: string; day: number; weekday: number; groups: EventGroup[] };
/** `month` is null for events without a date, which then share one day without a number. */
export type AgendaMonth = {
  key: string;
  year: number;
  month: number | null;
  days: AgendaDay[];
};

/** Files events under the month and the day on which they begin, keeping their order. */
export function groupEventsByMonth(groups: EventGroup[], now: Date): AgendaMonth[] {
  const months = new Map<string, AgendaMonth>();

  for (const group of groups) {
    const date = eventComparisonDateKey(group.event, now);
    const [year = 0, month = 0, day = 0] = (date ?? "").split("-").map(Number);
    const monthKey = date?.slice(0, 7) ?? "undated";
    const dayKey = date ?? "undated";

    const agendaMonth = months.get(monthKey) ?? {
      key: monthKey,
      year,
      month: date ? month : null,
      days: [],
    };
    months.set(monthKey, agendaMonth);

    const agendaDay = agendaMonth.days.find((item) => item.key === dayKey);

    if (agendaDay) agendaDay.groups.push(group);
    else {
      const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
      agendaMonth.days.push({ key: dayKey, day, weekday, groups: [group] });
    }
  }

  return [...months.values()];
}
