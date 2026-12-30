import type {
  AnimeOption,
  CatalogAnime,
  CalendarEntry,
  CalendarResponse,
  CatalogResponse,
  Season,
  SeasonPreview,
  SeasonsResponse,
  WorkOption,
} from "@/domain";
import { resolveCurrentEpisode } from "@/lib/episode-progress";
import { eventOccursToday } from "@/lib/calendar-events";
import { asc, desc, eq } from "drizzle-orm";
import { database } from "~/infrastructure/db/client";
import {
  readCatalogAnimeForSeason,
  type CatalogAnimeRecord,
} from "~/infrastructure/db/read-models/anime";
import { readCalendarSlots, readEventsForSeason } from "~/infrastructure/db/read-models/catalog";
import { animeTable, seasonsTable } from "~/infrastructure/db/schema";
import { HttpError } from "~/shared/http-error";
import { currentSeasonOn, previewSeasonOn } from "./seasons/current";

const SEASON_COVER_COUNT = 5;

const seasonProjection = {
  id: seasonsTable.id,
  slug: seasonsTable.slug,
  label: seasonsTable.label,
  startsOn: seasonsTable.startsOn,
  endsOn: seasonsTable.endsOn,
};

function seasonsQuery(db: D1Database) {
  return database(db)
    .select(seasonProjection)
    .from(seasonsTable)
    .orderBy(desc(seasonsTable.startsOn));
}

function requireCurrentSeason(seasons: Season[], now: Date): Season {
  const season = currentSeasonOn(seasons, now);
  if (!season) throw new HttpError(503, "The current season has not been configured.");

  return season;
}

export async function currentSeason(db: D1Database, now = new Date()): Promise<Season> {
  return requireCurrentSeason(await seasonsQuery(db), now);
}

export async function seasonBySlug(db: D1Database, slug: string): Promise<Season> {
  const [row] = await database(db)
    .select(seasonProjection)
    .from(seasonsTable)
    .where(eq(seasonsTable.slug, slug))
    .limit(1);
  if (!row) throw new HttpError(404, "Season not found.");

  return row;
}

export async function readSeasons(db: D1Database, now = new Date()): Promise<SeasonsResponse> {
  const [seasons, works] = await database(db).batch([
    seasonsQuery(db),
    database(db)
      .select({ seasonId: animeTable.seasonId, coverUrl: animeTable.coverUrl })
      .from(animeTable)
      .orderBy(desc(animeTable.featured), asc(animeTable.titleZh)),
  ]);

  const current = currentSeasonOn(seasons, now);
  return {
    seasons: seasons.map((season) => {
      const inSeason = works.filter((work) => work.seasonId === season.id);

      return {
        ...season,
        animeCount: inSeason.length,
        covers: inSeason.flatMap((work) => work.coverUrl ?? []).slice(0, SEASON_COVER_COUNT),
        isCurrent: season.id === current?.id,
      };
    }),
    currentSlug: current?.slug ?? null,
  };
}

function mapCatalogAnime(row: CatalogAnimeRecord): CatalogAnime {
  return {
    id: row.id,
    slug: row.slug,
    titleZh: row.titleZh,
    titleJa: row.titleJa,
    synopsis: row.synopsis,
    yuriKind: row.yuriKind,
    yuriStatus: row.yuriStatus,
    status: row.status,
    premiereAt: row.premiereAt,
    currentEpisode: resolveCurrentEpisode(row),
    coverUrl: row.coverUrl,
    primarySlot:
      row.slotId &&
      row.slotLabel &&
      row.slotWeekday !== null &&
      row.slotLocalTime &&
      row.slotTimezone
        ? {
            id: row.slotId,
            label: row.slotLabel,
            weekday: row.slotWeekday,
            localTime: row.slotLocalTime,
            timezone: row.slotTimezone,
            platformUrl: row.slotPlatformUrl,
            isPrimary: true,
          }
        : null,
  };
}

export async function readCurrentAnimeOptions(
  db: D1Database,
  now = new Date(),
): Promise<AnimeOption[]> {
  const season = await currentSeason(db, now);
  return database(db)
    .select({
      id: animeTable.id,
      slug: animeTable.slug,
      titleZh: animeTable.titleZh,
      titleJa: animeTable.titleJa,
      titleEn: animeTable.titleEn,
    })
    .from(animeTable)
    .where(eq(animeTable.seasonId, season.id))
    .orderBy(asc(animeTable.titleZh));
}

