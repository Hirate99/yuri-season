import type { ReactNode } from "react";
import { weekdayLabel } from "@/lib/format";
import { calendarParts, weekdayInTimeZone } from "@/lib/timezone";

/** A large day number with its month and weekday: stacked in the wide margin, else in one line. */
export function DateMark({
  date,
  timeZone,
  now,
  children,
}: {
  date: Date;
  timeZone: string;
  now: Date;
  children?: ReactNode;
}) {
  const { year, month, day } = calendarParts(date, timeZone);

  return (
    <span className="flex items-baseline gap-2.5 lg:block">
      <span className="text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums lg:block lg:text-[44px]">
        {day}
      </span>
      <span className="text-xs font-normal text-muted lg:mt-2.5 lg:block">
        {year !== calendarParts(now, timeZone).year && `${year}年`}
        {month}月 · {weekdayLabel(weekdayInTimeZone(timeZone, date))}
      </span>
      {children}
    </span>
  );
}
