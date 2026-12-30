import type { CalendarEvent } from "@/domain";
import { eventTitle } from "@/lib/event-presentation";
import { weekdayLabel } from "@/lib/format";
import { calendarParts, weekdayInTimeZone } from "@/lib/timezone";
import { type EventCovers, EventRow } from "./event-row";

export function TodayEvents({
  events,
  covers,
  timeZone,
  now,
}: {
  events: CalendarEvent[];
  covers: EventCovers;
  timeZone: string;
  now: Date;
}) {
  const { month, day } = calendarParts(now, timeZone);
  const birthdayNames = events
    .filter((event) => event.eventType === "birthday")
    .map((event) => event.characterName ?? eventTitle(event));

  return (
    <section
      className="rounded-[20px] bg-accent-soft/50 p-4 md:rounded-[24px] md:p-6 lg:grid lg:grid-cols-[76px_minmax(0,1fr)] lg:gap-x-5"
      aria-labelledby="today-events-title"
    >
      <header className="mb-4 flex items-baseline gap-2.5 lg:mb-0 lg:block">
        <h3 id="today-events-title" className="text-sm font-semibold text-accent lg:mb-2">
          今天
        </h3>
        <p className="order-first text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums lg:text-[44px]">
          {day}
        </p>
        <p className="text-xs text-muted lg:mt-2.5">
          {month}月 · {weekdayLabel(weekdayInTimeZone(timeZone, now))}
        </p>
      </header>
      <div className="min-w-0">
        {birthdayNames.length > 0 && (
          <p
            className="mb-5 rounded-2xl bg-gradient-to-r from-rose-100/80 to-amber-50 px-5 py-4 text-base leading-relaxed font-semibold text-rose-900 md:text-lg"
            role="note"
            aria-label="今日生日祝福"
          >
            祝 {birthdayNames.join("、")} 生日快乐！
          </p>
        )}
        <div className="divide-y divide-accent/10">
          {events.map((event) => (
            <div key={event.id} className="py-4 first:pt-0 last:pb-0">
              <EventRow event={event} covers={covers} now={now} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
