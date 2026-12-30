import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import type { FeedItem, PublicationDocument } from "@/domain";
import { CoverImage } from "@/components/cover-image";
import { LocalDateTime } from "@/components/local-date-time";
import { bangumiCoverUrl } from "@/lib/media-url";

function publicationWorks(item: FeedItem) {
  const related = (item.relatedAnime ?? []).filter((work) => work.slug !== item.animeSlug);
  if (!item.animeSlug || !item.animeTitle) return related;

  const own = {
    id: item.animeId ?? item.animeSlug,
    slug: item.animeSlug,
    title: item.animeTitle,
    coverUrl: item.animeCoverUrl,
  };

  return [own, ...related];
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 wrap-anywhere">{children}</dd>
    </div>
  );
}

export function PublicationSidebar({
  item,
  document,
}: {
  item: FeedItem;
  document: PublicationDocument | null;
}) {
  const works = publicationWorks(item);

  return (
    <aside className="mt-12 rounded-[24px] bg-raised p-5 lg:sticky lg:top-24 lg:mt-0 lg:self-start">
      {works.length > 0 && (
        <section className="mb-5 border-b border-line pb-5" aria-label="相关作品">
          <div className="space-y-3">
            {works.map((work) => (
              <Link
                key={work.id}
                className="group flex items-center gap-3.5"
                to="/anime/$slug"
                params={{ slug: work.slug }}
              >
                <CoverImage
                  className="aspect-[3/4] w-14 shrink-0 rounded-lg shadow-[0_10px_20px_-14px_rgba(37,35,43,0.6)]"
                  src={bangumiCoverUrl(work.coverUrl, 200)}
                  alt=""
                  fallback={<span />}
                />
                <span className="min-w-0">
                  <strong className="line-clamp-2 text-sm leading-5 font-semibold group-hover:text-accent">
                    {work.title}
                  </strong>
                  <span className="mt-1 block text-xs text-muted">查看作品</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <dl className="grid gap-3.5 text-[13px] leading-5">
        <Fact label="发布者">{document?.authorName ?? item.sourceName}</Fact>
        {document?.sourceTitle && document.sourceTitle !== item.title && (
          <Fact label="原始标题">
            <span lang={document.sourceLanguage ?? undefined}>{document.sourceTitle}</span>
          </Fact>
        )}
        {document && (
          <Fact label="本站收录">
            <LocalDateTime value={document.capturedAt} />
          </Fact>
        )}
      </dl>
      <a
        className="group mt-5 flex h-11 items-center justify-between rounded-xl bg-white px-4 text-[13px] font-semibold shadow-[0_6px_18px_-12px_rgba(37,35,43,0.4)] transition hover:text-accent"
        href={item.url}
        target="_blank"
        rel="noreferrer"
      >
        查看原文
        <ArrowUpRight
          className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          size={15}
        />
      </a>
    </aside>
  );
}
