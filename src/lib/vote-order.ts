import { createIsomorphicFn } from "@tanstack/react-start";

const cookieName = "yuri_vote_order";

const storedSeed = createIsomorphicFn()
  .server(async () => {
    const { getCookie } = await import("@tanstack/react-start/server");

    return getCookie(cookieName);
  })
  .client(async () => document.cookie.match(new RegExp(`(?:^|; )${cookieName}=(\\d+)`))?.[1]);

/** The seed behind a visitor's candidate order. The server needs it too, to render that order. */
export async function loadVoteOrder(): Promise<number> {
  return Number(await storedSeed()) || 1 + Math.floor(Math.random() * 0x7fffffff);
}

export function rememberVoteOrder(seed: number) {
  document.cookie = `${cookieName}=${seed}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
}
