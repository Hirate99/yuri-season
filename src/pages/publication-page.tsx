import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";

import type { PublicationDetailResponse } from "@/domain";
import { DateMark } from "@/components/date-mark";
import { FeedMeta, FeedSource } from "@/components/feed-parts";
import { LocalDateTime } from "@/components/local-date-time";
import { PublicationMediaCarousel } from "@/components/publication-media-carousel";
import { MoreUpdates } from "@/features/publication/more-updates";
import { PublicationBody } from "@/features/publication/publication-body";
import { PublicationSidebar } from "@/features/publication/publication-sidebar";
import { useViewerTimeZone } from "@/hooks/use-viewer-timezone";
import { clockTime } from "@/lib/format";
import { page } from "@/lib/ui";
import { titleWithinWork } from "@/lib/work-title";

const backClass =
  "-ml-1 inline-flex h-9 items-center gap-1.5 px-1 text-[13px] font-medium text-muted transition hover:text-ink";

export function PublicationPage({
  data,
  onBack,
  backLabel = "返回情报",
}: {
  data: PublicationDetailResponse;
  onBack?: () => void;
  backLabel?: string;
}) {
  const { item, document, assets, corrections, moreUpdates } = data;
  const timeZone = useViewerTimeZone() ?? "Asia/Tokyo";
  const [now] = useState(() => new Date());

  return (
    <div className={page}>
      {onBack ? (
        <button className={backClass} type="button" onClick={onBack}>
          <ArrowLeft size={15} />
          {backLabel}
        </button>
      ) : (
        <Link className={backClass} to="/feed">
          <ArrowLeft size={15} />
          返回情报
        </Link>
      )}

      <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-[88px_minmax(0,1fr)_264px] lg:gap-x-8">
        <time
          className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
          dateTime={item.publishedAt}
        >
          <DateMark date={new Date(item.publishedAt)} timeZone={timeZone} now={now}>
            <span className="mt-1 block text-xs text-muted tabular-nums">
              {clockTime(item.publishedAt, timeZone)}
            </span>
          </DateMark>
        </time>

        <article className="min-w-0">
          <header>
            <FeedMeta item={item} />
            <h1 className="mt-2.5 text-2xl leading-[1.35] font-bold tracking-tight text-pretty wrap-anywhere md:text-[32px] lg:text-4xl lg:leading-[1.3]">
              {titleWithinWork(item.title, item.animeTitle)}
            </h1>
            <div className="mt-2.5 flex min-w-0 items-center gap-2.5 text-xs text-muted">
              <LocalDateTime className="shrink-0 lg:hidden" value={item.publishedAt} />
              <FeedSource item={item} />
            </div>
            <p className="mt-3 text-base leading-7 text-ink/80 md:text-[17px] md:leading-8">
              {item.summary}
            </p>
          </header>

          <PublicationMediaCarousel assets={assets} media={item.media} fallbackAlt={item.title} />
          <PublicationBody document={document} sourceUrl={item.url} />

          {corrections.length > 0 && (
            <section className="mt-10 rounded-2xl bg-[#fff7f8] p-5">
              <h2 className="text-sm font-semibold text-[#863a50]">更正记录</h2>
              <ul className="mt-2.5 space-y-2 text-[13px] leading-6 text-[#775c65]">
                {corrections.map((correction) => (
                  <li key={`${correction.createdAt}:${correction.reason}`}>
                    <LocalDateTime value={correction.createdAt} /> · {correction.reason}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>

        <PublicationSidebar item={item} document={document} />

        {moreUpdates.length > 0 && item.animeSlug && (
          <div className="min-w-0 lg:col-start-2">
            <MoreUpdates items={moreUpdates} animeSlug={item.animeSlug} />
          </div>
        )}
      </div>
    </div>
  );
}
