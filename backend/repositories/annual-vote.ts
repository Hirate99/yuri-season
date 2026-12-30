import { and, count, eq, like, sql } from "drizzle-orm";
import type { BatchResponse } from "drizzle-orm/batch";
import { candidates, voteYear, type VoteState } from "@/domain/annual-vote";
import { database } from "~/infrastructure/db/client";
import { annualBallots as ballots, animeTable, seasonsTable } from "~/infrastructure/db/schema";

const thisYear = eq(ballots.year, voteYear);

function ballotOf(voterId: string) {
  return and(thisYear, eq(ballots.voterId, voterId));
}

function stateQueries(db: D1Database, voterId: string) {
  const orm = database(db);

  const own = orm.select({ choices: ballots.choices }).from(ballots).where(ballotOf(voterId));

  const turnout = orm.select({ total: count() }).from(ballots).where(thisYear);

  // Choices are a JSON array, so json_each yields one row per pick.
  const pickedId = sql<number>`pick.value`;
  const tally = orm
    .select({ id: pickedId, votes: count() })
    .from(ballots)
    .crossJoin(sql`json_each(${ballots.choices}) AS pick`)
    .where(thisYear)
    .groupBy(pickedId);

  return [own, turnout, tally] as const;
}

function toVoteState([[own], [turnout], tally]: BatchResponse<
  ReturnType<typeof stateQueries>
>): VoteState {
  return {
    choices: own?.choices ?? [],
    ballots: turnout.total,
    votes: Object.fromEntries(tally.map(({ id, votes }) => [id, votes])),
  };
}

export async function readVote(db: D1Database, voterId: string): Promise<VoteState> {
  return toVoteState(await database(db).batch(stateQueries(db, voterId)));
}

// Both writes return the new tally from the same transaction, so a voter always sees their change.

export async function submitBallot(
  db: D1Database,
  voterId: string,
  choices: number[],
): Promise<VoteState> {
  const orm = database(db);
  const save = orm
    .insert(ballots)
    .values({ year: voteYear, voterId, choices })
    .onConflictDoUpdate({ target: [ballots.year, ballots.voterId], set: { choices } });

  const [, ...state] = await orm.batch([save, ...stateQueries(db, voterId)]);

  return toVoteState(state);
}

export async function withdrawBallot(db: D1Database, voterId: string): Promise<VoteState> {
  const orm = database(db);
  const remove = orm.delete(ballots).where(ballotOf(voterId));

  const [, ...state] = await orm.batch([remove, ...stateQueries(db, voterId)]);

  return toVoteState(state);
}

function subjectId(bangumiUrl: string | null): number | null {
  const id = bangumiUrl?.match(/\/subject\/(\d+)(?:[/?#]|$)/)?.[1];

  return id ? Number(id) : null;
}

/** Looked up on every read, so new catalog entries and renamed slugs need no release. */
export async function voteLinks(db: D1Database): Promise<Record<number, string>> {
  const works = await database(db)
    .select({ slug: animeTable.slug, url: animeTable.bangumiUrl })
    .from(animeTable)
    .innerJoin(seasonsTable, eq(animeTable.seasonId, seasonsTable.id))
    .where(like(seasonsTable.startsOn, `${voteYear}-%`));

  const slugs = new Set(works.map(({ slug }) => slug));
  const slugBySubject = new Map(works.map(({ slug, url }) => [subjectId(url), slug]));
  const links: Record<number, string> = {};

  for (const { id, siteSlug } of candidates) {
    const slug = siteSlug && slugs.has(siteSlug) ? siteSlug : slugBySubject.get(id);
    if (slug) links[id] = slug;
  }

  return links;
}
