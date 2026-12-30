import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import type { CalendarEvent } from "@/domain";
import { Badge } from "@/components/badge";
import { EventTime } from "@/components/event-time";
import { partitionCalendarEvents } from "@/lib/calendar-events";
import { groupEventSessions, type EventGroup } from "@/lib/event-groups";
import { eventPresentation, eventTitle } from "@/lib/event-presentation";
import { titleWithinWork } from "@/lib/work-title";

const UPCOMING_COUNT = 5;

function EventRow({
  group: { event, sessions },
  workTitle,
}: {
  group: EventGroup;
  workTitle: string;
}) {
  const presentation = eventPresentation(event.eventType);

  return (
    <a
      className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 py-3 hover:text-accent"
      href={event.sourceUrl ?? "#"}
      target="_blank"
      rel="noreferrer"
    >
      <span className="min-w-0">
        <EventTime event={event} wrap />
        <span className="mt-2 flex flex-wrap items-start gap-x-2 gap-y-1.5">
          <Badge tone={presentation.tone}>{presentation.label}</Badge>
          <span className="min-w-0 flex-1 basis-24 wrap-anywhere">
            {titleWithinWork(eventTitle(event), workTitle)}
            {sessions.length > 1 && <span className="text-muted"> · 共 {sessions.length} 场</span>}
          </span>
        </span>
      </span>
      <ArrowUpRight size={12} className="mt-0.5" />
    </a>
  );
}

function FoldedEvents({
  label,
  groups,
  workTitle,
}: {
  label: string;
  groups: EventGroup[];
  workTitle: string;
}) {
  const [opened, setOpened] = useState(false);

  return (
    <details
      className="mt-2 border-t border-line pt-3"
      onToggle={(event) => {
        if (event.currentTarget.open) setOpened(true);
      }}
    >
      <summary className="cursor-pointer font-medium text-accent">
        {label} · {groups.length}
      </summary>
      {opened && (
        <div className="mt-2 max-h-96 space-y-1 overflow-y-auto overscroll-contain pr-2">
          {groups.map((group) => (
            <EventRow key={group.event.id} group={group} workTitle={workTitle} />
          ))}
        </div>
      )}
    </details>
  );
}

/** The next few events of a work. The rest stay folded so the sidebar keeps a readable length. */
export function AnimeEvents({ events, workTitle }: { events: CalendarEvent[]; workTitle: string }) {
  const [now] = useState(() => new Date());
  const { upcoming, past } = partitionCalendarEvents(events, now);
  const upcomingGroups = groupEventSessions(upcoming);
  const pastGroups = groupEventSessions(past).reverse();
  const later = upcomingGroups.slice(UPCOMING_COUNT);

  return (
    <section>
      <h2 className="text-base font-bold">事件</h2>
      {upcomingGroups.length > 0 ? (
        <div className="mt-2 space-y-1">
          {upcomingGroups.slice(0, UPCOMING_COUNT).map((group) => (
            <EventRow key={group.event.id} group={group} workTitle={workTitle} />
          ))}
        </div>
      ) : (
        <p className="mt-3 text-muted">暂时没有已确认的近期事件。</p>
      )}
      {later.length > 0 && <FoldedEvents label="更晚的事件" groups={later} workTitle={workTitle} />}
      {pastGroups.length > 0 && (
        <FoldedEvents label="过去的事件" groups={pastGroups} workTitle={workTitle} />
      )}
    </section>
  );
}
