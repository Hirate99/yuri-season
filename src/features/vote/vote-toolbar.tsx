import { LayoutGrid, Search, Trophy, X } from "lucide-react";
import { Choice } from "@/components/choice";
import { cn } from "@/lib/ui";
import {
  candidateFilters,
  candidateSorts,
  type CandidateFilter,
  type CandidateSort,
} from "./candidate-list";

export type VoteView = "candidates" | "ranking";

const tabs = [
  { view: "candidates", label: "候选作品", Icon: LayoutGrid },
  { view: "ranking", label: "票数排行", Icon: Trophy },
] as const;

export function ViewTabs({
  view,
  count,
  onChange,
}: {
  view: VoteView;
  count: number;
  onChange: (view: VoteView) => void;
}) {
  return (
    <div className="flex items-center gap-5 sm:gap-7">
      {tabs.map((tab) => (
        <button
          type="button"
          key={tab.view}
          aria-pressed={view === tab.view}
          onClick={() => onChange(tab.view)}
          className={cn(
            "flex items-center gap-2 py-1 text-base font-bold sm:text-lg",
            view === tab.view ? "text-vote-deep" : "text-muted hover:text-ink",
          )}
        >
          <tab.Icon size={19} />
          {tab.label}
          {tab.view === "candidates" && (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent">
              {count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-raised px-3.5 text-muted focus-within:border-accent sm:w-56 sm:flex-none xl:w-64">
      <Search size={16} className="shrink-0" />
      <input
        type="text"
        aria-label="搜索动画"
        placeholder="搜索中文或日文片名"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full text-sm outline-none"
      />
      {value && (
        <button type="button" aria-label="清空搜索" onClick={() => onChange("")}>
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function FilterChips({
  value,
  onChange,
}: {
  value: CandidateFilter;
  onChange: (value: CandidateFilter) => void;
}) {
  return (
    <div
      role="group"
      aria-label="筛选作品"
      className="scrollbar-hidden flex justify-between overflow-x-auto sm:justify-start sm:gap-2"
    >
      {candidateFilters.map((label) => (
        <button
          type="button"
          key={label}
          aria-pressed={value === label}
          onClick={() => onChange(label)}
          className={cn(
            "shrink-0 rounded-full px-2 py-2 text-xs font-semibold transition sm:px-4 sm:text-[13px]",
            value === label
              ? "bg-charcoal text-white"
              : "text-muted hover:bg-accent-soft hover:text-accent sm:bg-raised",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const sortItems = Object.entries(candidateSorts).map(([value, label]) => ({
  value: value as CandidateSort,
  label,
}));

export function SortSelect({
  value,
  onChange,
}: {
  value: CandidateSort;
  onChange: (value: CandidateSort) => void;
}) {
  return (
    <Choice
      label="排序方式"
      value={value}
      items={sortItems}
      onChange={onChange}
      className="min-w-24 shrink-0"
    />
  );
}
