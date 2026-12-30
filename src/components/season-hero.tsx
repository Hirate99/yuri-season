import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CatalogAnime, Season } from "@/domain";
import { shortDate, weekdayLabel } from "@/lib/format";
import { broadcastInstantOnViewerDate, localBroadcastDisplay, timeZoneLabel } from "@/lib/timezone";
import { bangumiCoverUrl } from "@/lib/media-url";
import { seasonPalettes, seasonVisualName, seasonVisuals } from "@/lib/season-presentation";
import { cn } from "@/lib/ui";
import { CoverImage } from "./cover-image";
import { SeasonGlyphArt } from "./season-glyph-art";

const rememberedCardIndexBySeason = new Map<string, number>();

function getBroadcastLabel(
  anime: CatalogAnime | undefined,
  archived: boolean,
  timeZone: string,
  now: Date,
): string {
  if (archived) return "季度归档";
  if (anime?.status === "finished") return "已完结";
  if (anime?.status === "paused") return "暂停";
  if (anime?.status === "upcoming") return "未放送";
  if (!anime?.primarySlot) return "本季作品";

  return broadcastInstantOnViewerDate(anime.primarySlot, timeZone, now) ? "今日放送" : "即将放送";
}

function seasonYear(season: Season): string {
  return season.label.match(/\d{4}/)?.[0] ?? season.startsOn.slice(0, 4);
}

function uniqueAnime(anime: CatalogAnime[]): CatalogAnime[] {
  return anime.filter(
    (item, index) => anime.findIndex((candidate) => candidate.id === item.id) === index,
  );
}

function seededShuffle<T>(items: T[], seed: string): T[] {
  let state =
    Array.from(seed).reduce(
      (value, character) => Math.imul(value ^ character.charCodeAt(0), 16777619),
      2166136261,
    ) >>> 0;

  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;

    const target = state % (index + 1);

    [result[index], result[target]] = [result[target], result[index]];
  }

  return result;
}

function randomSeasonCards(anime: CatalogAnime[], seed: string): CatalogAnime[] {
  const unique = uniqueAnime(anime);

  const withCovers = seededShuffle(
    unique.filter((item) => item.coverUrl),
    `${seed}:covers`,
  );

  const withoutCovers = seededShuffle(
    unique.filter((item) => !item.coverUrl),
    `${seed}:fallbacks`,
  );

  return [...withCovers, ...withoutCovers].slice(0, 3);
}

function cardPosition(
  index: number,
  activeIndex: number,
  count: number,
): "active" | "next" | "previous" {
  const offset = (index - activeIndex + count) % count;
  if (offset === 0) return "active";
  if (offset === 1) return "next";

  return "previous";
}

