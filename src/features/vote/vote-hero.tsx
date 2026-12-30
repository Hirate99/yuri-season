import { Star } from "lucide-react";
import { voteLimit, voteYear, type Nominee } from "@/domain/annual-vote";
import { voteDeadline } from "@/domain/vote-schedule";
import { PosterFan } from "./poster-fan";
import { RulesDialog } from "./rules-dialog";

export function VoteHero({
  open,
  ballots = 0,
  posters,
}: {
  open: boolean;
  ballots?: number;
  posters: Nominee[];
}) {
  return (
    <header className="relative isolate overflow-hidden rounded-[22px] bg-[linear-gradient(111deg,#eeeafd_8%,#eee8ff_51%,#fce2e7_100%)] px-5 py-6 sm:px-9 sm:py-8 lg:px-12 lg:py-10">
      <div className="absolute inset-y-0 right-0 -z-10 w-3/5 bg-[radial-gradient(#b49bdb80_1px,transparent_1.5px)] bg-size-[13px_13px] mask-l-from-45%" />
      <PosterFan posters={posters} />
      <div className="relative w-fit md:max-w-[56%]">
        <p className="flex items-center gap-2 text-[10px] font-extrabold tracking-[.16em] text-vote sm:text-xs">
          <Star size={15} fill="currentColor" /> YURISEASON ANIME AWARDS
        </p>
        <h1 className="mt-2 text-[clamp(1.65rem,7.4vw,3.5rem)] leading-tight font-black tracking-tight whitespace-nowrap text-[#28223e] md:text-[4.35vw] xl:text-[56px]">
          <span className="mr-2 font-black tracking-[-.055em] text-vote sm:mr-4">{voteYear}</span>
          年度动画投票
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#5a526a] sm:mt-4 sm:text-sm">
          {open ? (
            <>
              <span>选出你最喜欢的 1 至 {voteLimit} 部动画</span>
              <span>{voteDeadline} 截止</span>
            </>
          ) : (
            <span className="font-bold text-ink">投票已截止</span>
          )}
          {ballots > 0 && (
            <span>
              {open ? "已有" : "共"} <b className="text-ink tabular-nums">{ballots}</b> 人投票
            </span>
          )}
          <RulesDialog />
        </div>
      </div>
    </header>
  );
}
