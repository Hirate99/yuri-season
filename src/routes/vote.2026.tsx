import { createFileRoute } from "@tanstack/react-router";
import { AnnualVotePage } from "@/pages/annual-vote-page";
import { seoHead } from "@/lib/seo";
import { loadVoteOrder } from "@/lib/vote-order";

export const Route = createFileRoute("/vote/2026")({
  loader: async () => ({ orderSeed: await loadVoteOrder() }),
  head: () =>
    seoHead({
      title: "2026 年度动画投票",
      description:
        "在 Bangumi 人气动画、年度剧场版和百合季片单中选出最喜欢的三部作品。无需登录，投票后可改票、查看票数排行。",
      path: "/vote/2026",
    }),
  component: VoteRoute,
});

function VoteRoute() {
  const { orderSeed } = Route.useLoaderData();

  return <AnnualVotePage orderSeed={orderSeed} />;
}
