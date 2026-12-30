import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { getSignedCookie, setSignedCookie } from "hono/cookie";
import { ballotInput, voteYear } from "@/domain/annual-vote";
import { isVoteOpen } from "@/domain/vote-schedule";
import { HttpError } from "~/shared/http-error";
import { publicJson, validate, type ApiEnvironment } from "~/http/shared";

const cookie = "yuri_vote_" + voteYear;
const path = "/votes/2026";
const router = new Hono<ApiEnvironment & { Variables: { voterId: string } }>();
router.use(path, bodyLimit({ maxSize: 2048 }));
router.use(path, async (c, next) => {
  c.header("Cache-Control", "private, no-store");
  const url = new URL(c.req.url);
  const read = c.req.method === "GET" || c.req.method === "HEAD";
  if (!read && c.req.header("origin") !== url.origin) throw new HttpError(403, "请求来源无效。");
  if (!read && !isVoteOpen(Date.now()))
    throw new HttpError(403, "投票已截止，选票不能再提交、修改或撤回。");
  if (!c.env.BETTER_AUTH_SECRET) throw new HttpError(503, "投票暂时不可用。");
  const secret = c.env.BETTER_AUTH_SECRET + ":vote:" + voteYear;
  let voterId = await getSignedCookie(c, secret, cookie);
  if (!voterId) {
    if (!read) throw new HttpError(403, "请允许本站使用 Cookie 并刷新页面后再投票。");
    voterId = crypto.randomUUID();
    await setSignedCookie(c, cookie, voterId, secret, {
      httpOnly: true,
      secure: url.protocol === "https:",
      sameSite: "Lax",
      path: "/api" + path,
      maxAge: 365 * 24 * 60 * 60,
    });
  }

  if (!read && c.env.VOTE_LIMITER) {
    const key = c.req.header("cf-connecting-ip") || voterId;
    const { success } = await c.env.VOTE_LIMITER.limit({ key });
    if (!success) throw new HttpError(429, "操作太频繁，请稍等一分钟再试。");
  }
  c.set("voterId", voterId);
  await next();
});

const ballotRoutes = router
  .get(path, async (c) => c.json(await c.var.services.annualVote.read(c.var.voterId)))
  .put(path, validate("json", ballotInput), async (c) =>
    c.json(await c.var.services.annualVote.submit(c.var.voterId, c.req.valid("json").choices)),
  )
  .delete(path, async (c) => c.json(await c.var.services.annualVote.withdraw(c.var.voterId)));

export const annualVoteRoutes = new Hono<ApiEnvironment>()
  .get("/votes/2026/links", async (c) => publicJson(c, await c.var.services.annualVote.links()))
  .route("/", ballotRoutes);
