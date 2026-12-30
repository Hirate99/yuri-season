import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { CalendarEntry } from "@/domain";
import { BroadcastTime } from "@/components/broadcast-time";
import { CoverImage } from "@/components/cover-image";
import { EpisodeProgressBadge } from "@/components/episode-progress-badge";
import { shortDate, weekdayLabel } from "@/lib/format";
import { bangumiCoverUrl } from "@/lib/media-url";
import { cn } from "@/lib/ui";

const days = [1, 2, 3, 4, 5, 6, 0];

function Broadcast({ entry }: { entry: CalendarEntry }) {
  return (
    <Link
      to="/anime/$slug"
      params={{ slug: entry.animeSlug }}
      className="group grid min-w-0 grid-cols-[72px_minmax(0,1fr)] items-center gap-x-4 border-b border-line py-4 last:border-b-0 lg:block lg:overflow-hidden lg:rounded-[14px] lg:border-0 lg:bg-white lg:p-0 lg:shadow-[0_9px_24px_-18px_rgba(37,35,43,0.5)] lg:transition lg:hover:-translate-y-0.5"
    >
      <CoverImage
        className="aspect-[3/4] w-full rounded-[8px] lg:aspect-[3/2] lg:rounded-none [&_img]:object-[50%_25%]"
        src={bangumiCoverUrl(entry.coverUrl, 400)}
        alt={`${entry.titleZh} 封面`}
      />
      <span className="block min-w-0 lg:p-3">
        <BroadcastTime slot={entry.slot} />
        <strong className="mt-1.5 line-clamp-2 text-[15px] leading-[22px] font-semibold group-hover:text-accent lg:text-[13px] lg:leading-[19px]">
          {entry.titleZh}
        </strong>
        <span className="mt-1 block">
          {entry.status === "upcoming" ? (
            <span className="text-xs font-medium text-accent">
              {shortDate(entry.premiereAt, entry.slot.timezone)}首播
            </span>
          ) : (
            <EpisodeProgressBadge
              episode={entry.currentEpisode}
              finished={entry.status === "finished"}
            />
          )}
        </span>
        <small
          className="mt-1 line-clamp-2 text-xs leading-[18px] text-muted lg:text-[11px] lg:leading-4"
          title={entry.slot.label}
        >
          {entry.slot.label}
        </small>
      </span>
    </Link>
  );
}

/** Seven columns side by side, or one day at a time on narrow screens. */
export function WeeklySchedule({ entries, today }: { entries: CalendarEntry[]; today: number }) {
  const [selectedDay, setSelectedDay] = useState(today);

  return (
    <section aria-label="每周放送表">
      <nav className="grid grid-cols-7 rounded-2xl bg-raised p-1 lg:hidden" aria-label="选择放送日">
        {days.map((day) => (
          <button
            type="button"
            key={day}
            aria-pressed={day === selectedDay}
            onClick={() => setSelectedDay(day)}
            className={cn(
              "relative h-11 rounded-xl text-[13px]",
              day === selectedDay
                ? "bg-white font-semibold text-accent shadow-[0_6px_18px_-12px_rgba(37,35,43,0.5)]"
                : "text-muted",
            )}
          >
            {weekdayLabel(day)}
            {day === today && (
              <>
                <span className="sr-only">今天</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent"
                />
              </>
            )}
          </button>
        ))}
      </nav>
      <div className="lg:grid lg:grid-cols-7 lg:rounded-[24px] lg:bg-raised lg:p-2">
        {days.map((day) => {
          // Works that are over come after the ones still on air.
          const broadcasts = entries
            .filter((entry) => entry.slot.weekday === day)
            .sort((a, b) => Number(a.status === "finished") - Number(b.status === "finished"));

          return (
            <div
              key={day}
              aria-current={day === today ? "date" : undefined}
              className={cn(
                "min-w-0 lg:block lg:rounded-[18px] lg:p-2",
                day !== selectedDay && "hidden",
                day === today && "lg:bg-accent-soft",
              )}
            >
              <h2 className="hidden items-baseline justify-between px-1 pt-1 pb-3 text-sm font-semibold lg:flex">
                <span className={day === today ? "text-accent" : ""}>{weekdayLabel(day)}</span>
                {day === today && <span className="text-xs font-medium text-accent">今天</span>}
              </h2>
              <div className="lg:space-y-2">
                {broadcasts.map((entry) => (
                  <Broadcast key={entry.slot.id} entry={entry} />
                ))}
                {!broadcasts.length && (
                  <p className="py-8 text-center text-xs text-muted lg:px-1 lg:py-1 lg:text-left">
                    暂无放送
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
