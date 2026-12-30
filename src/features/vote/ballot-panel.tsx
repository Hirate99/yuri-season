import { ArrowUp, CircleCheck, Heart, TicketCheck, Trophy, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { CoverImage } from "@/components/cover-image";
import { bySubject, voteLimit, type Nominee } from "@/domain/annual-vote";
import { cn } from "@/lib/ui";
import { coverUrl, NomineeTitle, type VoteLinks } from "./nominee";
import { ShareBallot } from "./share-ballot";
import type { AnnualVote } from "./use-annual-vote";

const button =
  "flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition";
const primary = cn(button, "bg-vote text-white hover:bg-vote-deep");
const secondary = cn(button, "bg-accent-soft text-accent hover:bg-vote-line");
const quiet = "p-1 text-xs text-muted";
const iconButton = "rounded-full p-1.5 text-muted hover:bg-white hover:text-ink";

type PanelProps = {
  vote: AnnualVote;
  links: VoteLinks;
  onShowRanking: () => void;
  onClose?: () => void;
};

function PickRow({ item, links, action }: { item: Nominee; links: VoteLinks; action?: ReactNode }) {
  return (
    <li className="flex h-16 items-center gap-3 rounded-xl bg-vote-soft py-1.5 pr-2 pl-1.5">
      <CoverImage src={coverUrl(item)} alt="" className="h-full w-10 shrink-0 rounded-lg" />
      <NomineeTitle item={item} links={links} className="flex-1 text-[13px] font-semibold" />
      {action}
    </li>
  );
}

function ErrorMessage({ children }: { children?: string }) {
  if (!children) return null;

  return (
    <p role="alert" className="mt-3 text-sm leading-5 text-red-700">
      {children}
    </p>
  );
}

/** Choosing and submitting: a first ballot, or changes to a saved one. */
function BallotForm({
  vote,
  links,
  onDone,
}: {
  vote: AnnualVote;
  links: VoteLinks;
  onDone: () => void;
}) {
  const { picks, voted, dirty, disabled, pending } = vote;
  const ready = !disabled && dirty && picks.length > 0;

  async function submit() {
    if (await vote.submit()) onDone();
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) void submit();
      }}
    >
      <ul className="space-y-2 px-5 py-4">
        {picks.map((id, index) => {
          const item = bySubject.get(id)!;

          return (
            <PickRow
              key={id}
              item={item}
              links={links}
              action={
                <span className="flex">
                  {index > 0 && (
                    <button
                      type="button"
                      disabled={disabled}
                      aria-label={`把${item.title}移到第一位`}
                      title="移到第一位"
                      className={iconButton}
                      onClick={() => vote.moveToFront(id)}
                    >
                      <ArrowUp size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`移除${item.title}`}
                    className={iconButton}
                    onClick={() => vote.toggle(id)}
                  >
                    <X size={16} />
                  </button>
                </span>
              }
            />
          );
        })}
        {Array.from({ length: voteLimit - picks.length }, (_, index) => (
          <li
            key={index}
            className="flex h-16 items-center gap-3 rounded-xl border border-dashed border-[#dbd6e6] bg-[#fbfafd] px-4 text-[13px] text-[#81788e]"
          >
            <Heart size={19} className="text-[#c5bbd5]" />
            候选位 {picks.length + index + 1}
          </li>
        ))}
      </ul>
      {picks.length > 1 && (
        <p className="px-5 pb-3 text-center text-xs text-muted">
          第一部放在分享图正中，顺序不影响计票
        </p>
      )}
      <div className="border-t border-dashed border-vote-line p-5">
        <button type="submit" disabled={!ready} className={primary}>
          <Heart size={16} fill="currentColor" />
          {pending ? "提交中…" : voted ? "保存修改" : "提交选票"}
        </button>
        <div className="mt-3 text-center text-xs text-muted">
          {voted ? (
            <button
              type="button"
              disabled={disabled}
              className={cn(quiet, "hover:text-accent")}
              onClick={() => {
                vote.discard();
                onDone();
              }}
            >
              取消修改
            </button>
          ) : picks.length ? (
            "尚未提交 · 提交后仍可修改"
          ) : (
            "无需登录 · 提交后可修改"
          )}
        </div>
        <ErrorMessage>{vote.error}</ErrorMessage>
      </div>
    </form>
  );
}

