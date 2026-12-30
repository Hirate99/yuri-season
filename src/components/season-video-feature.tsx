import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CatalogAnime, Season } from "@/domain";
import { shortDate, weekdayLabel } from "@/lib/format";
import { orderByPremiere } from "@/lib/home-ordering";
import { bangumiCoverUrl } from "@/lib/media-url";
import { seasonPalettes, seasonVisualName } from "@/lib/season-presentation";
import {
  type SeasonVideo,
  startsOnItsOwn,
  videoLength,
  videoPageUrl,
  videoPlayerPermissions,
  videoPlayerUrl,
} from "@/lib/season-videos";
import { weekdayInTimeZone } from "@/lib/timezone";
import { cn } from "@/lib/ui";
import { CoverImage } from "./cover-image";

/** As many as fit beside the video. */
const LISTED_PREMIERES = 8;

function Player({ video }: { video: SeasonVideo }) {
  const frame = useRef<HTMLIFrameElement>(null);

  // The button that had the focus is gone, so hand it to the player.
  useEffect(() => frame.current?.focus(), []);

  return (
    <iframe
      ref={frame}
      className="absolute inset-0 size-full"
      src={videoPlayerUrl(video, startsOnItsOwn(navigator.userAgent))}
      title={video.title}
      allow={videoPlayerPermissions}
      allowFullScreen
      // Keeps the player from sending this page elsewhere. Its links open in a new tab.
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
    />
  );
}

/** The player is only requested once someone presses play. */
function Screen({ video }: { video: SeasonVideo }) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden bg-black">
      {playing ? (
        <Player video={video} />
      ) : (
        <button
          type="button"
          className="group absolute inset-0 focus-visible:outline-none"
          onClick={() => setPlaying(true)}
          aria-label={`播放：${video.title}`}
        >
          <CoverImage
            className="size-full bg-charcoal transition duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transform-none"
            src={video.coverUrl}
            alt=""
            fallback={<span />}
          />
          <span className="absolute inset-0 grid place-items-center bg-linear-to-t from-black/35 via-transparent to-transparent">
            <span className="grid size-14 place-items-center rounded-full bg-white/95 text-ink shadow-[0_16px_40px_-8px_rgba(0,0,0,0.6)] transition duration-300 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-white/60 motion-reduce:transform-none md:size-[72px]">
              <Play
                className="size-6 translate-x-0.5 md:size-7"
                fill="currentColor"
                strokeWidth={0}
              />
            </span>
          </span>
          <span className="absolute right-3 bottom-3 rounded-md bg-black/65 px-1.5 py-0.5 text-xs font-medium text-white tabular-nums md:right-4 md:bottom-4">
            {videoLength(video)}
          </span>
        </button>
      )}
    </div>
  );
}

