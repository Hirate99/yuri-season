import { useCallback, useEffect, useState } from "react";
import { z } from "zod";
import { bySubject, voteLimit, voteYear } from "@/domain/annual-vote";

const storageKey = `yuri-vote-${voteYear}-draft`;

const storedPicks = z
  .array(z.number())
  .transform((ids) => [...new Set(ids)].filter((id) => bySubject.has(id)).slice(0, voteLimit));

export function parseDraft(json: string | null): number[] | null {
  if (!json) return null;

  try {
    return storedPicks.parse(JSON.parse(json));
  } catch {
    return null;
  }
}

/** Unsent picks that survive a reload. Voting still works when storage is unavailable. */
export function useStoredDraft() {
  const [draft, setDraft] = useState<number[] | null>(null);

  useEffect(() => {
    try {
      setDraft(parseDraft(localStorage.getItem(storageKey)));
    } catch {
      // Blocked storage only costs the visitor the reload safety net.
    }
  }, []);

  const store = useCallback((next: number[] | null) => {
    setDraft(next);

    try {
      if (next) localStorage.setItem(storageKey, JSON.stringify(next));
      else localStorage.removeItem(storageKey);
    } catch {
      // See above.
    }
  }, []);

  return [draft, store] as const;
}
