import type { FeedItem } from "@/domain";
import { DateMark } from "@/components/date-mark";
import {
  FeedMeta,
  FeedPreview,
  feedPreviewUrl,
  FeedSource,
  FeedSummary,
  FeedTitle,
} from "@/components/feed-parts";
import { relativeDay, type FeedDay as Day } from "@/lib/feed-days";
import { clockTime } from "@/lib/format";
import { cn } from "@/lib/ui";

function FeedRow({ item, timeZone }: { item: FeedItem; timeZone: string }) {
  const preview = feedPreviewUrl(item);

  return (
    <article
      className={cn(
        "group relative grid grid-rows-[auto_auto_1fr_auto] gap-x-4 border-t border-line py-5 first:border-t-0 first:pt-0 sm:gap-x-8 md:py-6",
        preview && "grid-cols-[minmax(0,1fr)_112px] sm:grid-cols-[minmax(0,1fr)_200px]",
      )}
    >
      <div className={cn("min-w-0", preview && "col-span-2 sm:col-span-1")}>
        <FeedMeta item={item} />
      </div>
      <h3 className="col-start-1 mt-1.5 text-base leading-6 font-semibold text-pretty md:text-lg md:leading-7">
        <FeedTitle item={item} preserveFeedContext />
      </h3>
      <FeedSummary
        item={item}
        className="col-start-1 mt-1 text-[13px] leading-5 md:mt-1.5 md:text-sm md:leading-6"
      />
      {preview && (
        <FeedPreview
          src={preview}
          className="col-start-2 row-[2/4] mt-2.5 aspect-[4/3] self-start rounded-xl sm:row-[1/5] sm:mt-0 sm:aspect-[3/2]"
        />
      )}
      <footer
        className={cn(
          "mt-1.5 grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2.5",
          preview && "col-span-2 sm:col-span-1 sm:col-start-1",
        )}
      >
        <time className="text-xs text-muted tabular-nums" dateTime={item.publishedAt}>
          {clockTime(item.publishedAt, timeZone)}
        </time>
        <FeedSource item={item} />
      </footer>
    </article>
  );
}

/** One date of the timeline. On wide screens the date stays beside its news while scrolling. */
export function FeedDay({ day, timeZone, now }: { day: Day; timeZone: string; now: Date }) {
  const relative = relativeDay(day, timeZone, now);

  return (
    <section className="pb-6 md:pb-8 lg:grid lg:grid-cols-[88px_minmax(0,1fr)] lg:gap-x-8">
      <h2 className="mb-4 lg:sticky lg:top-24 lg:mb-0 lg:self-start">
        <DateMark date={new Date(day.items[0]!.publishedAt)} timeZone={timeZone} now={now}>
          {relative && (
            <span className="text-xs font-semibold text-accent lg:mt-1 lg:block">{relative}</span>
          )}
        </DateMark>
      </h2>
      <div className="min-w-0">
        {day.items.map((item) => (
          <FeedRow key={item.id} item={item} timeZone={timeZone} />
        ))}
      </div>
    </section>
  );
}
