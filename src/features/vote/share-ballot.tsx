import { Copy, Download, Link2, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { bySubject, voteYear } from "@/domain/annual-vote";
import { pageUrl } from "@/lib/seo";

type Card = { file: File; url: string };

const link = pageUrl(`/vote/${voteYear}`);
const fileName = `yuriseason-${voteYear}.png`;

/** Phones get the system share sheet. On a computer, pasting the picture is quicker. */
function hasShareSheet(file: File) {
  return (
    matchMedia("(pointer: coarse)").matches && Boolean(navigator.canShare?.({ files: [file] }))
  );
}

export function ShareBallot({ picks, className }: { picks: number[]; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [status, setStatus] = useState("");
  const nominees = picks.map((id) => bySubject.get(id)!);

  useEffect(() => {
    if (card) return () => URL.revokeObjectURL(card.url);
  }, [card]);

  async function open() {
    dialog.current?.showModal();
    setStatus("");
    if (card) return;

    try {
      const { drawShareCard } = await import("./share-card");
      const blob = await drawShareCard(nominees);
      const file = new File([blob], fileName, { type: blob.type });
      setCard({ file, url: URL.createObjectURL(file) });
    } catch {
      setStatus("图片生成失败，请关闭后重试。");
    }
  }

  async function share({ file }: Card) {
    try {
      await navigator.share({ files: [file], text: `我的 ${voteYear} 年度动画 ${link}` });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus("没能打开分享，请先保存图片。");
    }
  }

  async function copyImage({ file }: Card) {
    try {
      await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
      setStatus("图片已复制，可以直接粘贴");
    } catch {
      setStatus("浏览器不允许复制图片，请改用保存图片。");
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("链接已复制");
    } catch {
      setStatus(`复制失败，投票地址是 ${link}`);
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={() => void open()}>
        <Share2 size={16} />
        分享选票
      </button>
      <dialog
        ref={dialog}
        aria-label="分享选票"
        className="m-auto max-h-[94dvh] w-[min(92vw,440px)] rounded-[20px] bg-white p-5 text-ink backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">分享选票</h2>
          <button
            type="button"
            aria-label="关闭分享"
            className="rounded-full bg-raised p-2"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        {card ? (
          <>
            <img
              src={card.url}
              alt={`我的 ${voteYear} 年度动画：${nominees.map((item) => item.title).join("、")}`}
              className="mx-auto mt-4 aspect-2/3 max-h-[62dvh] rounded-2xl"
            />
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm font-bold">
              {hasShareSheet(card.file) ? (
                <button
                  type="button"
                  onClick={() => void share(card)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-vote py-3 text-white transition hover:bg-vote-deep"
                >
                  <Share2 size={16} />
                  分享图片
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void copyImage(card)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-vote py-3 text-white transition hover:bg-vote-deep"
                >
                  <Copy size={16} />
                  复制图片
                </button>
              )}
              <a
                href={card.url}
                download={fileName}
                className="flex items-center justify-center gap-2 rounded-xl bg-accent-soft py-3 text-accent transition hover:bg-vote-line"
              >
                <Download size={16} />
                保存图片
              </a>
            </div>
            <button
              type="button"
              onClick={() => void copyLink()}
              className="mx-auto mt-3 flex items-center gap-1.5 p-1 text-xs text-muted hover:text-accent"
            >
              <Link2 size={14} />
              复制投票链接
            </button>
          </>
        ) : (
          !status && (
            <p className="mx-auto mt-4 grid aspect-2/3 max-h-[62dvh] animate-pulse place-items-center rounded-2xl bg-vote-soft text-sm text-muted">
              正在生成图片…
            </p>
          )
        )}
        <p role="status" className="mt-2 text-center text-xs text-muted empty:hidden">
          {status}
        </p>
      </dialog>
    </>
  );
}
