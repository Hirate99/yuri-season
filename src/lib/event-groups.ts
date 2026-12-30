import type { CalendarEvent } from "@/domain";
import { eventDateKey } from "./calendar-events";
import { eventTitle } from "./event-presentation";

/** Performances or stops of one event. `event` spans them all under their shared title. */
export type EventGroup = { event: CalendarEvent; sessions: CalendarEvent[] };

const trailingNote = /\s*[（(]([^（）()]*)[）)]\s*$/u;
const trailingNumber = /\s*第\s*[\d一二三四五六七八九十]+\s*[场回]$/u;
const leadingDate = /^\d{1,2}月\d{1,2}日\s*(?:\d{1,2}:\d{2}\s*)?/u;

function sharedTitle(event: CalendarEvent): string {
  if (event.eventType === "birthday") return eventTitle(event);

  return event.title.replace(trailingNote, "").replace(trailingNumber, "") || event.title;
}

/** What tells one session from the others, without the date that is shown beside it. */
export function sessionNote(event: CalendarEvent): string {
  const note = trailingNote.exec(event.title)?.[1] ?? "";
  const number = trailingNumber.exec(event.title.replace(trailingNote, ""))?.[0].trim();

  return [number, note.replace(leadingDate, "")].filter(Boolean).join(" · ");
}

function endDate(event: CalendarEvent): string | null {
  return eventDateKey({ ...event, startsAt: event.endsAt ?? event.startsAt });
}

/** An all-day entry that covers every other one, such as a whole theatre run. */
function findOverview(events: CalendarEvent[]): CalendarEvent | undefined {
  return events.find((event) => {
    const start = eventDateKey(event);
    const end = endDate(event);
    if (!event.endsAt || event.startsAt?.includes("T") || !start || !end) return false;

    return events.every((other) => {
      const otherStart = eventDateKey(other);
      const otherEnd = endDate(other);

      return otherStart && otherEnd && start <= otherStart && otherEnd <= end;
    });
  });
}

function toGroup(events: CalendarEvent[]): EventGroup {
  const [first] = events as [CalendarEvent];
  if (events.length === 1) return { event: first, sessions: events };

  const overview = findOverview(events);
  const last = events.reduce((latest, event) =>
    (endDate(event) ?? "") > (endDate(latest) ?? "") ? event : latest,
  );

  return {
    event: {
      ...first,
      startsAt: overview?.startsAt ?? first.startsAt,
      endsAt: overview?.endsAt ?? last.endsAt ?? last.startsAt,
      title: sharedTitle(first),
    },
    sessions: overview ? events.filter((event) => event !== overview) : events,
  };
}

/** Merges the sessions of one event, keeping the order in which the events first appear. */
export function groupEventSessions(events: CalendarEvent[]): EventGroup[] {
  const groups = new Map<string, CalendarEvent[]>();

  for (const event of events) {
    const key = JSON.stringify([event.animeId, event.eventType, sharedTitle(event)]);
    const group = groups.get(key);

    if (group) group.push(event);
    else groups.set(key, [event]);
  }

  return [...groups.values()].map(toGroup);
}
