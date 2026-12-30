import { ChevronUp, TicketCheck } from "lucide-react";
import { useRef, useState } from "react";
import { CoverImage } from "@/components/cover-image";
import { bySubject, voteLimit } from "@/domain/annual-vote";
import { BallotPanel } from "./ballot-panel";
import { coverUrl, type VoteLinks } from "./nominee";
import type { AnnualVote } from "./use-annual-vote";

function BallotBar({ vote, onOpen }: { vote: AnnualVote; onOpen: () => void }) {
  const { picks } = vote;
  const counted = vote.voted && !vote.dirty;

  return (
    <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 border-t border-line bg-white/95 px-4 py-2 shadow-[0_-5px_22px_#3a256310] backdrop-blur md:bottom-0 md:pb-[max(.5rem,env(safe-area-inset-bottom))] lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        className="mx-auto flex w-full max-w-xl items-center gap-3 text-sm font-semibold"
        onClick={onOpen}
      >
        <span className="flex -space-x-1">
          {picks.map((id) => (
            <CoverImage
              key={id}
              alt=""
              src={coverUrl(bySubject.get(id)!)}
              className="h-10 w-8 rounded-md border-2 border-white"
            />
          ))}
          {!picks.length && <TicketCheck size={22} className="text-accent" />}
        </span>
        <span>
          {counted ? "已投票" : "已选"} {picks.length} / {voteLimit}
        </span>
        <span className="ml-auto flex items-center gap-1 rounded-xl bg-vote px-4 py-3 text-white">
          {counted ? "查看选票" : "确认选票"}
          <ChevronUp size={16} />
        </span>
      </button>
    </div>
  );
}

/** The ballot sits beside the list on wide screens and opens from a bottom bar on narrow ones. */
export function Ballot({
  vote,
  links,
  onShowRanking,
}: {
  vote: AnnualVote;
  links: VoteLinks;
  onShowRanking: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const close = () => dialog.current?.close();

  return (
    <>
      <aside className="sticky top-20 hidden max-h-[calc(100dvh-5.25rem)] overflow-y-auto rounded-[20px] lg:block">
        <BallotPanel vote={vote} links={links} onShowRanking={onShowRanking} />
      </aside>
      {(vote.open || vote.voted) && (
        <BallotBar
          vote={vote}
          onOpen={() => {
            setExpanded(true);
            dialog.current?.showModal();
          }}
        />
      )}
      <dialog
        aria-label="我的选票"
        ref={dialog}
        onClose={(event) => {
          // The share dialog lives inside this one, and React bubbles its close event here.
          if (event.target === event.currentTarget) setExpanded(false);
        }}
        className="m-auto max-h-[94dvh] w-[min(92vw,395px)] rounded-[20px] bg-white text-ink outline-none backdrop:bg-black/40"
      >
        {expanded && (
          <BallotPanel
            vote={vote}
            links={links}
            onClose={close}
            onShowRanking={() => {
              close();
              onShowRanking();
            }}
          />
        )}
      </dialog>
      {vote.notice && (
        <div
          role="status"
          className="pointer-events-none fixed inset-x-0 bottom-[9rem] z-40 mx-auto w-fit max-w-[92vw] rounded-full bg-charcoal px-5 py-3 text-sm font-medium text-white shadow-lg md:bottom-24 lg:bottom-8"
        >
          {vote.notice}
        </div>
      )}
    </>
  );
}
