import { cn } from "@/lib/ui";

/** One choice out of a few: a row that scrolls sideways, or a column in a wide sidebar. */
export function FilterList<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      className="scrollbar-hidden flex min-w-0 overflow-x-auto md:gap-1 lg:flex-col"
      aria-label={label}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "inline-flex h-9 shrink-0 items-center rounded-lg px-2 text-[13px] whitespace-nowrap transition-colors md:h-10 md:px-3 md:text-sm lg:rounded-xl lg:px-4",
            option.value === value
              ? "bg-accent-soft/70 font-semibold text-accent lg:bg-white lg:shadow-[0_6px_18px_-12px_rgba(37,35,43,0.4)]"
              : "text-muted hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
