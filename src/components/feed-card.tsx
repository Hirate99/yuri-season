import type { FeedItem } from "@/domain";
import { cn } from "@/lib/ui";
import {
  FeedMeta,
  FeedPreview,
  feedPreviewUrl,
  FeedSource,
  FeedSummary,
  FeedTitle,
} from "./feed-parts";
import { LocalDateTime } from "./local-date-time";

/** News in a grid of cards, on the homepage and on the page of a work. */
export function FeedCard({
  item,
  showWork = true,
}: {
  item: FeedItem;
  /** Off on the page of the work itself. */
  showWork?: boolean;
}) {
  const preview = feedPreviewUrl(item);

  return (
    <article className="group surface relative flex h-full flex-col p-4 shadow-[0_2px_6px_rgba(37,35,43,0.025),0_12px_28px_-16px_rgba(105,83,168,0.16)] transition-[border-color,box-shadow] duration-200 hover:border-accent/25 hover:shadow-[0_2px_8px_rgba(37,35,43,0.035),0_14px_32px_-16px_rgba(105,83,168,0.24)]">
      <div className="flex min-h-7 items-center justify-between gap-3">
        <FeedMeta item={item} showWork={showWork} />
        <LocalDateTime className="shrink-0 text-xs text-muted" value={item.publishedAt} />
      </div>
      <div
        className={cn(
          "mt-2 mb-3 grid grid-rows-[min-content_1fr] items-start gap-x-3 gap-y-2",
          preview && "grid-cols-[minmax(0,1fr)_96px] md:grid-cols-[minmax(0,1fr)_72px]",
        )}
      >
        <h3 className="min-w-0 text-[15px] leading-[22px] font-semibold md:text-base md:leading-6">
          <FeedTitle item={item} />
        </h3>
        <FeedSummary item={item} className="col-start-1 row-start-2 text-[13px] leading-[22px]" />
        {preview && (
          <FeedPreview
            src={preview}
            className="col-start-2 row-[1/3] mt-0.5 aspect-[4/3] self-start rounded-lg"
          />
        )}
      </div>
      <footer className="mt-auto">
        <FeedSource item={item} />
      </footer>
    </article>
  );
}
