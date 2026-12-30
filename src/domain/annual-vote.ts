import { z } from "zod";
import nominees from "./nominees-2026.json";

// Snapshot taken 2026-12-30. ID 0 is the site-only TV edition, with no matching Bangumi subject.
export const voteYear = 2026;
export const voteLimit = 3;
export const candidates = nominees;
export type Nominee = (typeof candidates)[number];
export const bySubject = new Map(candidates.map((item) => [item.id, item]));

export const ballotInput = z
  .object({
    choices: z
      .array(z.int().refine((id) => bySubject.has(id), "这部作品不在候选名单中。"))
      .min(1, "请至少选择一部动画。")
      .max(voteLimit, "每张选票最多选三部动画。")
      .refine((ids) => new Set(ids).size === ids.length, "一部动画只能选一次。"),
  })
  .strict();

export interface VoteState {
  choices: number[];
  ballots: number;
  votes: Record<number, number>;
}

export function standings(votes: VoteState["votes"]) {
  const rows = candidates
    .map((item) => ({ item, count: votes[item.id] ?? 0 }))
    .sort((a, b) => b.count - a.count);
  let place = 0;
  return rows.map(({ item, count }, i) => {
    if (i === 0 || count !== rows[i - 1].count) place = i + 1;
    return { item, count, place: count ? place : null };
  });
}
