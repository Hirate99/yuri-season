/**
 * Voting ends with January 3 in Japan. The homepage and navigation entries disappear at the same
 * moment; the page itself stays up as the final ranking.
 */
export const voteClosesAt = Date.parse("2027-01-04T00:00:00+09:00");

export function isVoteOpen(now: number): boolean {
  return now < voteClosesAt;
}

/** A fixed time zone keeps the server and browser markup identical. */
export const voteDeadline =
  "北京时间 " +
  new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(voteClosesAt);