/** Every indexed work, newest season first, for the site-wide search. */
export async function readWorkOptions(db: D1Database): Promise<WorkOption[]> {
  return database(db)
    .select({
      id: animeTable.id,
      slug: animeTable.slug,
      titleZh: animeTable.titleZh,
      titleJa: animeTable.titleJa,
      titleEn: animeTable.titleEn,
      coverUrl: animeTable.coverUrl,
      seasonLabel: seasonsTable.label,
    })
    .from(animeTable)
    .innerJoin(seasonsTable, eq(seasonsTable.id, animeTable.seasonId))
    .orderBy(desc(seasonsTable.startsOn), asc(animeTable.titleZh));
}

export type CatalogOptions = { events?: "all" | "today" | "none"; timeZone?: string; now?: Date };

async function catalogForSeason(
  db: D1Database,
  season: Season,
  options: CatalogOptions,
): Promise<CatalogResponse> {
  const animeQuery = readCatalogAnimeForSeason(db, season.id);

  const [rows, events] =
    options.events === "none"
      ? [await animeQuery, []]
      : await database(db).batch([animeQuery, readEventsForSeason(db, season.id)]);

  const now = options.now ?? new Date();

  return {
    season,
    anime: rows.map(mapCatalogAnime),
    events:
      options.events === "today"
        ? events.filter((event) => eventOccursToday(event, options.timeZone ?? "Asia/Tokyo", now))
        : events,
    generatedAt: now.toISOString(),
  };
}

export async function readCatalog(
  db: D1Database,
  options: CatalogOptions = {},
): Promise<CatalogResponse> {
  return catalogForSeason(db, await currentSeason(db, options.now), options);
}

/** The current catalog, plus the next season during the last two weeks before it starts. */
export async function readHomeCatalog(
  db: D1Database,
  now: Date,
): Promise<{ catalog: CatalogResponse; nextSeason: SeasonPreview | null }> {
  const seasons = await seasonsQuery(db);
  const upcoming = previewSeasonOn(seasons, now);

  const [catalog, upcomingRows] = await Promise.all([
    catalogForSeason(db, requireCurrentSeason(seasons, now), { events: "all", now }),
    upcoming ? readCatalogAnimeForSeason(db, upcoming.id) : [],
  ]);

  return {
    catalog,
    nextSeason:
      upcoming && upcomingRows.length > 0
        ? { season: upcoming, anime: upcomingRows.map(mapCatalogAnime) }
        : null,
  };
}

export async function readCatalogForSeason(
  db: D1Database,
  slug: string,
  options: CatalogOptions = {},
): Promise<CatalogResponse> {
  return catalogForSeason(db, await seasonBySlug(db, slug), options);
}

async function calendarForSeason(db: D1Database, season: Season): Promise<CalendarResponse> {
  const [slotRows, events] = await database(db).batch([
    readCalendarSlots(db, season.id),
    readEventsForSeason(db, season.id),
  ]);

  const entries: CalendarEntry[] = slotRows.map((row) => ({
    animeId: row.animeId,
    animeSlug: row.animeSlug,
    titleZh: row.titleZh,
    titleJa: row.titleJa,
    yuriKind: row.yuriKind,
    yuriStatus: row.yuriStatus,
    visualTheme: row.visualTheme,
    status: row.status,
    premiereAt: row.premiereAt,
    coverUrl: row.coverUrl,
    currentEpisode: resolveCurrentEpisode(row),
    slot: {
      id: row.slotId,
      label: row.slotLabel,
      weekday: row.slotWeekday,
      localTime: row.slotLocalTime,
      timezone: row.slotTimezone,
      platformUrl: row.slotPlatformUrl,
      isPrimary: row.slotIsPrimary,
    },
  }));

  return { season, entries, events };
}

export async function readCalendar(db: D1Database, now = new Date()): Promise<CalendarResponse> {
  return calendarForSeason(db, await currentSeason(db, now));
}

export async function readCalendarForSeason(
  db: D1Database,
  slug: string,
): Promise<CalendarResponse> {
  return calendarForSeason(db, await seasonBySlug(db, slug));
}
