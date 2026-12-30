import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import type { CatalogResponse, FeedResponse, SeasonPreview } from "@/domain";
import { AnimeCard } from "@/components/anime-card";
import { FeedCard } from "@/components/feed-card";
import { HomeCalendar } from "@/components/home-calendar";
import { NextSeason } from "@/components/next-season";
import { SectionHeading } from "@/components/section-heading";
import { SeasonHero } from "@/components/season-hero";
import { SeasonVideoFeature } from "@/components/season-video-feature";
import { useViewerTimeZone } from "@/hooks/use-viewer-timezone";
import { orderByBroadcastFromToday } from "@/lib/home-ordering";
import { seasonHasEnded } from "@/lib/season-presentation";
import { homeSeasonVideo, seasonVideo } from "@/lib/season-videos";
import { cn, page, textButton } from "@/lib/ui";

const columnClasses = {
  lg: { 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" },
  xl: { 5: "xl:grid-cols-5", 6: "xl:grid-cols-6", 7: "xl:grid-cols-7" },
} as const;

/** Picks the column count that leaves the fewest gaps in the last row. */
function fullestColumns<T extends number>(count: number, choices: readonly T[]): T {
  const gaps = (columns: number) => (columns - (count % columns)) % columns;

  return choices.reduce((best, columns) => (gaps(columns) < gaps(best) ? columns : best));
}

export function HomePage({
  catalog,
  nextSeason,
  feed,
  seasonSlug,
  viewerTimeZone,
  renderedAt,
}: {
  catalog: CatalogResponse;
  nextSeason?: SeasonPreview | null;
  feed: FeedResponse | null;
  seasonSlug?: string;
  viewerTimeZone?: string;
  renderedAt?: string;
}) {
  useEffect(() => {
    if (seasonSlug || window.location.hash !== "#works") return;

    const [navigation] = performance.getEntriesByType(
      "navigation",
    ) as PerformanceNavigationTiming[];
    if (navigation?.type !== "reload") return;

    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [seasonSlug]);

  // The server guesses from the IP address. The device setting wins once it is known.
  const timeZone = useViewerTimeZone() ?? viewerTimeZone ?? "Asia/Tokyo";
  const now = new Date(renderedAt ?? catalog.generatedAt);

  const worksAnime = seasonSlug
    ? catalog.anime
    : orderByBroadcastFromToday(catalog.anime, timeZone, now);

  const video = seasonSlug ? seasonVideo(catalog.season) : homeSeasonVideo(catalog.season, now);
  const stillAiring = worksAnime.some((anime) => anime.status !== "finished");

  return (
    <div className={page}>
      <SeasonHero
        season={catalog.season}
        count={catalog.anime.length}
        archived={Boolean(seasonSlug) && seasonHasEnded(catalog.season, now)}
        anime={worksAnime}
        viewerTimeZone={timeZone}
        now={now}
      />

      {!seasonSlug && (
        <HomeCalendar
          catalog={catalog}
          nextSeason={nextSeason}
          viewerTimeZone={timeZone}
          renderedAt={renderedAt ?? catalog.generatedAt}
        />
      )}

      {nextSeason && <NextSeason preview={nextSeason} viewerTimeZone={timeZone} now={now} />}

      {video && (
        <SeasonVideoFeature
          className="mt-10 md:mt-12"
          video={video}
          season={catalog.season}
          anime={catalog.anime}
          viewerTimeZone={timeZone}
          now={now}
        />
      )}

      <section id="works" className="mt-10 md:mt-12">
        <SectionHeading
          title="作品"
          action={
            !seasonSlug &&
            stillAiring && <span className="text-xs text-muted">从今天起 · 按放送时间</span>
          }
        />
        <div
          className={cn(
            "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6",
            columnClasses.lg[fullestColumns(worksAnime.length, [5, 4])],
            columnClasses.xl[fullestColumns(worksAnime.length, [6, 7, 5])],
          )}
        >
          {worksAnime.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} viewerTimeZone={timeZone} now={now} />
          ))}
        </div>
      </section>

      {!seasonSlug && (
        <section className="mt-12 md:mt-14">
          <SectionHeading
            title="最近更新"
            action={
              <Link to="/feed" className={textButton}>
                全部 <ArrowRight size={14} />
              </Link>
            }
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {feed?.items.map((item) => (
              <FeedCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