function Premieres({
  anime,
  viewerTimeZone,
  now,
  accent,
}: {
  anime: CatalogAnime[];
  viewerTimeZone: string;
  now: Date;
  accent: string;
}) {
  return (
    <ol className="group/list mt-3 hidden min-h-0 flex-1 flex-col divide-y divide-white/10 lg:flex xl:mt-4">
      {orderByPremiere(anime)
        .slice(0, LISTED_PREMIERES)
        .map((work) => {
          const premiere = new Date(work.premiereAt);

          return (
            // The row under the pointer grows and the others give way and dim, so the list keeps its height.
            <li
              key={work.id}
              className="max-h-15 min-h-0 flex-1 transition-[flex-grow,max-height,border-color,opacity] duration-300 ease-out has-focus-visible:max-h-34 has-focus-visible:grow-[2.6] hover:max-h-34 group-hover/list:not-hover:opacity-60 hover:grow-[2.6] hover:border-transparent motion-reduce:transition-none [&:hover+li]:border-transparent"
            >
              <Link
                to="/anime/$slug"
                params={{ slug: work.slug }}
                className="group -mx-3 grid h-full grid-cols-[52px_minmax(0,1fr)] items-center gap-x-3 overflow-hidden rounded-xl px-3 transition-colors duration-200 hover:bg-white/12 focus-visible:bg-white/12 focus-visible:outline-white/70 xl:grid-cols-[52px_30px_minmax(0,1fr)]"
              >
                <span className="leading-4 tabular-nums">
                  <span className="block text-[13px] font-semibold" style={{ color: accent }}>
                    {shortDate(work.premiereAt, viewerTimeZone)}
                  </span>
                  <span className="hidden text-[11px] text-white/65 xl:block">
                    {premiere <= now
                      ? "已开播"
                      : weekdayLabel(weekdayInTimeZone(viewerTimeZone, premiere))}
                  </span>
                </span>
                <CoverImage
                  className="hidden aspect-[3/4] rounded-[5px] bg-white/10 transition duration-300 ease-out [ol:hover_li:not(:hover)_&]:scale-[0.8] group-hover:scale-125 group-hover:-rotate-3 group-hover:shadow-[0_8px_18px_-6px_rgba(0,0,0,0.7)] group-focus-visible:scale-125 motion-reduce:transform-none xl:block"
                  src={bangumiCoverUrl(work.coverUrl, 200)}
                  alt=""
                  fallback={<span />}
                />
                <span className="min-w-0 transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transform-none">
                  <span className="block truncate text-[13px] font-medium text-white/90 group-hover:text-white xl:line-clamp-2 xl:text-sm xl:leading-[18px] xl:whitespace-normal">
                    {work.titleZh}
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-out group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100 motion-reduce:transition-none"
                  >
                    <span className="min-h-0 overflow-hidden">
                      <span className="mt-1 line-clamp-2 text-xs leading-[17px] text-white/75 xl:line-clamp-3">
                        {work.synopsis}
                      </span>
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
    </ol>
  );
}

/** A season's overview video, with the premieres it talks about beside it on wide screens. */
export function SeasonVideoFeature({
  video,
  season,
  anime,
  viewerTimeZone,
  now,
  className,
}: {
  video: SeasonVideo;
  season: Pick<Season, "slug" | "label" | "startsOn">;
  anime: CatalogAnime[];
  viewerTimeZone: string;
  now: Date;
  className?: string;
}) {
  const palette = seasonPalettes[seasonVisualName(season)];

  return (
    <section
      className={cn(
        "relative isolate overflow-hidden rounded-[20px] bg-charcoal text-white shadow-[0_32px_64px_-36px_rgba(41,37,49,0.65)] md:rounded-[28px] lg:grid lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_372px]",
        className,
      )}
      aria-label={video.title}
    >
      {/* The cover, far out of focus, lights the panel beside the video. */}
      <img
        className="pointer-events-none absolute inset-0 -z-10 size-full -scale-x-150 scale-y-150 object-cover opacity-55 blur-3xl saturate-200"
        src={video.coverUrl}
        alt=""
        aria-hidden="true"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
      <span
        className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-br from-charcoal/85 via-charcoal/65 to-charcoal/35"
        aria-hidden="true"
      />

      <Screen video={video} />

      <div className="relative min-h-0">
        <div className="flex flex-col p-4 md:px-6 md:py-5 lg:absolute lg:inset-0 lg:py-4 xl:p-6 xl:pb-4">
          <header className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-bold tracking-tight md:text-2xl lg:text-xl xl:text-2xl">
              {video.title}
            </h3>
            <a
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/22"
              href={videoPageUrl(video)}
              target="_blank"
              rel="noreferrer"
              aria-label="去 B 站看"
            >
              B 站
              <ArrowUpRight size={13} />
            </a>
          </header>
          <Premieres
            anime={anime}
            viewerTimeZone={viewerTimeZone}
            now={now}
            accent={palette.base}
          />
        </div>
      </div>
    </section>
  );
}
