import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { CalendarEvent } from "@/domain";
import { Badge } from "@/components/badge";
import { CharacterAvatar } from "@/components/character-avatar";
import { CoverImage } from "@/components/cover-image";
import { useViewerTimeZone } from "@/hooks/use-viewer-timezone";
import { eventIsOngoing } from "@/lib/calendar-events";
import { verifiedBirthdayPortrait } from "@/lib/character-portraits";
import { sessionNote } from "@/lib/event-groups";
import { eventPresentation, eventTitle } from "@/lib/event-presentation";
import { eventSchedule } from "@/lib/event-schedule";
import { bangumiCoverUrl } from "@/lib/media-url";
import { cn } from "@/lib/ui";
import { titleWithinWork } from "@/lib/work-title";

/** Cover of each work by its id. */
export type EventCovers = ReadonlyMap<string, string | null>;

function Sessions({ sessions }: { sessions: CalendarEvent[] }) {
  const viewerTimeZone = useViewerTimeZone();

  return (
    <details className="group/sessions col-start-1 mt-1 text-[13px]">
      <summary className="inline-flex min-h-7 cursor-pointer list-none items-center gap-1 font-medium text-accent [&::-webkit-details-marker]:hidden">
        共 {sessions.length} 场
        <ChevronDown className="transition group-open/sessions:rotate-180" size={14} />
      </summary>
      <ul className="mt-1 space-y-2 border-l-2 border-accent-soft pl-3">
        {sessions.map((session) => {
          const { date, time, localTime } = eventSchedule(session, viewerTimeZone);

          return (
            <li key={session.id} className="leading-5">
              <span className="font-medium tabular-nums">
                {date} {time}
              </span>
              {localTime && <span className="ml-2 text-muted tabular-nums">{localTime}</span>}
              <span className="block text-muted">{sessionNote(session)}</span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export function EventRow({
  event,
  sessions = [event],
  covers,
  now,
}: {
  event: CalendarEvent;
  sessions?: CalendarEvent[];
  covers?: EventCovers;
  now?: Date;
}) {
  const viewerTimeZone = useViewerTimeZone();
  const presentation = eventPresentation(event.eventType);
  const portrait = verifiedBirthdayPortrait(event);
  const isGroup = sessions.length > 1;
  const schedule = eventSchedule(event, viewerTimeZone);
  // A single date is already written beside the row.
  const date = schedule.spansDays ? schedule.date : null;
  const time = isGroup ? null : schedule.time;
  const localTime = isGroup ? null : schedule.localTime;

  return (
    <article className="grid grid-cols-[minmax(0,1fr)_32px] items-start gap-x-3 xl:grid-cols-[minmax(0,1fr)_180px_32px] xl:gap-x-6">
      <div className="col-span-2 col-start-1 row-start-1 flex min-w-0 items-center gap-3 xl:col-span-1">
        {portrait && (
          <a
            className="relative shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b64c69]"
            href={portrait.sourceUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`${event.characterName ?? "角色"}头像来源`}
          >
            <CharacterAvatar
              className="size-11 rounded-full"
              src={portrait.imageUrl}
              name={event.characterName ?? "角色"}
            />
          </a>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex min-h-7 min-w-0 items-center gap-2 pr-10 text-xs xl:pr-0">
            {event.animeSlug && event.animeTitle && (
              <Link
                className="inline-flex min-h-7 min-w-0 items-center gap-2 font-semibold hover:text-accent"
                to="/anime/$slug"
                params={{ slug: event.animeSlug }}
              >
                {event.animeId && covers?.has(event.animeId) && (
                  <CoverImage
                    className="aspect-[3/4] w-5 shrink-0 rounded-[4px]"
                    src={bangumiCoverUrl(covers.get(event.animeId) ?? null, 100)}
                    alt=""
                    fallback={<span />}
                  />
                )}
                <span className="truncate">{event.animeTitle}</span>
              </Link>
            )}
            <span className="flex shrink-0 gap-1.5">
              <Badge tone={presentation.tone}>{presentation.label}</Badge>
              {sessions.some((session) => eventIsOngoing(session, now)) && (
                <Badge tone="lime">进行中</Badge>
              )}
            </span>
          </div>
          <h5 className="mt-1 text-[15px] leading-[22px] font-semibold text-pretty md:text-base md:leading-6">
            {titleWithinWork(eventTitle(event), event.animeTitle)}
          </h5>
        </div>
      </div>

      {(date || time) && (
        <time
          className="col-start-1 row-start-2 mt-1 flex flex-wrap gap-x-2 text-xs leading-5 text-muted tabular-nums xl:col-start-2 xl:row-start-1 xl:block"
          dateTime={event.startsAt ?? undefined}
        >
          {[date, time, localTime].map(
            (line, index) =>
              line && (
                <span
                  key={index}
                  className={cn(
                    "xl:block",
                    index < 2 && !(date && index) && "font-medium text-ink",
                  )}
                >
                  {line}
                </span>
              ),
          )}
        </time>
      )}

      {isGroup && <Sessions sessions={sessions} />}

      {event.sourceUrl && (
        <a
          className="relative col-start-2 row-start-1 -mt-0.5 grid size-8 place-items-center rounded-full text-muted transition hover:bg-black/[0.045] hover:text-ink xl:col-start-3"
          href={event.sourceUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="查看来源"
        >
          <ArrowUpRight size={16} />
        </a>
      )}
    </article>
  );
}
