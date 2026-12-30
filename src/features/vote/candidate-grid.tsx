import { Link } from "@tanstack/react-router";
import { Check, Plus } from "lucide-react";
import { CoverImage } from "@/components/cover-image";
import type { Nominee } from "@/domain/annual-vote";
import { cn } from "@/lib/ui";
import { seasonOf } from "./candidate-list";
import { coverUrl, NomineeTitle, Rating, type VoteLinks } from "./nominee";

/** One desktop row; the rest load as they scroll in. */
const EAGER_COVERS = 5;

function PosterButton({
  item,
  picked,
  open,
  disabled,
  eager,
  onToggle,
}: {
  item: Nominee;
  picked: boolean;
  open: boolean;
  disabled: boolean;
  eager: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={item.title}
      title={item.title}
      aria-pressed={picked}
      aria-disabled={disabled}
      onClick={() => {
        if (!disabled) onToggle();
      }}
      className={cn("group block w-full rounded-xl text-left", disabled && "cursor-default")}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-xl bg-raised shadow-[0_2px_8px_#1811320d] transition group-hover:-translate-y-0.5",
          picked && "ring-[3px] ring-vote ring-offset-2",
        )}
      >
        <CoverImage
          alt=""
          src={coverUrl(item)}
          eager={eager}
          className="aspect-[.735] w-full transition-transform duration-300 group-hover:scale-105"
          fallback={
            <span className="absolute inset-0 grid place-items-center bg-accent-soft px-4 text-center text-xs font-semibold text-accent">
              {item.title}
            </span>
          }
        />
        {picked && <span className="absolute inset-0 bg-vote-deep/15" />}
        {(open || picked) && (
          <span
            className={cn(
              "absolute top-2 right-2 grid size-7 place-items-center rounded-full shadow-sm transition",
              picked
                ? "bg-vote text-white ring-2 ring-white"
                : "bg-white/95 text-ink group-hover:bg-accent group-hover:text-white",
            )}
          >
            {picked ? <Check size={17} strokeWidth={3} /> : <Plus size={17} strokeWidth={2.3} />}
          </span>
        )}
      </div>
    </button>
  );
}

function CandidateMeta({ item, slug }: { item: Nominee; slug?: string }) {
  const season = seasonOf(item);

  return (
    <div className="mt-auto flex flex-wrap items-center gap-1.5 text-xs text-muted">
      <span className={cn("size-1.5 rounded-full", season.dot)} />
      {season.label}
      <span className="text-[#b9b6bf]">·</span>
      {item.format}
      {slug && (
        <Link
          to="/anime/$slug"
          params={{ slug }}
          target="_blank"
          rel="noreferrer"
          aria-label={`${item.title} · 站内详情`}
          className="rounded bg-accent-soft px-1 text-[11px] text-accent hover:underline"
        >
          本站
        </Link>
      )}
    </div>
  );
}

export function CandidateGrid({
  links,
  items,
  choices,
  open,
  disabled,
  onToggle,
}: {
  links: VoteLinks;
  items: Nominee[];
  choices: number[];
  open: boolean;
  disabled: boolean;
  onToggle: (id: number) => void;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-6 min-[480px]:grid-cols-3 sm:grid-cols-4 sm:gap-x-4 md:grid-cols-5 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((item, index) => {
        const picked = choices.includes(item.id);

        return (
          <li key={item.id} className="relative flex min-w-0 flex-col">
            <PosterButton
              item={item}
              picked={picked}
              open={open}
              disabled={disabled}
              eager={index < EAGER_COVERS}
              onToggle={() => onToggle(item.id)}
            />
            <NomineeTitle
              item={item}
              links={links}
              className={cn("mt-2.5 mb-1.5", picked && "text-accent")}
            />
            <CandidateMeta item={item} slug={links[item.id]} />
            <Rating item={item} />
          </li>
        );
      })}
    </ul>
  );
}
