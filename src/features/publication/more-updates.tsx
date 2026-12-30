import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { FeedItem } from "@/domain";
import { FeedTitle } from "@/components/feed-parts";
import { useViewerTimeZone } from "@/hooks/use-viewer-timezone";
import { contentLabel, shortDate } from "@/lib/format";

/** Other recent news about the same work. */
export function MoreUpdates({ items, animeSlug }: { items: FeedItem[]; animeSlug: string }) {
  const timeZone = useViewerTimeZone() ?? "Asia/Tokyo";

  return (
    <section className="mt-14" aria-labelledby="more-updates-heading">
      <header className="mb-2 flex items-center justify-between gap-4">
        <h2 id="more-updates-heading" className="min-w-0 truncate text-lg font-bold">
          这部作品的其他动态
        </h2>
        <Link
          className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-accent"
          to="/feed"
          search={{ anime: animeSlug }}
        >
          全部
          <ArrowRight size={14} />
        </Link>
      </header>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li
            key={item.id}
            className="group relative py-3.5 sm:grid sm:grid-cols-[72px_minmax(0,1fr)_auto] sm:items-baseline sm:gap-x-4"
          >
            <time className="text-xs text-muted tabular-nums" dateTime={item.publishedAt}>
              {shortDate(item.publishedAt, timeZone)}
            </time>
            <span className="ml-2.5 text-xs text-muted sm:order-last sm:ml-0">
              {contentLabel(item.contentClass)}
            </span>
            <h3 className="mt-0.5 text-[15px] leading-6 font-medium sm:mt-0">
              <FeedTitle item={item} />
            </h3>
          </li>
        ))}
      </ul>
    </section>
  );
}