export function SeasonHero({
  season,
  count,
  archived = false,
  anime,
  viewerTimeZone,
  now,
}: {
  season: Season;
  count: number;
  archived?: boolean;
  anime: CatalogAnime[];
  viewerTimeZone?: string;
  now?: Date;
}) {
  const visualName = seasonVisualName(season);
  const seasonPresentation = seasonVisuals[visualName];
  const selectionSeed = `${season.slug}:${now?.toISOString() ?? "stable"}`;
  const cards = useMemo(() => randomSeasonCards(anime, selectionSeed), [anime, selectionSeed]);

  const [activeIndex, setActiveIndex] = useState(
    () => rememberedCardIndexBySeason.get(season.slug) ?? 0,
  );

  const [paused, setPaused] = useState(false);
  const visibleIndex = cards.length ? activeIndex % cards.length : 0;
  const active = cards[visibleIndex];
  const effectiveTimeZone = viewerTimeZone ?? "Asia/Tokyo";
  const referenceNow = now ?? new Date();
  const slot = active?.status === "paused" ? null : active?.primarySlot;

  const local =
    slot && effectiveTimeZone !== slot.timezone
      ? localBroadcastDisplay(slot, effectiveTimeZone, referenceNow)
      : null;

  const showCard = (index: number) => {
    rememberedCardIndexBySeason.set(season.slug, index);
    setActiveIndex(index);
  };

  const broadcastLabel = getBroadcastLabel(active, archived, effectiveTimeZone, referenceNow);

  useEffect(() => {
    if (paused || cards.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    let timeout: number | undefined;

    const clearScheduledAdvance = () => {
      if (timeout !== undefined) window.clearTimeout(timeout);

      timeout = undefined;
    };

    const advance = () => {
      setActiveIndex((currentIndex) => {
        const nextIndex = (currentIndex + 1) % cards.length;

        rememberedCardIndexBySeason.set(season.slug, nextIndex);

        return nextIndex;
      });
    };

    const scheduleAdvance = () => {
      clearScheduledAdvance();
      if (document.visibilityState !== "visible" || !document.hasFocus()) return;

      timeout = window.setTimeout(() => {
        if (document.visibilityState !== "visible" || !document.hasFocus()) return;

        advance();
        scheduleAdvance();
      }, 5_500);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") scheduleAdvance();
      else clearScheduledAdvance();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", clearScheduledAdvance);
    window.addEventListener("focus", scheduleAdvance);
    scheduleAdvance();

    return () => {
      clearScheduledAdvance();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", clearScheduledAdvance);
      window.removeEventListener("focus", scheduleAdvance);
    };
  }, [cards, paused, season.slug]);

  return (
    <header
      className="grid gap-x-5 gap-y-8 pt-2 pb-10 lg:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.72fr)] lg:pt-6 lg:pb-10"
      aria-label={`${season.label} 百合动画`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-stretch gap-x-4 lg:pr-10">
        <div className="flex flex-col items-start justify-between gap-6 py-2">
          <div>
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 leading-none">
              <span
                data-season-year
                className="text-base font-medium tracking-[0.04em] text-ink tabular-nums"
              >
                {seasonYear(season)}
              </span>
              <span className="hidden text-[11px] font-semibold tracking-[0.14em] text-muted sm:inline">
                YURI ANIME INDEX
              </span>
            </p>
            <p
              data-season-english
              className="mt-2 text-[clamp(2.125rem,8.6vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.02em] lg:text-[clamp(4.5rem,7.2vw,6.25rem)]"
              style={{ color: seasonPalettes[visualName].deep }}
            >
              {seasonPresentation.english}
            </p>
            <p
              data-season-date
              className="mt-3 text-xs tracking-[0.035em] whitespace-nowrap text-muted tabular-nums md:text-sm"
            >
              {shortDate(season.startsOn)} — {shortDate(season.endsOn)}
            </p>
          </div>
          <a
            href="#works"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById("works")?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
                block: "start",
              });
            }}
            className="group inline-flex flex-wrap items-baseline gap-x-2 gap-y-1 text-ink"
          >
            <strong className="text-2xl leading-none font-medium tracking-[-0.045em] tabular-nums">
              {count}
            </strong>
            <span className="text-xs text-muted">部百合动画</span>
            <span className="inline-flex items-baseline gap-1 text-xs font-medium text-accent">
              {archived ? "查看归档" : "浏览本季"}
              <ArrowUpRight
                size={13}
                aria-hidden="true"
                className="self-center transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
              />
            </span>
          </a>
        </div>
        <div className="pointer-events-none">
          <h1 className="sr-only">{seasonPresentation.glyph}</h1>
          <SeasonGlyphArt season={visualName} className="size-40 sm:size-56 lg:size-68" />
          <span data-season-glyph={seasonPresentation.glyph} className="sr-only">
            {seasonPresentation.glyph}
          </span>
        </div>
      </div>

      {active && (
        <figure
          className="grid grid-cols-[112px_minmax(0,1fr)] gap-x-7 pl-4 sm:grid-cols-[150px_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:self-center lg:pl-3"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div className="season-card-stage relative aspect-[3/4] w-full self-start">
            {cards.map((item, index) => {
              const position = cardPosition(index, visibleIndex, cards.length);

              return (
                <Link
                  key={item.id}
                  to="/anime/$slug"
                  params={{ slug: item.slug }}
                  data-card-position={position}
                  aria-hidden={position === "active" ? undefined : true}
                  tabIndex={position === "active" ? undefined : -1}
                  className="season-card absolute inset-0 block rounded-lg"
                >
                  <CoverImage
                    className="h-full w-full rounded-lg ring-1 ring-black/5"
                    src={bangumiCoverUrl(item.coverUrl, 400)}
                    alt={position === "active" ? `${item.titleZh} 封面` : ""}
                    eager
                  />
                </Link>
              );
            })}
          </div>

          <figcaption className="flex min-w-0 flex-col justify-between gap-3 py-1">
            <div>
              <p className="text-xs font-medium text-accent">{broadcastLabel}</p>
              <Link
                to="/anime/$slug"
                params={{ slug: active.slug }}
                className="mt-1.5 line-clamp-3 text-base text-balance leading-6 font-semibold text-ink transition-colors hover:text-accent md:text-lg md:leading-7"
              >
                {active.titleZh}
              </Link>
              {slot && (
                <p className="mt-2 text-xs leading-5 text-muted tabular-nums">
                  {weekdayLabel(slot.weekday)} {slot.localTime} {timeZoneLabel(slot.timezone)}
                  {local && (
                    <span className="block">
                      {local.weekday} {local.time} {local.timezone}
                    </span>
                  )}
                </p>
              )}
            </div>
            {cards.length > 1 && (
              <div className="-mb-3 -ml-1 flex" aria-label="切换主推作品">
                {cards.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`显示 ${item.titleZh}`}
                    aria-pressed={index === visibleIndex}
                    onClick={() => showCard(index)}
                    onMouseEnter={() => showCard(index)}
                    className="group/page grid h-10 w-9 place-items-center"
                  >
                    <span
                      className={cn(
                        "h-[3px] w-7 rounded-full transition-colors",
                        index === visibleIndex ? "bg-accent" : "bg-line group-hover/page:bg-muted",
                      )}
                    />
                  </button>
                ))}
              </div>
            )}
          </figcaption>
        </figure>
      )}
    </header>
  );
}
