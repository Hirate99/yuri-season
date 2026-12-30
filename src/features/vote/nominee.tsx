import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Star } from "lucide-react";
import type { Nominee } from "@/domain/annual-vote";
import { cn } from "@/lib/ui";

/** Slugs of the nominees that have a page on this site, by nominee ID. */
export type VoteLinks = Record<number, string>;

export function coverUrl(item: Nominee): string {
  return `https://lain.bgm.tv/r/400/pic/cover/l/${item.cover}`;
}

function subjectUrl(item: Nominee): string {
  return `https://bgm.tv/subject/${item.id}`;
}

export function NomineeTitle({
  item,
  links,
  className,
}: {
  item: Nominee;
  links: VoteLinks;
  className?: string;
}) {
  const slug = links[item.id];
  const style = cn("line-clamp-2 text-sm leading-5 font-bold", className);
  const props = {
    className: cn(style, "hover:text-accent hover:underline"),
    target: "_blank",
    rel: "noreferrer",
  };
  if (slug)
    return (
      <Link to="/anime/$slug" params={{ slug }} {...props} title={`${item.title} · 站内详情`}>
        {item.title}
        <ArrowUpRight className="ml-0.5 inline text-accent" size={14} />
      </Link>
    );
  if (!item.id) return <span className={style}>{item.title}</span>;
  return (
    <a href={subjectUrl(item)} {...props} title={`${item.title} · Bangumi`}>
      {item.title}
    </a>
  );
}

export function Rating({ item }: { item: Nominee }) {
  const { rating } = item;
  if (!rating) return <span className="mt-1 block text-xs leading-5 text-muted">暂无评分</span>;
  const score = rating.score.toFixed(1);
  const total = rating.total.toLocaleString("zh-CN");
  return (
    <a
      href={subjectUrl(item)}
      target="_blank"
      rel="noreferrer"
      title={`${item.title} · Bangumi 评分，2026 年 12 月 30 日`}
      aria-label={`${item.title}，Bangumi ${score} 分，${total} 人评分`}
      className="mt-1 flex w-fit flex-wrap items-center gap-x-1 text-xs leading-5 text-muted hover:underline"
    >
      <span className="text-[11px] font-semibold">BGM</span>
      <Star aria-hidden size={12} fill="currentColor" className="text-[#e9a22e]" />
      <b className="text-sm font-bold tabular-nums text-[#a25c09]">{score}</b>
      <span className="ml-0.5">{total} 人</span>
    </a>
  );
}
