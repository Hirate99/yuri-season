import { Select } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/ui";

/** A select with the site's own menu instead of the browser's. */
export function Choice<Value extends string>({
  label,
  value,
  items,
  onChange,
  className = "min-w-32",
}: {
  label: string;
  value: Value;
  items: { value: Value; label: string }[];
  onChange: (value: Value) => void;
  className?: string;
}) {
  return (
    <Select.Root
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
    >
      <Select.Trigger
        aria-label={label}
        className={cn(
          "inline-flex h-10 items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white px-3.5 text-xs font-semibold text-ink shadow-xs outline-none transition hover:border-neutral-300 focus-visible:ring-2 focus-visible:ring-accent/25 data-popup-open:border-accent/50",
          className,
        )}
      >
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={14} className="text-muted" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner
          sideOffset={7}
          align="start"
          alignItemWithTrigger={false}
          className="z-60 outline-none"
        >
          <Select.Popup className="min-w-[var(--anchor-width)] origin-[var(--transform-origin)] rounded-xl border border-neutral-200 bg-white p-1.5 shadow-[0_12px_40px_-8px_#25232b30] outline-none transition-[opacity,transform] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:opacity-0">
            <Select.List className="max-h-64 overflow-y-auto">
              {items.map((item) => (
                <Select.Item
                  key={item.value}
                  value={item.value}
                  className="flex min-h-9 cursor-default items-center gap-3 rounded-lg py-2 pr-4 pl-2 text-xs outline-none select-none data-highlighted:bg-neutral-100 data-highlighted:text-accent"
                >
                  <span className="size-4">
                    <Select.ItemIndicator className="text-accent">
                      <Check size={14} />
                    </Select.ItemIndicator>
                  </span>
                  <Select.ItemText>{item.label}</Select.ItemText>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
