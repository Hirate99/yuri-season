import { Link } from "@tanstack/react-router";
import { MessagesSquare } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import type { AnimeDetail } from "@/domain";
import { BroadcastTime } from "@/components/broadcast-time";
import { CoverImage } from "@/components/cover-image";
import { EpisodeProgressBadge } from "@/components/episode-progress-badge";
import { SeasonGlyphArt } from "@/components/season-glyph-art";
import { shortDate, yuriDisplayLabel } from "@/lib/format";
import { bangumiCoverUrl } from "@/lib/media-url";
import { seasonPalettes, seasonVisualName } from "@/lib/season-presentation";
import { cn } from "@/lib/ui";
import { ExternalLink } from "./external-link";

const statusLabels = {
  airing: "放送中",
  upcoming: "未放送",
  finished: "已完结",
  paused: "暂停",
} satisfies Record<AnimeDetail["status"], string>;

function Fact({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-semibold">{children}</dd>
    </div>
  );
}

/** The Japanese and English titles, without the ones that repeat the main title. */
function originalTitles(anime: AnimeDetail): string[] {
  const titles = [anime.titleJa, anime.titleEn].filter((title) => title !== null);

  return [...new Set(titles)].filter((title) => title !== anime.titleZh);
}

/** Breaks a long title before its "〜subtitle〜" rather than inside either part. */
function Title({ children }: { children: string }) {
  return children.split(/ (?=[〜～])/u).map((part, index) => (
    <Fragment key={part}>
      {index > 0 && " "}
      <span className={cn("inline-block", index > 0 && "max-sm:text-base")}>{part}</span>
    </Fragment>
  ));
}

export function AnimeHeader({ anime }: { anime: AnimeDetail }) {
  const visualName = seasonVisualName(anime.season);
  const palette = seasonPalettes[visualName];

  const cover = (
    <CoverImage
      className="aspect-[3/4] w-full rounded-xl shadow-[0_18px_36px_-20px_rgba(37,35,43,0.55)] ring-1 ring-black/[0.06]"
      src={bangumiCoverUrl(anime.coverUrl, 600)}
      alt={`${anime.titleZh} 封面`}
      eager
    />
  );

  return (
    <header
      className="relative grid grid-cols-[104px_minmax(0,1fr)] gap-x-4 gap-y-5 overflow-hidden rounded-[24px] p-4 sm:grid-cols-[168px_minmax(0,1fr)] sm:gap-x-7 sm:p-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:rounded-[32px] lg:p-8"
      style={{
        background: `linear-gradient(120deg, ${palette.light}33 0%, ${palette.base}24 48%, #f8f7fa 100%)`,
      }}
    >
      <SeasonGlyphArt
        season={visualName}
        className="pointer-events-none absolute top-6 right-8 hidden size-52 lg:block"
      />
      <div className="self-start sm:row-span-2">
        {anime.coverSourceUrl ? (
          <a href={anime.coverSourceUrl} target="_blank" rel="noreferrer" aria-label="查看封面来源">
            {cover}
          </a>
        ) : (
          cover
        )}
      </div>

      <div className="min-w-0 lg:pt-1 lg:pr-60">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-muted">
          <Link
            to="/season/$slug"
            params={{ slug: anime.season.slug }}
            className="font-semibold hover:underline"
            style={{ color: palette.deep }}
          >
            {anime.season.label}
          </Link>
          <span className="rounded bg-white/75 px-1.5 py-0.5 font-medium text-accent">
            {yuriDisplayLabel(anime.yuriKind, anime.yuriStatus)}
          </span>
          <span>{statusLabels[anime.status]}</span>
          <EpisodeProgressBadge
            episode={anime.currentEpisode}
            finished={anime.status === "finished"}
          />
        </p>
        <h1 className="mt-3 text-xl leading-tight font-bold tracking-tight text-balance wrap-anywhere sm:text-3xl lg:mt-4 lg:text-[42px] lg:leading-[1.15]">
          <Title>{anime.titleZh}</Title>
        </h1>
        {originalTitles(anime).map((title) => (
          <p key={title} className="mt-1.5 text-[13px] text-muted first-of-type:mt-2 md:text-sm">
            {title}
          </p>
        ))}
      </div>

      <div className="col-span-2 flex min-w-0 flex-col justify-between gap-6 sm:col-span-1 sm:col-start-2">
        <p className="max-w-2xl text-sm leading-7 text-ink/80 md:text-[15px] lg:pr-10">
          {anime.synopsis}
        </p>

        <div>
          <dl className="grid grid-cols-2 gap-x-5 gap-y-4 border-t border-ink/10 pt-4 md:flex md:flex-wrap md:gap-x-12">
            {anime.primarySlot && (
              <Fact label="放送" className="lg:hidden">
                <BroadcastTime slot={anime.primarySlot} showWeekday reserveLocalSpace />
              </Fact>
            )}
            <Fact label="首播">{shortDate(anime.premiereAt, "Asia/Tokyo")}</Fact>
            {anime.episodeCount && <Fact label="话数">{anime.episodeCount} 话</Fact>}
            {anime.studio && <Fact label="动画制作">{anime.studio}</Fact>}
            {anime.sourceMaterial && <Fact label="原作">{anime.sourceMaterial}</Fact>}
          </dl>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to="/anime/$slug/discussions"
              params={{ slug: anime.slug }}
              className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: palette.deep }}
            >
              <MessagesSquare size={16} strokeWidth={1.75} aria-hidden="true" />
              作品讨论
            </Link>
            {anime.officialUrl && <ExternalLink href={anime.officialUrl}>公式站</ExternalLink>}
            {anime.officialXUrl && <ExternalLink href={anime.officialXUrl}>公式账号</ExternalLink>}
            {anime.bangumiUrl && <ExternalLink href={anime.bangumiUrl}>Bangumi</ExternalLink>}
          </div>
        </div>
      </div>
    </header>
  );
}
