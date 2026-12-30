import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import type { Discussion, FeedItem, MediaItem } from "@/domain";
import { CoverImage } from "@/components/cover-image";
import { EmptyState } from "@/components/empty-state";
import { FeedCard } from "@/components/feed-card";
import { SectionHeading } from "@/components/section-heading";
import { shortDate } from "@/lib/format";
import { RssSubscribe } from "@/components/rss-subscribe";
import { textButton } from "@/lib/ui";

const PICTURE_COUNT = 8;
const LINK_COUNT = 6;

export function UpdatesSection({
  items,
  animeSlug,
  animeTitle,
  total,
}: {
  items: FeedItem[];
  animeSlug: string;
  animeTitle: string;
  total: number;
}) {
  return (
    <section id="updates">
      <SectionHeading
        title="相关动态"
        action={
          <div className="flex items-center gap-3">
            <RssSubscribe search={{ anime: animeSlug }} animeTitle={animeTitle} />
            {total > 0 && (
              <Link
                className="text-sm font-semibold text-accent"
                to="/feed"
                search={{ anime: animeSlug }}
              >
                全部 {total} 条 →
              </Link>
            )}
          </div>
        }
      />
      {items.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2 max-md:[&>article:nth-child(n+3)]:hidden">
          {items.map((item) => (
            <FeedCard key={item.id} item={item} showWork={false} />
          ))}
        </div>
      ) : (
        <EmptyState title="暂无动态" detail="" />
      )}
    </section>
  );
}

function canPreview(item: MediaItem): item is MediaItem & { previewUrl: string } {
  return Boolean(
    item.previewUrl && item.presentationMode !== "link_only" && item.spoilerLevel !== "major",
  );
}

function MediaCaption({ item }: { item: MediaItem }) {
  return (
    <span className="min-w-0">
      <strong className="line-clamp-2 text-xs leading-5 font-semibold group-hover:text-accent">
        {item.title}
      </strong>
      <span className="mt-0.5 block truncate text-[11px] text-muted">
        {item.creatorName} · {shortDate(item.publishedAt, "Asia/Tokyo")}
      </span>
    </span>
  );
}

export function MediaSection({ media }: { media: MediaItem[] }) {
  const [showAll, setShowAll] = useState(false);
  if (media.length === 0) return null;

  const pictures = media.filter(canPreview);
  const links = media.filter((item) => !canPreview(item));
  const visiblePictures = showAll ? pictures : pictures.slice(0, PICTURE_COUNT);
  const visibleLinks = showAll ? links : links.slice(0, LINK_COUNT);

  return (
    <section id="media">
      <SectionHeading title="相关创作" />
      {visiblePictures.length > 0 && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
          {visiblePictures.map((item) => (
            <a
              key={item.id}
              href={item.originalUrl}
              target="_blank"
              rel="noreferrer"
              className="group min-w-0"
            >
              <CoverImage
                className="mb-2.5 aspect-square rounded-xl ring-1 ring-black/[0.06]"
                src={item.previewUrl}
                alt=""
                fallback={
                  <span className="grid h-full place-items-center text-xs text-muted">
                    查看原图
                  </span>
                }
              />
              <MediaCaption item={item} />
            </a>
          ))}
        </div>
      )}
      {visibleLinks.length > 0 && (
        <ul className="mt-8 grid gap-x-6 first:mt-0 md:grid-cols-2">
          {visibleLinks.map((item) => (
            <li key={item.id} className="min-w-0 border-t border-line">
              <a
                href={item.originalUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start justify-between gap-4 py-3"
              >
                <MediaCaption item={item} />
                <ArrowUpRight size={14} className="mt-1 shrink-0 text-muted" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {visiblePictures.length + visibleLinks.length < media.length && (
        <div className="mt-6 text-center">
          <button type="button" className={textButton} onClick={() => setShowAll(true)}>
            显示全部 {media.length} 件
          </button>
        </div>
      )}
    </section>
  );
}

export function DiscussionsSection({ discussions }: { discussions: Discussion[] }) {
  if (discussions.length === 0) return null;

  return (
    <section id="discussions">
      <SectionHeading title="站外讨论" />
      <div className="grid gap-3 md:grid-cols-2">
        {discussions.map((thread) => (
          <a
            className="surface grid grid-cols-[1fr_auto] items-center gap-3 p-4 text-sm transition hover:border-accent/30 hover:text-accent"
            key={thread.id}
            href={thread.url}
            target="_blank"
            rel="noreferrer"
          >
            <span>
              <span className="mb-1 block text-xs text-muted">{thread.platform}</span>
              <strong className="font-medium">{thread.title}</strong>
              {thread.note && (
                <small className="mt-1 block text-xs text-muted">{thread.note}</small>
              )}
            </span>
            <ArrowUpRight size={14} />
          </a>
        ))}
      </div>
    </section>
  );
}
