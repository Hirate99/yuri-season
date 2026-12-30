import { useLoaderData } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { isVoteOpen, voteClosesAt } from "@/domain/vote-schedule";

const LONGEST_TIMEOUT = 2_147_483_647;

/** Starts from the server's answer, then flips when the deadline passes in an open tab. */
export function useVoteOpen(): boolean {
  const initial = useLoaderData({ from: "__root__" }).voteOpen;
  const [open, setOpen] = useState(initial);

  useEffect(() => {
    if (!initial) {
      setOpen(false);
      return;
    }

    let timer: ReturnType<typeof setTimeout>;

    function refresh() {
      clearTimeout(timer);
      const now = Date.now();
      setOpen(isVoteOpen(now));
      if (isVoteOpen(now))
        timer = setTimeout(refresh, Math.min(voteClosesAt - now, LONGEST_TIMEOUT));
    }

    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [initial]);

  return open;
}
