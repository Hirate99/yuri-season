import type { AnimePageResponse, AnimeRelatedResponse, PublicationDetailResponse } from "@/domain";
import { readSitemapPaths } from "~/repositories/sitemap";

import {
  readCalendar,
  readCalendarForSeason,
  readCatalog,
  readCatalogForSeason,
  readCurrentAnimeOptions,
  readHomeCatalog,
  readSeasons,
  readWorkOptions,
} from "~/repositories/catalog";
import { readAnimeDetail, readAnimeId } from "~/repositories/detail";
import {
  readDiscussions,
  readFeed,
  readFeedItem,
  readMedia,
  type FeedOptions,
} from "~/repositories/feed";
import {
  readPublicationAssets,
  readPublicationCorrections,
  readPublicationDocument,
} from "~/repositories/publications";

const MORE_UPDATES = 4;

export async function readHomePage(db: D1Database, timeZone: string, seasonSlug?: string) {
  const now = new Date();

  const [{ catalog, nextSeason }, feed] = await Promise.all([
    seasonSlug
      ? readCatalogForSeason(db, seasonSlug, { events: "none", now }).then((catalog) => ({
          catalog,
          nextSeason: null,
        }))
      : readHomeCatalog(db, now),
    seasonSlug ? null : readFeed(db, { limit: 6 }),
  ]);

  return { catalog, nextSeason, feed, viewerTimeZone: timeZone, renderedAt: now.toISOString() };
}

/** Shared application read model used by SSR and the public API. */
export async function readAnimePage(
  db: D1Database,
  slug: string,
): Promise<AnimePageResponse | null> {
  const anime = await readAnimeDetail(db, slug);
  if (!anime) return null;

  return { anime };
}

export async function readAnimeRelated(
  db: D1Database,
  slug: string,
): Promise<AnimeRelatedResponse | null> {
  const animeId = await readAnimeId(db, slug);
  if (!animeId) return null;

  const [feed, media, discussions] = await Promise.all([
    readFeed(db, { animeId, limit: 4 }),
    readMedia(db, animeId),
    readDiscussions(db, animeId),
  ]);

  return { feed: feed.items, media, discussions };
}

export async function readPublicationPage(
  db: D1Database,
  id: string,
): Promise<PublicationDetailResponse | null> {
  const [item, document, corrections] = await Promise.all([
    readFeedItem(db, id),
    readPublicationDocument(db, id),
    readPublicationCorrections(db, id),
  ]);
  if (!item) return null;

  const [assets, workFeed] = await Promise.all([
    readPublicationAssets(db, item.media?.id ?? null),
    item.animeId ? readFeed(db, { animeId: item.animeId, limit: MORE_UPDATES + 1 }) : null,
  ]);
  const moreUpdates = (workFeed?.items ?? [])
    .filter((update) => update.id !== item.id)
    .slice(0, MORE_UPDATES);

  return { item, document, assets, corrections, moreUpdates };
}

export function createPublicService(env: Env) {
  return {
    sitemap: () => readSitemapPaths(env.DB),
    home: (timeZone: string, seasonSlug?: string) => readHomePage(env.DB, timeZone, seasonSlug),
    anime: {
      page: (slug: string) => readAnimePage(env.DB, slug),
      related: (slug: string) => readAnimeRelated(env.DB, slug),
    },
    calendar: {
      current: () => readCalendar(env.DB),
      season: (slug: string) => readCalendarForSeason(env.DB, slug),
    },
    catalog: {
      current: () => readCatalog(env.DB),
      options: () => readCurrentAnimeOptions(env.DB),
      works: () => readWorkOptions(env.DB),
      season: (slug: string) => readCatalogForSeason(env.DB, slug),
    },
    feed: (request: FeedOptions) => readFeed(env.DB, request),
    publications: { page: (id: string) => readPublicationPage(env.DB, id) },
    seasons: () => readSeasons(env.DB),
  };
}
