import { CircleHelp, X } from "lucide-react";
import { useRef } from "react";
import { candidates } from "@/domain/annual-vote";
import { voteDeadline } from "@/domain/vote-schedule";

export function RulesDialog() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="flex items-center gap-1 font-bold text-accent hover:underline"
      >
        <CircleHelp size={15} />
        投票规则
      </button>
      <dialog
        className="m-auto w-[min(92vw,440px)] rounded-2xl bg-white p-6 text-ink shadow-xl backdrop:bg-black/35"
        ref={dialog}
        aria-labelledby="rules-title"
      >
        <div className="flex items-center justify-between">
          <h2 id="rules-title" className="text-xl font-bold">
            投票规则
          </h2>
          <button
            type="button"
            aria-label="关闭规则"
            onClick={() => dialog.current?.close()}
            className="rounded-full bg-raised p-2"
          >
            <X size={18} />
          </button>
        </div>
        <div className="mt-5 space-y-4 text-sm leading-6 font-normal text-muted">
          <p>
            投票于<b className="text-ink">{voteDeadline}</b>
            截止。截止后不能再提交、修改或撤回，排行会保留。
          </p>
          <p>
            每张选票选 1 至 3 部，每部计 1
            票，顺序不影响分数，只决定哪一部放在分享图正中。同票并列，票数占比按投给该作品的选票数除以总选票数计算。
          </p>
          <p>
            无需登录。只有本浏览器能查看和修改这张选票，排行不展示个人信息。提交修改会替换旧票，也可以撤回。
          </p>
          <p>
            本站用 Cookie 识别浏览器。清除 Cookie
            或更换设备后，原选票仍计入结果，但无法再从新浏览器修改。
          </p>
          <p>
            本届共 {candidates.length} 部。根据{" "}
            <a
              className="font-bold text-accent underline"
              href="https://bgm.tv/anime/browser/airtime/2026"
              target="_blank"
              rel="noreferrer"
            >
              Bangumi
            </a>{" "}
            在 2026 年 12 月 30 日的收藏人数，选取每季前 20 部和全年剧场版前 20 部，合并百合季 2026
            年片单，按条目去重。BGM 评分和评分人数为同日快照，本站排行只按得票数计算。
          </p>
          <p>
            候选作品默认随机排列，每位访客看到的顺序不同。点海报选片，点片名查看详情。标有「本站」的作品可直接打开站内详情页，点评分可前往
            Bangumi。
          </p>
        </div>
      </dialog>
    </>
  );
}
