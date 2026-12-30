import type { CalendarEvent } from "@/domain";
import { groupEventsByMonth } from "@/lib/event-agenda";
import { groupEventSessions } from "@/lib/event-groups";
import { weekdayLabel } from "@/lib/format";
import { calendarParts } from "@/lib/timezone";
import { type EventCovers, EventRow } from "./event-row";

/** Events by month and day. On wide screens the month stays beside its events while scrolling. */
export function EventAgenda({
  events,
  covers,
  now,
}: {
  events: CalendarEvent[];
  covers: EventCovers;
  now: Date;
}) {
  const currentYear = calendarParts(now, "Asia/Tokyo").year;

  return (
    <div className="space-y-10 lg:space-y-14">
      {groupEventsByMonth(groupEventSessions(events), now).map(({ key, year, month, days }) => (
        <section key={key} className="lg:grid lg:grid-cols-[88px_minmax(0,1fr)] lg:gap-x-8">
          <h3 className="mb-1 flex items-baseline gap-2.5 lg:sticky lg:top-24 lg:mb-0 lg:block lg:self-start">
            <span className="text-2xl leading-none font-semibold tracking-[-0.03em] tabular-nums lg:block lg:text-[32px]">
              {month ? `${month}月` : "待定"}
            </span>
            {month && year !== currentYear && (
              <span className="text-xs font-normal text-muted lg:mt-2.5 lg:block">{year}年</span>
            )}
          </h3>
          <div className="min-w-0 divide-y divide-line">
            {days.map(({ key: dayKey, day, weekday, groups }) => (
              <section
                key={dayKey}
                className={
                  month
                    ? "grid grid-cols-[36px_minmax(0,1fr)] gap-x-3 py-5 lg:grid-cols-[44px_minmax(0,1fr)] lg:gap-x-5 lg:first:pt-0"
                    : "py-5 lg:first:pt-0"
                }
              >
                {month && (
                  <h4 className="pt-1">
                    <span className="block text-xl leading-6 font-semibold tabular-nums">
                      {day}
                    </span>
                    <span className="block text-[11px] font-normal text-muted">
                      {weekdayLabel(weekday)}
                    </span>
                  </h4>
                )}
                <div className="min-w-0 space-y-6">
                  {groups.map(({ event, sessions }) => (
                    <EventRow
                      key={event.id}
                      event={event}
                      sessions={sessions}
                      covers={covers}
                      now={now}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
