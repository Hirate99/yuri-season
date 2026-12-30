import { afterEach, beforeEach, expect, setSystemTime, test } from "bun:test";
import { candidates, standings, type VoteState } from "@/domain/annual-vote";
import { isVoteOpen, voteClosesAt, voteDeadline } from "@/domain/vote-schedule";
import {
  filterCandidates,
  shuffleCandidates,
  sortCandidates,
} from "@/features/vote/candidate-list";
import { parseDraft } from "@/features/vote/draft";
import { api } from "~/http/api";
import { TestD1 } from "./support/d1-adapter";

let db: TestD1;
let env: Env;
const origin = "https://vote.test";
const [a, b, c, d] = candidates.map((n) => n.id);
beforeEach(async () => {
  setSystemTime(new Date("2026-12-30T12:00:00Z"));
  db = new TestD1();
  db.exec(await Bun.file("migrations/0047_annual_ballots.sql").text());
  env = { DB: db.binding(), BETTER_AUTH_SECRET: "anonymous-election-test-key" } as Env;
});
afterEach(() => {
  setSystemTime();
  db.close();
});

function request(method = "GET", cookie = "", body?: unknown, host = origin) {
  return api.request(
    origin + "/api/votes/2026",
    {
      method,
      headers: { origin: host, cookie, "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    },
    env,
  );
}

async function readState(response: Response | Promise<Response>) {
  const r = await response;
  expect(r.status).toBe(200);
  return (await r.json()) as VoteState;
}

async function visit() {
  const r = await request();
  expect(r.status).toBe(200);
  expect(r.headers.get("cache-control")).toContain("no-store");
  const token = r.headers.get("set-cookie")!;
  expect(token).toContain("HttpOnly");
  expect(token).toContain("Secure");
  return token.split(";")[0];
}

test("one ballot per browser that can be replaced and withdrawn", async () => {
  const first = await visit();
  const other = await visit();
  const submit = () => request("PUT", first, { choices: [a, b, c] });
  const counted = { ballots: 1, votes: { [a]: 1, [b]: 1, [c]: 1 } };

  expect(await readState(submit())).toEqual({ choices: [a, b, c], ...counted });
  await submit();
  expect(await readState(request("GET", other))).toEqual({ choices: [], ...counted });

  await request("PUT", other, { choices: [b] });
  const replaced = { choices: [a, b], ballots: 2, votes: { [a]: 1, [b]: 2 } };
  expect(await readState(request("PUT", first, { choices: [a, b] }))).toEqual(replaced);
  expect(await readState(request("GET", first))).toEqual(replaced);
  expect(await readState(request("PUT", first, { choices: [b, a] }))).toEqual({
    ...replaced,
    choices: [b, a],
  });

  const remaining = { ballots: 1, votes: { [b]: 1 } };
  expect(await readState(request("DELETE", first))).toEqual({ choices: [], ...remaining });
  expect(await readState(request("GET", other))).toEqual({ choices: [b], ...remaining });
});

test("malformed, cross-origin and unsigned requests cannot change totals", async () => {
  const cookie = await visit();
  for (const body of [
    { choices: [] },
    { choices: [a, a] },
    { choices: [-1] },
    { choices: [a, b, c, d] },
    { choices: [a], nickname: "星" },
    { choices: [a], voterId: "oops" },
  ]) {
    expect((await request("PUT", cookie, body)).status).toBe(400);
  }
  for (const invalid of ["", cookie.replace("=", "=bad")])
    expect((await request("PUT", invalid, { choices: [a] })).status).toBe(403);
  expect((await request("PUT", cookie, { choices: [a] }, "https://elsewhere.test")).status).toBe(
    403,
  );
  expect((await request("DELETE", cookie, undefined, "https://elsewhere.test")).status).toBe(403);
  env.VOTE_LIMITER = { limit: async () => ({ success: false }) };
  expect((await request("PUT", cookie, { choices: [a] })).status).toBe(429);
  expect((await readState(request("GET", cookie))).ballots).toBe(0);
});

test("all four quarters include Bangumi picks, the site lineup and annual films without duplicate IDs", () => {
  expect(new Set(candidates.map((t) => t.id)).size).toBe(candidates.length);
  for (let q = 1; q <= 4; q++)
    expect(candidates.filter((t) => t.quarter === q).length).toBeGreaterThanOrEqual(20);
  expect(candidates.filter((t) => t.siteSlug)).toHaveLength(18);
  expect(candidates.filter((t) => t.format === "剧场版")).toHaveLength(20);
  expect(candidates.find((t) => t.id === 590353)?.quarter).toEqual(2);
  for (const t of candidates) {
    if (t.id) {
      expect(t.cover).toContain("/" + t.id + "_");
      expect(t.rating?.score).toBeGreaterThan(0);
      expect(t.rating?.score).toBeLessThanOrEqual(10);
      expect(t.rating?.total).toBeGreaterThan(0);
    } else {
      expect(t.siteSlug).toBe("girls-und-panzer-motto-love-love");
      expect(t.rating).toBeNull();
    }
  }
  expect(
    standings({ [a]: 2, [b]: 2, [d]: 1 })
      .slice(0, 4)
      .map((t) => t.place),
  ).toEqual([1, 1, 3, null]);
});

test("links use actual catalog slugs, including newly matched subjects and the TV-only entry", async () => {
  db.exec(`
    CREATE TABLE seasons (id TEXT, starts_on TEXT);
    CREATE TABLE anime (season_id TEXT, slug TEXT, bangumi_url TEXT);
    INSERT INTO seasons VALUES ('winter', '2026-01-01'), ('next', '2027-01-01');
    INSERT INTO anime VALUES ('winter','girls-und-panzer-motto-love-love', NULL),
      ('winter', 'kaguya', 'https://bgm.tv/subject/604826/'),
      ('next', 'wrong-year', 'https://bgm.tv/subject/604826'),
      ('winter', 'unrelated', 'https://bgm.tv/subject/544624');
  `);
  const r = await api.request(origin + "/api/votes/2026/links", {}, env);
  expect(r.status).toBe(200);
  expect(r.headers.has("set-cookie")).toBe(false);
  expect((await r.json()) as Record<number, string>).toEqual({
    0: "girls-und-panzer-motto-love-love",
    604826: "kaguya",
  });
  expect((await readState(request("PUT", await visit(), { choices: [0] }))).votes).toEqual({
    0: 1,
  });
});

test("voting closes with January 3 in Japan and the deadline is shown in Beijing time", () => {
  expect(isVoteOpen(Date.parse("2027-01-03T14:59:59.999Z"))).toBe(true);
  expect(isVoteOpen(Date.parse("2027-01-03T15:00:00Z"))).toBe(false);
  expect(voteDeadline).toBe("北京时间 1月3日 23:00");
});

test("after the deadline a ballot is frozen but stays readable", async () => {
  const cookie = await visit();
  const counted = await readState(request("PUT", cookie, { choices: [a, b] }));

  setSystemTime(new Date(voteClosesAt));
  expect((await request("PUT", cookie, { choices: [c] })).status).toBe(403);
  expect((await request("DELETE", cookie)).status).toBe(403);
  expect(await readState(request("GET", cookie))).toEqual(counted);
});

test("each seed gives one stable order that keeps every candidate and does not favour hits", () => {
  const ids = (seed: number) => shuffleCandidates(seed).map((item) => item.id);
  expect(ids(7)).toEqual(ids(7));
  expect(ids(7)).not.toEqual(ids(8));
  expect(new Set(ids(7))).toEqual(new Set(candidates.map((item) => item.id)));
  expect(ids(7)).toHaveLength(candidates.length);

  // Averaged over many visitors, the most and the least popular work sit near the middle.
  const visitors = 2000;
  const hits = sortCandidates(candidates, "popular");
  for (const { id } of [hits[0], hits.at(-1)!]) {
    let places = 0;
    for (let seed = 1; seed <= visitors; seed++) places += ids(seed).indexOf(id);
    expect(Math.abs(places / visitors - (candidates.length - 1) / 2)).toBeLessThan(3);
  }
});

test("sorting ranks by raters or score, with unrated works last", () => {
  const shuffled = shuffleCandidates(1);
  for (const [sort, key] of [
    ["popular", "total"],
    ["rating", "score"],
  ] as const) {
    const values = sortCandidates(shuffled, sort).map((item) => item.rating?.[key] ?? 0);
    expect(values).toEqual([...values].sort((x, y) => y - x));
    expect(values.at(-1)).toBe(0);
  }
});

test("filters find the site lineup, seasons, films and titles in either language", () => {
  const find = (
    filter: Parameters<typeof filterCandidates>[1]["filter"],
    search = "",
    links = {},
  ) => filterCandidates(candidates, { filter, search, links });
  expect(find("全部")).toHaveLength(candidates.length);
  expect(find("百合季片单")).toHaveLength(18);
  expect(find("百合季片单", "", { 604826: "kaguya" })).toHaveLength(19);
  expect(find("剧场版").every((item) => item.format === "剧场版")).toBe(true);
  expect(find("冬季").every((item) => item.quarter === 1)).toBe(true);
  expect(find("全部", "超かぐや").map((item) => item.id)).toContain(604826);
  expect(find("全部", "超辉夜姬!").map((item) => item.id)).toContain(604826);
});

test("a stored draft is cleaned up before use, and pick order is not a change", () => {
  expect(parseDraft(JSON.stringify([a, a, -5, b, c, d]))).toEqual([a, b, c]);
  for (const broken of [null, "", "{", "null", "{}", '"x"', '["x"]'])
    expect(parseDraft(broken)).toBeNull();
});
