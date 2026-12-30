import { Trophy } from "lucide-react";
import { CoverImage } from "@/components/cover-image";
import { standings, type Nominee, type VoteState } from "@/domain/annual-vote";
import { cn } from "@/lib/ui";
import { coverUrl, NomineeTitle, Rating, type VoteLinks } from "./nominee";

function NoVotes({ open, onStart }: { open: boolean; onStart: () => void }) {
  return (
    <div className="rounded-2xl bg-raised px-4 py-14 text-center">
      <Trophy className="mx-auto text-accent" size={32} />
      <h3 className="mt-4 font-semibold">{open ? "还没有人投票" : "本届没有收到选票"}</h3>
      {open && (
        <button
          type="button"
          onClick={onStart}
          className="mt-4 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white"
        >
          投出第一票
        </button>
      )}
    </div>
  );
}

function Standing({
  item,
  links,
  place,
  count,
  percent,
  mine,
}: {
  item: Nominee;
  links: VoteLinks;
  place: number | null;
  count: number;
  percent: number;
  mine: boolean;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-3 py-3 sm:gap-5",
        mine && "-mx-3 rounded-xl bg-vote-soft px-3",
      )}
    >
      <span
        className={cn(
          "w-8 shrink-0 text-center text-lg font-extrabold tabular-nums",
          place && place <= 3 ? "text-accent" : "text-muted",
        )}
      >
        {place ?? "–"}
      </span>
      <CoverImage className="h-16 w-12 shrink-0 rounded-md" alt="" src={coverUrl(item)} />
      <div className="min-w-0 flex-1">
        <NomineeTitle item={item} links={links} />
        <div className="flex flex-wrap items-center gap-x-3">
          <Rating item={item} />
          {mine && (
            <span className="mt-1 rounded-full bg-vote px-2 py-0.5 text-[11px] font-bold text-white">
              我投的
            </span>
          )}
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-vote-line">
          <div style={{ width: `${percent}%` }} className="h-full rounded-full bg-vote" />
        </div>
      </div>
      <div className="min-w-14 text-right text-sm font-bold tabular-nums">
        {count} 票<p className="text-xs font-normal text-muted">{Number(percent.toFixed(1))}%</p>
      </div>
    </li>
  );
}

export function Results({
  open,
  links,
  state,
  items,
  onStart,
}: {
  open: boolean;
  links: VoteLinks;
  state: VoteState;
  items: Nominee[];
  onStart: () => void;
}) {
  if (!state.ballots) return <NoVotes open={open} onStart={onStart} />;

  const shown = new Set(items.map((item) => item.id));

  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {open ? "共" : "最终结果，共"} <b className="text-ink">{state.ballots}</b> 张选票 ·
        显示总排名和选票占比，同票并列
      </p>
      <ol className="divide-y divide-line">
        {standings(state.votes)
          .filter(({ item }) => shown.has(item.id))
          .map(({ item, count, place }) => (
            <Standing
              key={item.id}
              item={item}
              links={links}
              place={place}
              count={count}
              percent={(count * 100) / state.ballots}
              mine={state.choices.includes(item.id)}
            />
          ))}
      </ol>
    </>
  );
}
