import { useEffect, useMemo, useRef, useState } from "react";
import { Ballot } from "@/features/vote/ballot";
import { CandidateGrid } from "@/features/vote/candidate-grid";
import {
  filterCandidates,
  shuffleCandidates,
  sortCandidates,
  type CandidateFilter,
  type CandidateSort,
} from "@/features/vote/candidate-list";
import { Results } from "@/features/vote/results";
import { useAnnualVote, useVoteLinks } from "@/features/vote/use-annual-vote";
import { VoteHero } from "@/features/vote/vote-hero";
import {
  FilterChips,
  SearchBox,
  SortSelect,
  ViewTabs,
  type VoteView,
} from "@/features/vote/vote-toolbar";
import { useVoteOpen } from "@/hooks/use-vote-open";
import { cn, page } from "@/lib/ui";
import { rememberVoteOrder } from "@/lib/vote-order";

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <p role="alert" className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
      暂时无法获取选票信息。
      <button type="button" className="font-bold underline" onClick={onRetry}>
        重新加载
      </button>
    </p>
  );
}

function NoMatches({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-xl bg-raised py-16 text-center">
      <p className="text-sm text-muted">没有找到符合条件的动画</p>
      <button type="button" onClick={onClear} className="mt-3 text-sm font-semibold text-accent">
        清空筛选
      </button>
    </div>
  );
}

export function AnnualVotePage({ orderSeed }: { orderSeed: number }) {
  const open = useVoteOpen();
  const [view, setView] = useState<VoteView>(open ? "candidates" : "ranking");
  const [filter, setFilter] = useState<CandidateFilter>("全部");
  const [sort, setSort] = useState<CandidateSort>("random");
  const [search, setSearch] = useState("");
  const list = useRef<HTMLElement>(null);

  const links = useVoteLinks();
  const vote = useAnnualVote({ open, live: view === "ranking" });
  const state = vote.query.data;

  const shuffled = useMemo(() => shuffleCandidates(orderSeed), [orderSeed]);
  const matches = filterCandidates(sortCandidates(shuffled, sort), { filter, search, links });

  useEffect(() => rememberVoteOrder(orderSeed), [orderSeed]);

  function showRanking() {
    setView("ranking");
    setFilter("全部");
    setSearch("");
    list.current?.scrollIntoView({ block: "start" });
  }

  function content() {
    if (!matches.length)
      return (
        <NoMatches
          onClear={() => {
            setFilter("全部");
            setSearch("");
          }}
        />
      );

    if (view === "candidates")
      return (
        <CandidateGrid
          links={links}
          items={matches}
          choices={vote.picks}
          open={open}
          disabled={vote.disabled}
          onToggle={vote.toggle}
        />
      );

    if (!state) return vote.query.isPending && <p>正在读取票数…</p>;

    return (
      <Results
        open={open}
        links={links}
        state={state}
        items={matches}
        onStart={() => setView("candidates")}
      />
    );
  }

  return (
    <div className={cn(page, "pb-40 md:pb-28 lg:pb-16")}>
      <VoteHero open={open} ballots={state?.ballots} posters={shuffled.slice(-3)} />
      <div className="mt-6 grid items-start gap-6 md:mt-8 lg:grid-cols-[minmax(0,1fr)_288px] xl:grid-cols-[minmax(0,1fr)_310px] xl:gap-9">
        <section ref={list} className="min-w-0 scroll-mt-20" aria-label="年度动画">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <ViewTabs view={view} count={matches.length} onChange={setView} />
            <div className="flex w-full gap-2 sm:w-auto">
              <SearchBox value={search} onChange={setSearch} />
              {view === "candidates" && <SortSelect value={sort} onChange={setSort} />}
            </div>
          </div>
          <div className="mt-3 mb-4 sm:mt-4 sm:mb-5">
            <FilterChips value={filter} onChange={setFilter} />
          </div>
          {vote.query.isError && <LoadError onRetry={() => void vote.query.refetch()} />}
          {content()}
        </section>
        <Ballot vote={vote} links={links} onShowRanking={showRanking} />
      </div>
    </div>
  );
}
