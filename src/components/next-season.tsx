import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { SeasonPreview } from "@/domain";
import { shortDate } from "@/lib/format";
import { orderByPremiere } from "@/lib/home-ordering";
import { bangumiCoverUrl } from "@/lib/media-url";
import { seasonVideo } from "@/lib/season-videos";
import { cn, textButton } from "@/lib/ui";
import { CoverImage } from "./cover-image";
import { SeasonVideoFeature } from "./season-video-feature";
import { SectionHeading } from "./section-heading";

export function NextSeason({
  preview: { season, anime },
  viewerTimeZone,
  now,
}: {
  preview: SeasonPreview;
  viewerTimeZone: string;
  now: Date;
}) {
  const video = seasonVideo(season);

  return (
    <section className="mt-10 md:mt-12">
      <SectionHeading
        eyebrow="下季预告"
        title={`${season.label} · ${shortDate(season.startsOn)}开季`}
        action={
          <Link to="/season/$slug" params={{ slug: season.slug }} className={textButton}>
            全部 {anime.length} 部 <ArrowRight size={14} />
          </Link>
        }
      />
      {video && (
        <SeasonVideoFeature
          video={video}
          season={season}
          anime={anime}
          viewerTimeZone={viewerTimeZone}
          now={now}
        />
      )}
      {/* On wide screens the video already lists these works. */}
      <ul
        className={cn(
          "scrollbar-hidden -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-8 md:gap-4 md:overflow-visible md:px-0",
          video && "mt-5 lg:hidden",
        )}
      >
        {orderByPremiere(anime)
          .slice(0, 8)
          .map((work) => (
            <li key={work.id} className="w-28 shrink-0 snap-start md:w-auto">
              <Link
                to="/anime/$slug"
                params={{ slug: work.slug }}
                className="group block rounded-lg outline-offset-4"
              >
                <CoverImage
                  className="aspect-[3/4] w-full rounded-lg ring-1 ring-black/[0.06]"
                  src={bangumiCoverUrl(work.coverUrl, 400)}
                  alt=""
                />
                <span className="mt-2 block text-xs text-accent tabular-nums">
                  {shortDate(work.premiereAt, viewerTimeZone)}首播
                </span>
                <span className="mt-0.5 line-clamp-2 text-[13px] leading-[18px] font-semibold group-hover:text-accent">
                  {work.titleZh}
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </section>
  );
}