function WithdrawConfirm({ vote, onDone }: { vote: AnnualVote; onDone: (done: boolean) => void }) {
  return (
    <div className="mt-4 text-sm">
      <p>撤回后，这张选票将不再计入排行。</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={vote.disabled}
          className={cn(button, "bg-raised")}
          onClick={() => onDone(false)}
        >
          取消
        </button>
        <button
          type="button"
          disabled={vote.disabled}
          className={cn(button, "bg-red-700 text-white")}
          onClick={async () => {
            if (await vote.withdraw()) onDone(true);
          }}
        >
          确认撤回
        </button>
      </div>
    </div>
  );
}

/** A counted ballot. Deliberately not a disabled form: the visitor is done here. */
function BallotReceipt({
  vote,
  links,
  onEdit,
  onShowRanking,
  onClose,
}: PanelProps & { onEdit: () => void }) {
  const [withdrawing, setWithdrawing] = useState(false);

  return (
    <div className="p-5">
      <div className="flex items-center gap-3 rounded-xl bg-[#e9f7f0] px-4 py-3 text-[#1f6b4c]">
        <CircleCheck size={24} className="shrink-0" />
        <div>
          <p className="font-bold">已投票</p>
          <p className="text-xs leading-5">你的 {vote.saved.length} 票已计入排行</p>
        </div>
      </div>
      <ul className="mt-3 space-y-2">
        {vote.saved.map((id) => (
          <PickRow key={id} item={bySubject.get(id)!} links={links} />
        ))}
      </ul>
      {withdrawing ? (
        <WithdrawConfirm
          vote={vote}
          onDone={(done) => {
            setWithdrawing(false);
            if (done) onClose?.();
          }}
        />
      ) : (
        <>
          <div className="mt-4 space-y-2">
            <button type="button" className={primary} onClick={onShowRanking}>
              <Trophy size={16} />
              查看排行
            </button>
            <ShareBallot picks={vote.saved} className={secondary} />
          </div>
          {vote.open && (
            <div className="mt-3 flex items-center justify-center gap-4">
              <button type="button" className={cn(quiet, "hover:text-accent")} onClick={onEdit}>
                修改选票
              </button>
              <button
                type="button"
                className={cn(quiet, "hover:text-red-700")}
                onClick={() => setWithdrawing(true)}
              >
                撤回选票
              </button>
            </div>
          )}
        </>
      )}
      <ErrorMessage>{vote.error}</ErrorMessage>
    </div>
  );
}

function VotingClosed({ onShowRanking }: Pick<PanelProps, "onShowRanking">) {
  return (
    <div className="p-5 text-center">
      <p className="py-4 text-sm text-muted">投票已截止，这个浏览器没有投过票。</p>
      <button type="button" className={primary} onClick={onShowRanking}>
        <Trophy size={16} />
        查看排行
      </button>
    </div>
  );
}

export function BallotPanel(props: PanelProps) {
  const { vote, links, onShowRanking, onClose } = props;
  const [editing, setEditing] = useState(false);

  return (
    <section
      aria-label="我的选票"
      className="rounded-[20px] border border-vote-line bg-white shadow-[0_8px_30px_-14px_#51369130]"
    >
      <div className="flex items-center gap-2 border-b border-vote-line px-5 py-4">
        <TicketCheck size={21} className="text-vote" />
        <h2 className="text-lg font-bold">我的选票</h2>
        <span aria-live="polite" className="ml-auto text-sm font-bold text-muted">
          <span className="text-lg text-accent">{vote.picks.length}</span> / {voteLimit}
        </span>
        {onClose && (
          <button type="button" aria-label="关闭选票" className="ml-2 p-1" onClick={onClose}>
            <X size={18} />
          </button>
        )}
      </div>
      {vote.voted && !vote.dirty && !editing ? (
        <BallotReceipt {...props} onEdit={() => setEditing(true)} />
      ) : vote.open ? (
        <BallotForm vote={vote} links={links} onDone={() => setEditing(false)} />
      ) : (
        <VotingClosed onShowRanking={onShowRanking} />
      )}
    </section>
  );
}
