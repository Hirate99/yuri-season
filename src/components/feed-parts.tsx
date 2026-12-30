import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { FeedItem } from "@/domain";
import { contentLabel } from "@/lib/format";
import { bangumiCoverUrl } from "@/lib/media-url";
import { cn } from "@/lib/ui";
import { titleWithinWork } from "@/lib/work-title";
import { CoverImage } from "./cover-image";

function relatedWorks(item: FeedItem) {
  const works = item.relatedAnime ?? [];

  return item.contentClass === "community_thread" && works.length > 1 ? works : [];
}

function hasMajorSpoiler(item: FeedItem): boolean {
  return item.spoilerLevel === "major" || item.media?.spoilerLevel === "major";
}

export function feedPreviewUrl(item: FeedItem): string | null {
  if (hasMajorSpoiler(item) || item.media?.presentationMode === "link_only") return null;

  return item.media?.previewUrl ?? null;
}

/** The work, the kind of news and its spoiler level. */
export function FeedMeta({ item, showWork = true }: { item: FeedItem; showWork?: boolean }) {
  const works = relatedWorks(item);
  const showsWork = showWork && works.length === 0 && Boolean(item.animeSlug);

  return (
    <div className="flex min-w-0 items-center gap-x-2.5 text-xs text-muted">
      {showsWork && item.animeSlug && (
        <Link
          className="relative z-10 inline-flex min-h-7 min-w-0 items-center gap-2 font-semibold text-ink hover:text-accent"
          to="/anime/$slug"
          params={{ slug: item.animeSlug }}
          aria-label={`作品：${item.animeTitle}`}
        >
          <CoverImage
            className="aspect-[3/4] w-5 shrink-0 rounded-[4px]"
            src={bangumiCoverUrl(item.animeCoverUrl, 100)}
            alt=""
            fallback={<span />}
          />
          <span className="truncate">{item.animeTitle}</span>
        </Link>
      )}
      <span className={cn("shrink-0", !showsWork && "font-medium text-accent")}>
        {contentLabel(item.contentClass)}
      </span>
      {works.length > 0 && <span className="shrink-0">跨作品 · {works.length} 部</span>}
      {item.spoilerLevel !== "none" || hasMajorSpoiler(item) ? (
        <span className="shrink-0">{hasMajorSpoiler(item) ? "重要剧透" : "含剧情信息"}</span>
      ) : null}
    </div>
  );
}

/** Covers the whole card or row, so the nearest positioned ancestor becomes the target. */
export function FeedTitle({
  item,
  preserveFeedContext = false,
}: {
  item: FeedItem;
  preserveFeedContext?: boolean;
}) {
  const props = {
    className:
      "after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent/50 group-hover:text-accent",
    children: titleWithinWork(item.title, item.animeTitle),
    "aria-label": `查看详情：${item.title}`,
  };

  if (item.contentClass === "community_thread") {
    return (
      <a
        {...props}
        href={item.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`打开讨论：${item.title}`}
      />
    );
  }

  return preserveFeedContext ? (
    <Link
      {...props}
      to="/feed/$id"
      params={{ id: item.id }}
      search={(previous) => previous}
      mask={{ to: "/updates/$id", params: { id: item.id }, unmaskOnReload: true }}
      resetScroll={false}
    />
  ) : (
    <Link
      {...props}
      to="/updates/$id"
      params={{ id: item.id }}
      state={{ yuriReturnToPrevious: true }}
    />
  );
}

export function FeedSummary({ item, className }: { item: FeedItem; className?: string }) {
  if (hasMajorSpoiler(item)) {
    return (
      <details className={cn("relative z-10 text-sm leading-6 text-muted", className)}>
        <summary className="w-fit cursor-pointer text-accent">展开剧透摘要</summary>
        <p className="mt-2">{item.summary}</p>
      </details>
    );
  }

  return <p className={cn("line-clamp-2 text-muted", className)}>{item.summary}</p>;
}

export function FeedPreview({ src, className }: { src: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden bg-raised ring-1 ring-black/[0.06]", className)}>
      <img
        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
        src={src}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

export function FeedSource({ item }: { item: FeedItem }) {
  const works = relatedWorks(item);

  return (
    <>
      <a
        className="relative z-10 inline-flex min-h-7 w-fit max-w-full items-center gap-1 text-xs text-muted hover:text-accent"
        href={item.url}
        target="_blank"
        rel="noreferrer"
        aria-label={`原文：${item.sourceName}`}
        title={item.sourceAccount ? `${item.sourceName} · ${item.sourceAccount}` : item.sourceName}
      >
        <span className="truncate">{item.sourceName}</span>
        <ArrowUpRight className="shrink-0" size={12} />
      </a>
      {works.length > 0 && (
        <div className="col-span-full mt-2 flex flex-wrap gap-1.5" aria-label="关联作品">
          {works.slice(0, 4).map((work) => (
            <Link
              className="relative z-10 max-w-full truncate rounded-md bg-raised px-2 py-1 text-xs text-muted hover:text-accent"
              key={work.id}
              to="/anime/$slug"
              params={{ slug: work.slug }}
            >
              {work.title}
            </Link>
          ))}
          {works.length > 4 && (
            <span className="px-2 py-1 text-xs text-muted">+{works.length - 4}</span>
          )}
        </div>
      )}
    </>
  );
}
