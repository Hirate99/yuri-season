import { candidates, type Nominee } from "@/domain/annual-vote";
import type { VoteLinks } from "./nominee";

export const seasons = [
  { label: "冬季", dot: "bg-[#79adf7]" },
  { label: "春季", dot: "bg-[#ef91ac]" },
  { label: "夏季", dot: "bg-[#5cbe9a]" },
  { label: "秋季", dot: "bg-[#eda351]" },
] as const;

export const candidateFilters = [
  "全部",
  "百合季片单",
  ...seasons.map((season) => season.label),
  "剧场版",
] as const;
export type CandidateFilter = (typeof candidateFilters)[number];

export const candidateSorts = { random: "随机", popular: "热度", rating: "评分" } as const;
export type CandidateSort = keyof typeof candidateSorts;

export function seasonOf(item: Nominee) {
  return seasons[item.quarter - 1];
}

function searchable(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}]/gu, "");
}

function inFilter(item: Nominee, filter: CandidateFilter, links: VoteLinks) {
  if (filter === "全部") return true;
  if (filter === "百合季片单") return Boolean(item.siteSlug || links[item.id]);
  if (filter === "剧场版") return item.format === "剧场版";

  return seasonOf(item).label === filter;
}

export function filterCandidates(
  items: Nominee[],
  { filter, search, links }: { filter: CandidateFilter; search: string; links: VoteLinks },
): Nominee[] {
  const keyword = searchable(search);

  return items.filter(
    (item) =>
      inFilter(item, filter, links) &&
      [item.title, item.original].some((title) => searchable(title).includes(keyword)),
  );
}

/** Mulberry32: tiny, and gives the server and the browser the same sequence for one seed. */
function randomFrom(seed: number) {
  let state = seed | 0;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Every visitor gets an order of their own, so no work profits from being listed first. */
export function shuffleCandidates(seed: number): Nominee[] {
  const random = randomFrom(seed);
  const items = [...candidates];

  for (let last = items.length - 1; last > 0; last -= 1) {
    const pick = Math.floor(random() * (last + 1));
    [items[last], items[pick]] = [items[pick], items[last]];
  }

  return items;
}

export function sortCandidates(shuffled: Nominee[], sort: CandidateSort): Nominee[] {
  if (sort === "random") return shuffled;

  const key = sort === "popular" ? "total" : "score";

  return [...shuffled].sort((a, b) => (b.rating?.[key] ?? 0) - (a.rating?.[key] ?? 0));
}
