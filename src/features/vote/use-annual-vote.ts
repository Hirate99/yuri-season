import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { voteLimit, voteYear, type VoteState } from "@/domain/annual-vote";
import { apiClient, rpcData } from "@/lib/rpc";
import { useStoredDraft } from "./draft";
import type { VoteLinks } from "./nominee";

const api = apiClient.api.votes["2026"];
const queryKey = ["annual-vote", voteYear];
const inBrowser = typeof window !== "undefined";

export function useVoteLinks(): VoteLinks {
  const { data = {} } = useQuery<VoteLinks>({
    queryKey: ["vote-links", voteYear],
    enabled: inBrowser,
    queryFn: ({ signal }) => rpcData(api.links.$get({}, { init: { signal } })),
    staleTime: 300_000,
  });

  return data;
}

function useNotice() {
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3400);

    return () => clearTimeout(timer);
  }, [notice]);

  return [notice, setNotice] as const;
}

/** The visitor's picks: what the server holds, the unsent changes on top, and the actions. */
export function useAnnualVote({ open, live }: { open: boolean; live: boolean }) {
  const client = useQueryClient();
  const [draft, setDraft] = useStoredDraft();
  const [notice, setNotice] = useNotice();

  const query = useQuery<VoteState>({
    queryKey,
    enabled: inBrowser,
    queryFn: ({ signal }) => rpcData(api.$get({}, { init: { signal } })),
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: live && open ? 30_000 : false,
  });

  const mutation = useMutation({
    mutationFn: (request: () => Promise<VoteState>) => request(),
    onMutate: () => client.cancelQueries({ queryKey }),
    onSuccess: (state) => {
      client.setQueryData(queryKey, state);
      setDraft(null);
      setNotice(state.choices.length ? "投票成功，已计入排行" : "已撤回选票");
    },
  });

  const saved = query.data?.choices ?? [];
  const picks = (open && draft) || saved;

  function change(next: number[]) {
    mutation.reset();
    setNotice("");
    setDraft(next);
  }

  function toggle(id: number) {
    if (picks.includes(id)) change(picks.filter((pick) => pick !== id));
    else if (picks.length < voteLimit) change([...picks, id]);
    else setNotice(`最多选 ${voteLimit} 部，请先移除一部再选`);
  }

  function moveToFront(id: number) {
    change([id, ...picks.filter((pick) => pick !== id)]);
  }

  function discard() {
    mutation.reset();
    setDraft(null);
  }

  /** Resolves to whether the server accepted the request; the error stays in `error`. */
  function send(request: () => Promise<VoteState>): Promise<boolean> {
    return mutation.mutateAsync(request).then(
      () => true,
      () => false,
    );
  }

  return {
    open,
    query,
    saved,
    picks,
    voted: saved.length > 0,
    // The order counts as a change: it decides who leads the share card.
    dirty: picks.join() !== saved.join(),
    disabled: !open || !query.data || mutation.isPending,
    pending: mutation.isPending,
    error: mutation.error?.message,
    notice,
    toggle,
    moveToFront,
    discard,
    submit: () => send(() => rpcData(api.$put({ json: { choices: picks } }))),
    withdraw: () => send(() => rpcData(api.$delete())),
  };
}

export type AnnualVote = ReturnType<typeof useAnnualVote>;
