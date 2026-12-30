import type { CalendarEvent } from "@/domain";
import { FilterList } from "@/components/filter-list";

const filters = [
  { value: "all", label: "全部", types: null },
  { value: "broadcast", label: "首播", types: ["broadcast"] },
  { value: "event", label: "活动", types: ["event", "anniversary"] },
  { value: "release", label: "发售", types: ["release"] },
  { value: "stream", label: "直播与广播", types: ["stream", "radio"] },
  { value: "birthday", label: "生日", types: ["birthday"] },
] as const satisfies {
  value: string;
  label: string;
  types: readonly CalendarEvent["eventType"][] | null;
}[];

export type EventFilterValue = (typeof filters)[number]["value"];

export function matchesEventFilter(event: CalendarEvent, value: EventFilterValue): boolean {
  const types: readonly string[] | null = filters.find((item) => item.value === value)!.types;

  return types === null || types.includes(event.eventType);
}

export function EventFilter({
  events,
  value,
  onChange,
}: {
  events: CalendarEvent[];
  value: EventFilterValue;
  onChange: (value: EventFilterValue) => void;
}) {
  const available = filters.filter((filter) =>
    events.some((event) => matchesEventFilter(event, filter.value)),
  );

  // "All" plus a single kind would be the same list twice.
  if (available.length < 3) return null;

  return (
    <div className="sticky top-15 z-20 mb-4 bg-white py-2 md:top-16 lg:top-24 lg:col-start-2 lg:row-start-1 lg:mb-0 lg:rounded-[24px] lg:bg-raised lg:p-4">
      <FilterList label="筛选事件" options={available} value={value} onChange={onChange} />
    </div>
  );
}
