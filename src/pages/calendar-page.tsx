import { useEffect, useState } from "react";
import type { CalendarResponse } from "@/domain";
import { EmptyState } from "@/components/empty-state";
import { EventAgenda } from "@/features/calendar/event-agenda";
import {
  EventFilter,
  matchesEventFilter,
  type EventFilterValue,
} from "@/features/calendar/event-filter";
import { TodayEvents } from "@/features/calendar/today-events";
import { WeeklySchedule } from "@/features/calendar/weekly-schedule";
import {
  eventOccursToday,
  partitionCalendarEvents,
  prioritizeCalendarEvents,
} from "@/lib/calendar-events";
import { weekdayInTimeZone } from "@/lib/timezone";
import { page } from "@/lib/ui";

const calendarTimeZone = "Asia/Tokyo";

export function CalendarPage({
  data,
  seasonSlug,
}: {
  data: CalendarResponse;
  seasonSlug?: string;
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = window.setInterval(update, 30_000);

    window.addEventListener("focus", update);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, []);

  const [eventFilter, setEventFilter] = useState<EventFilterValue>("all");
  const [renderPastEvents, setRenderPastEvents] = useState(Boolean(seasonSlug));
  const covers = new Map(data.entries.map((entry) => [entry.animeId, entry.coverUrl]));
  const events = data.events.filter((event) => matchesEventFilter(event, eventFilter));

  const todayEvents = prioritizeCalendarEvents(
    events.filter((event) => eventOccursToday(event, calendarTimeZone, now)),
    calendarTimeZone,
    now,
  );

  const todayIds = new Set(todayEvents.map((event) => event.id));
  const { upcoming, past } = partitionCalendarEvents(
    events.filter((event) => !todayIds.has(event.id)),
    now,
  );

  return (
    <div className={page}>
      <header className="page-header">
        <h1 className="page-title">放送日历</h1>
        <p className="eyebrow justify-self-end whitespace-nowrap">{data.season.label} · JST</p>
      </header>
      <WeeklySchedule entries={data.entries} today={weekdayInTimeZone(calendarTimeZone, now)} />

      <section className="mt-10 md:mt-16">
        <h2 className="mb-3 text-2xl font-bold lg:mb-6">事件</h2>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_200px] lg:items-start lg:gap-x-10">
          <EventFilter events={data.events} value={eventFilter} onChange={setEventFilter} />
          <div className="min-w-0 space-y-10 lg:col-start-1 lg:row-start-1 lg:space-y-14">
            {todayEvents.length > 0 && (
              <TodayEvents
                events={todayEvents}
                covers={covers}
                timeZone={calendarTimeZone}
                now={now}
              />
            )}
            {upcoming.length > 0 && <EventAgenda events={upcoming} covers={covers} now={now} />}
            {!todayEvents.length && !upcoming.length && <EmptyState title="暂无近期事件" />}
            {past.length > 0 && (
              <details
                open={Boolean(seasonSlug)}
                onToggle={(event) => {
                  if (event.currentTarget.open) setRenderPastEvents(true);
                }}
              >
                <summary className="w-fit cursor-pointer text-sm font-semibold text-muted">
                  过去的事件 · {past.length}
                </summary>
                {renderPastEvents && (
                  <div className="mt-6">
                    <EventAgenda events={past} covers={covers} now={now} />
                  </div>
                )}
              </details>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
